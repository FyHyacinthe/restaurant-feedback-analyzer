"""Calcul de la dérive : produit le JSON du contrat /api/monitoring/drift."""
from datetime import datetime, timezone

import numpy as np
from scipy import stats
from scipy.spatial.distance import jensenshannon

from . import config, performance
from .features import CATEGORICAL_FEATURES, NUMERIC_FEATURES


class InsufficientDataError(ValueError):
    pass


def _numeric(ref, cur):
    ks = stats.ks_2samp(ref.dropna(), cur.dropna())
    score, p = float(ks.statistic), float(ks.pvalue)
    return score, bool(p < config.P_VALUE and score >= config.MIN_EFFECT_NUM)


def _categorical(ref, cur):
    cats = sorted(set(ref.dropna()) | set(cur.dropna()))
    if len(cats) < 2:
        return 0.0, False
    ref_counts = np.array([(ref == k).sum() for k in cats], dtype=float)
    cur_counts = np.array([(cur == k).sum() for k in cats], dtype=float)
    score = float(jensenshannon(ref_counts / ref_counts.sum(), cur_counts / cur_counts.sum(), base=2))
    if np.isnan(score):
        score = 0.0
    p = float(stats.chi2_contingency(np.vstack([ref_counts, cur_counts]))[1])
    return score, bool(p < config.P_VALUE and score >= config.MIN_EFFECT_CAT)


def _distribution(series):
    shares = series.value_counts(normalize=True)
    return {s: round(float(shares.get(s, 0.0)), 3) for s in config.SENTIMENTS}


def compute_drift(reference, current):
    if len(current) < config.MIN_CURRENT_ROWS:
        raise InsufficientDataError(
            f"Seulement {len(current)} avis récents : au moins {config.MIN_CURRENT_ROWS} "
            "sont nécessaires pour détecter une dérive."
        )

    features = []
    for name in NUMERIC_FEATURES:
        score, drifted = _numeric(reference[name], current[name])
        features.append({"name": name, "score": round(score, 3), "drifted": drifted})
    for name in CATEGORICAL_FEATURES:
        score, drifted = _categorical(reference[name], current[name])
        features.append({"name": name, "score": round(score, 3), "drifted": drifted})

    share = sum(f["drifted"] for f in features) / len(features)
    if share >= config.ALERT_SHARE:
        status = "alert"
    elif share >= config.WARNING_SHARE:
        status = "warning"
    else:
        status = "ok"

    perf = performance.compare(reference, current)
    return {
        # Contrat
        "status": status,
        "drift_score": round(share, 2),
        "threshold": config.ALERT_SHARE,
        "last_checked": datetime.now(timezone.utc).isoformat(),
        "features": features,
        "retrain_recommended": bool(status == "alert" or perf["degraded"]),
        # Compléments (optionnels pour le frontend)
        "prediction_distribution": {
            "reference": _distribution(reference["sentiment_predit"]),
            "current": _distribution(current["sentiment_predit"]),
        },
        "performance": perf,
        "sample_sizes": {"reference": int(len(reference)), "current": int(len(current))},
    }

"""Performance du modèle, si des étiquettes réelles sont disponibles."""
from sklearn.metrics import accuracy_score, f1_score

from . import config


def _unavailable(reason):
    return {"available": False, "reason": reason, "degraded": False}


def _scores(df):
    y, pred = df["label"], df["sentiment_predit"]
    return {
        "n": int(len(df)),
        "accuracy": round(float(accuracy_score(y, pred)), 3),
        "f1_macro": round(float(f1_score(y, pred, average="macro", zero_division=0)), 3),
    }


def compare(reference, current):
    if "label" not in reference.columns or "label" not in current.columns:
        return _unavailable("Aucune étiquette réelle disponible.")
    ref = reference.dropna(subset=["label"])
    cur = current.dropna(subset=["label"])
    if len(ref) < config.MIN_LABELLED_ROWS or len(cur) < config.MIN_LABELLED_ROWS:
        return _unavailable(
            f"Moins de {config.MIN_LABELLED_ROWS} avis étiquetés : performance non évaluée."
        )
    r, c = _scores(ref), _scores(cur)
    drop = r["accuracy"] - c["accuracy"]
    return {
        "available": True,
        "reference": r,
        "current": c,
        "accuracy_drop": round(drop, 3),
        "degraded": bool(drop >= config.ACCURACY_DROP_ALERT),
    }

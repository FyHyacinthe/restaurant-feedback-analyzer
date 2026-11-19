"""Analyse de dérive : python -m monitoring.run [--sample ok|alert]"""
import argparse
import json
import logging
import os
from pathlib import Path

import pandas as pd

from . import config, report, sample_data
from .drift import compute_drift
from .features import REQUIRED_COLUMNS, build_features, build_vocab

REPORT_URL = "/api/monitoring/report"


def _load(path):
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(f"Fichier introuvable : {path}")
    df = pd.read_csv(path)
    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"Colonnes manquantes dans {path.name} : {', '.join(sorted(missing))}")
    return df


def run(reference_path=None, current_path=None, demo=False):
    """Compare avis courants et référence, écrit drift.json et le rapport HTML."""
    reference = _load(reference_path or config.REFERENCE_CSV)
    current = _load(current_path or config.CURRENT_CSV)

    vocab = build_vocab(reference["text"])
    ref_f = build_features(reference, vocab)
    cur_f = build_features(current, vocab)

    payload = compute_drift(ref_f, cur_f)
    html = report.build_html_report(ref_f, cur_f, config.REPORT_HTML)
    payload["report_url"] = REPORT_URL if html else None
    payload["demo"] = bool(demo)

    config.REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    config.DRIFT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return payload


def ensure_report():
    """Garantit qu'une analyse existe. Sans données, génère des données de démo
    (désactivable avec MONITORING_DEMO=0 ; scénario avec MONITORING_SCENARIO=ok|alert)."""
    if config.DRIFT_JSON.exists():
        return
    if config.REFERENCE_CSV.exists() and config.CURRENT_CSV.exists():
        run()
        return
    if os.getenv("MONITORING_DEMO", "1") != "1":
        raise FileNotFoundError(
            f"Données de monitoring introuvables ({config.REFERENCE_CSV.name}, {config.CURRENT_CSV.name})."
        )
    sample_data.write_sample(os.getenv("MONITORING_SCENARIO", "alert"))
    run(demo=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Analyse de dérive des données (Evidently AI).")
    parser.add_argument("--sample", choices=["ok", "alert"], help="génère des données d'exemple avant l'analyse")
    parser.add_argument("--reference", help="CSV de référence")
    parser.add_argument("--current", help="CSV des avis récents")
    args = parser.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

    try:
        if args.sample:
            sample_data.write_sample(args.sample)
        payload = run(args.reference, args.current, demo=bool(args.sample))
    except (FileNotFoundError, ValueError) as exc:
        print(f"Erreur : {exc}")
        return 1

    drifted = [f["name"] for f in payload["features"] if f["drifted"]]
    print(f"Statut : {payload['status']} (drift_score {payload['drift_score']}, seuil {payload['threshold']})")
    print("Variables en dérive :", ", ".join(drifted) or "aucune")
    perf = payload["performance"]
    if perf["available"]:
        print(f"Précision : {perf['reference']['accuracy']} -> {perf['current']['accuracy']}")
    print("Ré-entraînement recommandé :", "oui" if payload["retrain_recommended"] else "non")
    print("JSON :", config.DRIFT_JSON)
    print("HTML :", config.REPORT_HTML if payload["report_url"] else "non généré (voir les avertissements)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

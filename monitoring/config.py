"""Chemins et seuils du monitoring."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
REPORTS_DIR = BASE_DIR / "reports"

# Colonnes attendues : text, predicted_sentiment, confidence (+ label si disponible)
REFERENCE_CSV = Path(os.getenv("MONITORING_REFERENCE_CSV", DATA_DIR / "reference.csv"))
CURRENT_CSV = Path(os.getenv("MONITORING_CURRENT_CSV", DATA_DIR / "current.csv"))

DRIFT_JSON = REPORTS_DIR / "drift.json"
REPORT_HTML = REPORTS_DIR / "drift_report.html"

# Dérive par variable : test significatif ET écart suffisant (évite les faux positifs)
P_VALUE = 0.05
MIN_EFFECT_NUM = 0.15  # statistique de Kolmogorov-Smirnov
MIN_EFFECT_CAT = 0.10  # distance de Jensen-Shannon

# Dérive globale = part des variables en dérive
WARNING_SHARE = 0.25
ALERT_SHARE = 0.50

MIN_CURRENT_ROWS = 30
MIN_LABELLED_ROWS = 30
ACCURACY_DROP_ALERT = 0.07  # baisse de précision qui déclenche le ré-entraînement

SENTIMENTS = ["positif", "neutre", "negatif"]

"""Fabrique des modèles de classification de sentiment (rôle M2).

Un seul endroit où les modèles sont définis : les notebooks 05 et 06 l'utilisent,
donc le modèle évalué à la fin est exactement celui qui a été choisi en validation.
"""
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import ComplementNB
from sklearn.svm import LinearSVC

SEED = 42
NOMS = ["regression_logistique", "svm_lineaire", "naive_bayes", "random_forest"]


def fabriquer(nom, **params):
    """Retourne un modèle scikit-learn non entraîné."""
    if nom == "regression_logistique":
        return LogisticRegression(max_iter=2000, class_weight="balanced", random_state=SEED, **params)
    if nom == "svm_lineaire":
        return LinearSVC(class_weight="balanced", random_state=SEED, **params)
    if nom == "naive_bayes":
        return ComplementNB(**params)
    if nom == "random_forest":
        return RandomForestClassifier(n_estimators=300, class_weight="balanced",
                                      random_state=SEED, n_jobs=-1, **params)
    raise ValueError(f"Modèle inconnu : {nom}")


def avec_probabilites(modele):
    """L'API a besoin de probabilités : on calibre les modèles qui n'en donnent pas (SVM)."""
    if hasattr(modele, "predict_proba"):
        return modele
    return CalibratedClassifierCV(modele, cv=3)

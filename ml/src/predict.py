"""Prédiction d'un avis : sentiment + aspects. Utilisé par l'API FastAPI (M4).

    from src.predict import predire
    predire("Le service était lent et les plats froids")
    # {'sentiment': 'négatif', 'probabilites': {...}, 'aspects': ['service', 'nourriture'], 'texte_propre': '...'}

Les fichiers modèle sont lus dans ml/models/ (model.pkl, aspects.pkl, tfidf_vectorizer.joblib).
"""
from functools import lru_cache
from pathlib import Path

import joblib

from src.preprocessing import nettoyer

MODELS = Path(__file__).resolve().parent.parent / "models"


@lru_cache(maxsize=1)
def _charger():
    sentiment = joblib.load(MODELS / "model.pkl")
    aspects = joblib.load(MODELS / "aspects.pkl")
    return sentiment, aspects


def predire(texte, seuil_aspect=None):
    """Retourne le sentiment (positif / négatif / neutre), les probabilités et les aspects détectés."""
    propre = nettoyer(texte)
    if not propre:
        raise ValueError("Avis vide après nettoyage")
    s, a = _charger()

    X = s["vectorizer"].transform([propre])
    proba = s["model"].predict_proba(X)[0]
    classes = list(s["model"].classes_)
    sentiment = classes[int(proba.argmax())]

    Xa = a["vectorizer"].transform([propre])
    aspects = []
    for nom, clf in a["modeles"].items():
        seuil = seuil_aspect if seuil_aspect is not None else a["seuils"][nom]
        if clf.predict_proba(Xa)[0, 1] >= seuil:
            aspects.append(nom)

    return {
        "sentiment": sentiment,
        "probabilites": {c: round(float(p), 4) for c, p in zip(classes, proba)},
        "aspects": aspects,
        "texte_propre": propre,
    }

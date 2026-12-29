"""API FastAPI — Restaurant Feedback Analyzer (rôle M4).

Lancer (depuis le dossier backend/) :
    uvicorn app.main:app --reload
Documentation interactive : http://127.0.0.1:8000/docs

L'API réutilise le code du dossier ml/ (prétraitement, modèles, explications). Son emplacement est
lu dans la variable d'environnement ML_DIR (par défaut : ../ml).
"""
import json
import logging
import os
import sys
import time
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

ML_DIR = Path(os.getenv("ML_DIR", Path(__file__).resolve().parents[2] / "ml")).resolve()
sys.path.insert(0, str(ML_DIR))

from src.explain import expliquer  # noqa: E402
from src.predict import MODELS, predire  # noqa: E402

from app.schemas import (AvisIn, ExplicationIn, ExplicationOut, LigneLot, LotIn,  # noqa: E402
                         PredictionOut)

logger = logging.getLogger("api")
LOG_PREDICTIONS = Path(os.getenv("PREDICTIONS_LOG", Path(__file__).resolve().parents[1] / "logs" / "predictions.jsonl"))

app = FastAPI(
    title="Restaurant Feedback Analyzer",
    description="Analyse le sentiment et les aspects d'un avis client de restaurant, et explique la prédiction.",
    version="1.0.0",
)

origines = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origines, allow_methods=["*"], allow_headers=["*"])


def _modeles_presents():
    return (MODELS / "model.pkl").exists() and (MODELS / "aspects.pkl").exists()


def _journaliser(resultat):
    """Garde une trace anonyme de chaque prédiction (sans le texte) : sert au suivi du data drift (M6)."""
    try:
        LOG_PREDICTIONS.parent.mkdir(parents=True, exist_ok=True)
        ligne = {
            "date": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "n_mots": len(resultat["texte_propre"].split()),
            "sentiment": resultat["sentiment"],
            "confiance": resultat["confiance"],
            "aspects": resultat["aspects"],
        }
        with LOG_PREDICTIONS.open("a", encoding="utf-8") as f:
            f.write(json.dumps(ligne, ensure_ascii=False) + "\n")
    except OSError:                       # un problème de journal ne doit jamais bloquer une prédiction
        logger.warning("Journal des prédictions inaccessible")


def _predire(texte):
    if not _modeles_presents():
        raise HTTPException(503, "Modèles introuvables : exécuter les notebooks 06 et 07 (ml/models/).")
    try:
        r = predire(texte)
    except ValueError as e:
        raise HTTPException(422, str(e))
    r["confiance"] = round(max(r["probabilites"].values()), 4)
    _journaliser(r)
    return r


@app.get("/health", tags=["Technique"])
def health():
    """État du service (utilisé par Docker et le monitoring)."""
    return {"statut": "ok" if _modeles_presents() else "modeles_absents", "modeles_charges": _modeles_presents()}


@app.post("/predict", response_model=PredictionOut, tags=["Analyse"])
def predict(avis: AvisIn):
    """Sentiment (positif / négatif / neutre), probabilités et aspects d'un avis."""
    return _predire(avis.texte)


@app.post("/predict/batch", response_model=list[LigneLot], tags=["Analyse"])
def predict_batch(lot: LotIn):
    """Analyse jusqu'à 100 avis d'un coup ; une erreur sur un avis n'arrête pas les autres."""
    lignes = []
    for i, t in enumerate(lot.textes):
        try:
            lignes.append(LigneLot(indice=i, texte=t, resultat=_predire(t)))
        except HTTPException as e:
            if e.status_code == 503:
                raise
            lignes.append(LigneLot(indice=i, texte=t, erreur=str(e.detail)))
    return lignes


@app.post("/explain", response_model=ExplicationOut, tags=["Analyse"])
def explain(demande: ExplicationIn):
    """Explique la prédiction : mots qui poussent vers la classe, mots qui s'y opposent, mots inconnus."""
    if not _modeles_presents():
        raise HTTPException(503, "Modèles introuvables : exécuter les notebooks 06 et 07 (ml/models/).")
    try:
        return expliquer(demande.texte, n=demande.n, classe=demande.classe)
    except ValueError as e:
        raise HTTPException(422, str(e))
    except (TypeError, KeyError) as e:
        raise HTTPException(400, f"Demande invalide : {e}")

"""API FastAPI — Restaurant Feedback Analyzer (rôle M4).

Lancer (depuis le dossier backend/) :
    uvicorn app.main:app --reload
Documentation interactive : http://127.0.0.1:8000/docs

L'API réutilise le code du dossier ml/ (prétraitement, modèles, explications). Son emplacement est
lu dans la variable d'environnement ML_DIR (par défaut : ../ml).
"""
import json
import logging
import math
import os
import sys
import time
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

ML_DIR = Path(os.getenv("ML_DIR", Path(__file__).resolve().parents[2] / "ml")).resolve()
sys.path.insert(0, str(ML_DIR))

from src.explain import expliquer  # noqa: E402
from src.predict import MODELS, _charger, predire  # noqa: E402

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


@lru_cache(maxsize=1)
def _vocabulaire():
    """Mots (unigrammes) connus du modèle : sert à mesurer la part de mots inconnus."""
    sentiment, _ = _charger()
    return frozenset(t for t in sentiment["vectorizer"].vocabulary_ if " " not in t)


def _taux_inconnus(texte_propre):
    mots = texte_propre.split()
    vocab = _vocabulaire()
    return sum(m not in vocab for m in mots) / len(mots) if mots else 0.0


def _journaliser(resultat):
    """Garde une trace anonyme de chaque prédiction (sans le texte) : sert au suivi du data drift (M6)."""
    try:
        LOG_PREDICTIONS.parent.mkdir(parents=True, exist_ok=True)
        ligne = {
            "date": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "n_mots": len(resultat["texte_propre"].split()),
            "sentiment": resultat["sentiment"],
            "confiance": resultat["confiance"],
            "taux_inconnus": round(_taux_inconnus(resultat["texte_propre"]), 4),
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


# ----------------------------------------------------------------------------- suivi du modèle
MIN_ANALYSES = 30          # en dessous, trop peu d'avis pour juger une dérive
FENETRE = 5000             # nombre maximal d'analyses récentes prises en compte
ORDRE_STATUT = {"stable": 0, "a_surveiller": 1, "derive": 2}


def _lire_json(chemin):
    try:
        return json.loads(Path(chemin).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _lire_journal():
    if not LOG_PREDICTIONS.exists():
        return []
    lignes = []
    try:
        brut = LOG_PREDICTIONS.read_text(encoding="utf-8").splitlines()[-FENETRE:]
    except OSError:
        return []
    for l in brut:
        try:
            lignes.append(json.loads(l))
        except ValueError:
            continue
    return lignes


def _psi(ref, actuel):
    """Population Stability Index : < 0,1 stable ; 0,1 à 0,25 à surveiller ; > 0,25 changement net."""
    eps = 1e-4
    return sum(((actuel.get(k, 0) + eps) - (ref.get(k, 0) + eps)) * math.log((actuel.get(k, 0) + eps) / (ref.get(k, 0) + eps))
               for k in set(ref) | set(actuel))


def _statut(valeur, seuil_surveiller, seuil_derive):
    return "derive" if valeur > seuil_derive else "a_surveiller" if valeur > seuil_surveiller else "stable"


def _indicateurs(ref, rep, long_moy, inconnus, incertains):
    psi = _psi(ref["repartition"], rep)
    ecart_long = abs(long_moy - ref["longueur_moyenne"]) / ref["longueur_moyenne"]
    return [
        {"cle": "repartition", "nom": "Répartition des sentiments", "statut": _statut(psi, 0.10, 0.25),
         "valeur": round(psi, 3),
         "message": {"stable": "La répartition positif / négatif / neutre ressemble à celle observée pendant les essais.",
                     "a_surveiller": "La répartition des sentiments commence à s'écarter de celle des essais.",
                     "derive": "La répartition des sentiments a nettement changé : le public ou le contenu des avis a peut-être évolué."}[_statut(psi, 0.10, 0.25)]},
        {"cle": "longueur", "nom": "Longueur des avis", "statut": _statut(ecart_long, 0.25, 0.50),
         "valeur": round(ecart_long, 3),
         "message": {"stable": "Les avis ont la même longueur qu'à l'entraînement.",
                     "a_surveiller": "Les avis sont sensiblement plus longs ou plus courts qu'à l'entraînement.",
                     "derive": "Les avis n'ont plus la même taille qu'à l'entraînement : le modèle voit un autre type de texte."}[_statut(ecart_long, 0.25, 0.50)]},
        {"cle": "inconnus", "nom": "Mots inconnus du modèle", "statut": _statut(inconnus - ref["taux_inconnus"], 0.08, 0.20),
         "valeur": round(inconnus - ref["taux_inconnus"], 3),
         "message": {"stable": "La part de mots que le modèle ne connaît pas est normale.",
                     "a_surveiller": "Le modèle rencontre davantage de mots inconnus : son vocabulaire vieillit.",
                     "derive": "Beaucoup de mots sont inconnus du modèle : il est temps de le réentraîner avec des avis récents."}[_statut(inconnus - ref["taux_inconnus"], 0.08, 0.20)]},
        {"cle": "incertitude", "nom": "Prédictions incertaines", "statut": _statut(incertains - ref["part_incertains"], 0.12, 0.25),
         "valeur": round(incertains - ref["part_incertains"], 3),
         "message": {"stable": "Le modèle est aussi sûr de lui qu'au moment des essais.",
                     "a_surveiller": "Le modèle hésite plus souvent qu'avant.",
                     "derive": "Le modèle hésite beaucoup plus qu'avant : ses résultats sont moins fiables."}[_statut(incertains - ref["part_incertains"], 0.12, 0.25)]},
    ]


def _fiabilite_modele():
    m = _lire_json(MODELS / "metriques.json") or {}
    f1_aspects = None
    try:
        lignes = (MODELS / "metriques_aspects.csv").read_text(encoding="utf-8").splitlines()[1:]
        valeurs = [float(l.split(",")[-1]) for l in lignes if l.strip()]
        f1_aspects = round(sum(valeurs) / len(valeurs), 3) if valeurs else None
    except (OSError, ValueError):
        pass
    return {"algorithme": m.get("modele"), "exactitude_test": m.get("test_exactitude"),
            "f1_macro_test": m.get("test_f1_macro"), "hasard": m.get("hasard"), "n_test": m.get("n_test"),
            "f1_aspects_test": f1_aspects}


@app.get("/monitoring", tags=["Technique"])
def monitoring():
    """Activité récente de l'API et détection de dérive par rapport aux données d'entraînement."""
    journal = _lire_journal()
    n = len(journal)
    ref = _lire_json(MODELS / "reference_monitoring.json")
    reponse = {"total": n, "assez_de_donnees": n >= MIN_ANALYSES, "minimum_requis": MIN_ANALYSES,
               "reference": ref, "modele": _fiabilite_modele(), "indicateurs": [], "statut": "insuffisant",
               "repartition": {}, "aspects": {}, "par_jour": []}
    if n == 0:
        return reponse

    compte = Counter(l.get("sentiment") for l in journal)
    rep = {c: compte.get(c, 0) / n for c in ["positif", "négatif", "neutre"]}
    long_moy = sum(l.get("n_mots", 0) for l in journal) / n
    inconnus = sum(l.get("taux_inconnus", 0) for l in journal) / n
    seuil = (ref or {}).get("seuil_incertain", 0.5)
    incertains = sum(l.get("confiance", 1) < seuil for l in journal) / n
    aspects = Counter(a for l in journal for a in l.get("aspects", []))

    jours = defaultdict(Counter)
    for l in journal:
        jours[str(l.get("date", ""))[:10]][l.get("sentiment")] += 1
    par_jour = [{"jour": j, "total": sum(c.values()), "positif": c.get("positif", 0),
                 "négatif": c.get("négatif", 0), "neutre": c.get("neutre", 0)}
                for j, c in sorted(jours.items()) if j][-14:]

    reponse.update({
        "periode": {"debut": journal[0].get("date"), "fin": journal[-1].get("date")},
        "repartition": {c: round(v, 4) for c, v in rep.items()},
        "longueur_moyenne": round(long_moy, 2), "taux_inconnus": round(inconnus, 4),
        "part_incertains": round(incertains, 4),
        "confiance_moyenne": round(sum(l.get("confiance", 0) for l in journal) / n, 4),
        "aspects": dict(aspects), "par_jour": par_jour,
    })
    if ref and n >= MIN_ANALYSES:
        indicateurs = _indicateurs(ref, rep, long_moy, inconnus, incertains)
        reponse["indicateurs"] = indicateurs
        reponse["statut"] = max((i["statut"] for i in indicateurs), key=ORDRE_STATUT.get)
    return reponse


# ----------------------------------------------------------------------------- interface web
# Montée EN DERNIER : les routes de l'API ci-dessus restent prioritaires.
FRONTEND_DIR = Path(os.getenv("FRONTEND_DIR", Path(__file__).resolve().parents[2] / "frontend"))
if FRONTEND_DIR.is_dir():
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="interface")

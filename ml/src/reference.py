"""Construit la référence du suivi (monitoring) : ce à quoi ressemble un fonctionnement normal du modèle.

    python -m src.reference        (depuis ml/, après les notebooks 03 à 07)

Écrit models/reference_monitoring.json, lu par l'API (route /monitoring) pour détecter une dérive :
distribution des sentiments prédits, longueur des avis, part de mots inconnus, part de prédictions incertaines.
Le fichier est versionné (petit) : il doit voyager avec le modèle jusque dans Docker.
"""
import json
from collections import Counter
from pathlib import Path

import pandas as pd

from src.predict import MODELS, _charger, predire
from src.preprocessing import nettoyer

SEUIL_INCERTAIN = 0.5


def vocabulaire_unigrammes():
    s, _ = _charger()
    return {t for t in s["vectorizer"].vocabulary_ if " " not in t}


def taux_inconnus(texte_propre, vocab):
    mots = texte_propre.split()
    return sum(m not in vocab for m in mots) / len(mots) if mots else 0.0


def main():
    test = pd.read_csv(MODELS.parent / "data" / "processed" / "test.csv")
    vocab = vocabulaire_unigrammes()
    lignes = []
    for texte in test["texte"]:
        r = predire(texte)
        lignes.append((r["sentiment"], max(r["probabilites"].values()), len(r["texte_propre"].split()),
                       taux_inconnus(r["texte_propre"], vocab)))
    n = len(lignes)
    compte = Counter(l[0] for l in lignes)
    s = pd.Series([l[2] for l in lignes])
    ref = {
        "source": "jeu de test (data/processed/test.csv)",
        "n": n,
        "repartition": {c: round(compte.get(c, 0) / n, 4) for c in ["positif", "négatif", "neutre"]},
        "longueur_moyenne": round(float(s.mean()), 3),
        "longueur_ecart_type": round(float(s.std()), 3),
        "taux_inconnus": round(float(sum(l[3] for l in lignes) / n), 4),
        "part_incertains": round(sum(l[1] < SEUIL_INCERTAIN for l in lignes) / n, 4),
        "seuil_incertain": SEUIL_INCERTAIN,
    }
    (MODELS / "reference_monitoring.json").write_text(json.dumps(ref, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(ref, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

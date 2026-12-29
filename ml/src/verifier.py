"""Diagnostic du modèle livré.   Lancer depuis ml/ :   python -m src.verifier

Vérifie que model.pkl / aspects.pkl sont cohérents entre eux et avec le prétraitement :
  1. versions des bibliothèques (un modèle se recharge mal si scikit-learn change) ;
  2. cohérence interne (vocabulaire du vectoriseur = nombre de coefficients) ;
  3. taux de réussite sur 24 phrases de contrôle écrites à la main ;
  4. recalcul du score sur le jeu de test, comparé à celui enregistré par le notebook 06.
"""
import json
import platform
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import sklearn

from src.predict import MODELS, _charger, predire
from tests.phrases_controle import PHRASES

DATA = MODELS.parent / "data" / "processed"


def main():
    problemes = []
    print(f"Python {platform.python_version()} | scikit-learn {sklearn.__version__} | numpy {np.__version__}")

    s, a = _charger()
    modele, vec = s["model"], s["vectorizer"]
    print("modèle :", type(modele).__name__, "| classes :", list(modele.classes_), "| choix :", s.get("choix"))
    n_vocab = len(vec.vocabulary_)
    n_coef = modele.coef_.shape[1] if hasattr(modele, "coef_") else n_vocab
    print(f"vocabulaire : {n_vocab} termes | coefficients du modèle : {n_coef}")
    if n_vocab != n_coef:
        problemes.append("le vectoriseur et le modèle ne viennent pas du même entraînement")

    ok = [(t, c, predire(t)["sentiment"]) for t, c in PHRASES]
    taux = sum(c == p for _, c, p in ok) / len(ok)
    print(f"\nphrases de contrôle : {taux:.0%} correctes (un modèle sain dépasse 75 %, le hasard donne 50 %)")
    for t, c, p in ok:
        if c != p:
            print(f"   ✗ attendu {c}, prédit {p} : {t}")
    if taux < 0.70:
        problemes.append(f"seulement {taux:.0%} des phrases de contrôle sont correctes")

    mf = MODELS / "metriques.json"
    test_csv = DATA / "test.csv"
    if mf.exists() and test_csv.exists():
        enregistre = json.loads(mf.read_text(encoding="utf-8"))["test_exactitude"]
        test = pd.read_csv(test_csv)
        test = test[test["sentiment"] != "mixte"]
        recalcule = float(np.mean([predire(t)["sentiment"] == c for t, c in zip(test["texte"], test["sentiment"])]))
        print(f"\nexactitude sur le test : enregistrée par le notebook 06 = {enregistre:.3f} | recalculée maintenant = {recalcule:.3f}")
        if abs(enregistre - recalcule) > 0.02:
            problemes.append("le score recalculé diffère de celui du notebook 06 : fichiers issus d'exécutions différentes")
        if recalcule < 0.5:
            problemes.append(f"exactitude sur le test trop faible ({recalcule:.3f})")
    else:
        print("\n(jeu de test ou metriques.json absent : contrôle du score ignoré)")

    print()
    if problemes:
        print("PROBLÈME :")
        for p in problemes:
            print("  -", p)
        print("Piste : relancer les notebooks 02 → 03 → 04 → 05 → 06 → 07 dans l'ordre, chacun en entier (Run All), sans interruption.")
        return 1
    print("OK : le modèle est cohérent.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

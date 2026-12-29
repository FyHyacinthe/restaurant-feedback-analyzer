"""Tests de src/explain.py — nécessitent models/model.pkl et models/aspects.pkl."""
from pathlib import Path

import pytest

MODELS = Path(__file__).resolve().parent.parent / "models"
pytestmark = pytest.mark.skipif(
    not ((MODELS / "model.pkl").exists() and (MODELS / "aspects.pkl").exists()),
    reason="modèles absents : exécuter les notebooks 06 et 07",
)

from src.explain import expliquer, termes_importants  # noqa: E402


def test_explication_exacte():
    """Pour un modèle linéaire : biais + somme des contributions = score du modèle."""
    for texte in ["Ce n'est pas bon du tout, trop cher.", "Une ambiance magnifique, on a adoré !"]:
        r = expliquer(texte)
        assert r["biais"] + r["somme_contributions"] == pytest.approx(r["score_modele"], abs=1e-3)


def test_classe_expliquee_par_defaut_est_la_classe_predite():
    r = expliquer("Ce n'est pas bon du tout, trop cher.")
    assert r["classe_expliquee"] == r["sentiment"]
    assert r["pour"], "au moins un terme doit pousser vers la classe prédite"
    assert all(t["contribution"] > 0 for t in r["pour"]) and all(t["contribution"] < 0 for t in r["contre"])


def test_expliquer_une_autre_classe():
    r = expliquer("Une ambiance magnifique, on a adoré !", classe="négatif")
    assert r["classe_expliquee"] == "négatif"
    assert r["sentiment"] in {"positif", "négatif", "neutre"}


def test_mots_ignores_signales():
    r = expliquer("Un accueil extraordinairement chaleureux")
    assert "extraordinairement" in r["mots_ignores"]


def test_vue_globale():
    g = termes_importants("positif", n=5)
    assert len(g["pour"]) == 5 and len(g["contre"]) == 5


def test_texte_vide():
    with pytest.raises(ValueError):
        expliquer("???")

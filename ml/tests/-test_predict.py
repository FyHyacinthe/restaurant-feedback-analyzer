"""Tests de src/predict.py — nécessitent models/model.pkl et models/aspects.pkl
(produits par les notebooks 06 et 07). Sinon les tests sont ignorés."""
from pathlib import Path

import pytest

MODELS = Path(__file__).resolve().parent.parent / "models"
pytestmark = pytest.mark.skipif(
    not ((MODELS / "model.pkl").exists() and (MODELS / "aspects.pkl").exists()),
    reason="modèles absents : exécuter les notebooks 06 et 07",
)

from src.predict import predire  # noqa: E402


def test_structure_reponse():
    r = predire("Le service était lent et les plats étaient froids.")
    assert set(r) == {"sentiment", "probabilites", "aspects", "texte_propre"}
    assert r["sentiment"] in {"positif", "négatif", "neutre"}
    assert abs(sum(r["probabilites"].values()) - 1) < 0.01
    assert isinstance(r["aspects"], list)


def test_avis_clairement_positif():
    assert predire("Excellent restaurant, les plats sont délicieux et le service est super !")["sentiment"] == "positif"


def test_avis_clairement_negatif():
    assert predire("Service horrible, nourriture immangeable et prix trop élevés. N'y allez pas.")["sentiment"] == "négatif"


def test_aspect_prix_detecte():
    assert "prix" in predire("C'est beaucoup trop cher pour ce que c'est.")["aspects"]


def test_texte_vide():
    with pytest.raises(ValueError):
        predire("   !!! ")

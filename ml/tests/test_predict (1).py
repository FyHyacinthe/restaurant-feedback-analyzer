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


def test_phrases_de_controle():
    """Le modèle doit réussir la grande majorité de 24 phrases claires (un modèle cassé tombe vers 50 %)."""
    from tests.phrases_controle import PHRASES
    bons = sum(predire(t)["sentiment"] == c for t, c in PHRASES)
    assert bons / len(PHRASES) >= 0.70, f"seulement {bons}/{len(PHRASES)} — lancer : python -m src.verifier"


def test_aspect_prix_detecte_en_majorite():
    phrases = ["C'est beaucoup trop cher pour ce que c'est.", "Les prix sont très élevés.",
               "Le rapport qualité prix est excellent.", "Les tarifs sont raisonnables.",
               "Une addition salée pour une cuisine moyenne."]
    assert sum("prix" in predire(t)["aspects"] for t in phrases) >= 3


def test_texte_vide():
    with pytest.raises(ValueError):
        predire("   !!! ")

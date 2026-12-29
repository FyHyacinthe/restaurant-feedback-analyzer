"""Tests de l'API — lancer depuis backend/ :  python -m pytest -v
Nécessitent ml/models/model.pkl et ml/models/aspects.pkl (notebooks 06 et 07)."""
import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ.setdefault("PREDICTIONS_LOG", str(Path(__file__).resolve().parent / "_predictions_test.jsonl"))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import _modeles_presents, app  # noqa: E402

pytestmark = pytest.mark.skipif(not _modeles_presents(), reason="modèles absents : exécuter les notebooks 06 et 07")
client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["statut"] == "ok"


def test_predict_positif():
    r = client.post("/predict", json={"texte": "Excellent restaurant, les plats sont délicieux et le service est super !"})
    assert r.status_code == 200
    d = r.json()
    assert d["sentiment"] == "positif"
    assert 0 < d["confiance"] <= 1
    assert set(d["probabilites"]) == {"positif", "négatif", "neutre"}


def test_predict_negatif_et_aspect():
    r = client.post("/predict", json={"texte": "C'est beaucoup trop cher et pas bon du tout."})
    assert r.json()["sentiment"] == "négatif"
    assert "prix" in r.json()["aspects"]


def test_predict_texte_vide_refuse():
    assert client.post("/predict", json={"texte": ""}).status_code == 422
    assert client.post("/predict", json={"texte": "   !!! "}).status_code == 422
    assert client.post("/predict", json={}).status_code == 422


def test_predict_texte_trop_long():
    assert client.post("/predict", json={"texte": "a " * 2000}).status_code == 422


def test_batch_avec_une_erreur():
    r = client.post("/predict/batch", json={"textes": ["Super endroit, on a adoré !", "???"]})
    assert r.status_code == 200
    l = r.json()
    assert l[0]["resultat"]["sentiment"] == "positif" and l[0]["erreur"] is None
    assert l[1]["resultat"] is None and l[1]["erreur"]


def test_explain():
    r = client.post("/explain", json={"texte": "Ce n'est pas bon du tout, trop cher.", "n": 3})
    assert r.status_code == 200
    d = r.json()
    assert d["sentiment"] == "négatif" and len(d["pour"]) <= 3 and d["pour"]


def test_explain_classe_invalide():
    r = client.post("/explain", json={"texte": "Très bon", "classe": "inconnue"})
    assert r.status_code == 422


def test_journal_sans_texte():
    client.post("/predict", json={"texte": "Un repas correct sans plus."})
    contenu = Path(os.environ["PREDICTIONS_LOG"]).read_text(encoding="utf-8")
    assert "repas" not in contenu and "sentiment" in contenu

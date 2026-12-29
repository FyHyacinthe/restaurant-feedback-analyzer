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


def test_predict_structure():
    r = client.post("/predict", json={"texte": "Excellent restaurant, les plats sont délicieux et le service est super !"})
    assert r.status_code == 200
    d = r.json()
    assert d["sentiment"] in {"positif", "négatif", "neutre"}
    assert 0 < d["confiance"] <= 1
    assert set(d["probabilites"]) == {"positif", "négatif", "neutre"}
    assert isinstance(d["aspects"], list)


def test_phrases_de_controle_via_api():
    """Au moins 70 % de 24 phrases claires correctement classées (un modèle cassé tombe vers 50 %)."""
    import importlib.util
    chemin = Path(__file__).resolve().parents[2] / "ml" / "tests" / "phrases_controle.py"
    spec = importlib.util.spec_from_file_location("phrases_controle", chemin)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    PHRASES = module.PHRASES
    bons = sum(client.post("/predict", json={"texte": t}).json()["sentiment"] == c for t, c in PHRASES)
    assert bons / len(PHRASES) >= 0.70, f"seulement {bons}/{len(PHRASES)}"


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
    assert d["classe_expliquee"] == d["sentiment"] and len(d["pour"]) <= 3 and d["pour"]


def test_explain_classe_invalide():
    r = client.post("/explain", json={"texte": "Très bon", "classe": "inconnue"})
    assert r.status_code == 422


def test_journal_sans_texte():
    client.post("/predict", json={"texte": "Un repas correct sans plus."})
    contenu = Path(os.environ["PREDICTIONS_LOG"]).read_text(encoding="utf-8")
    assert "repas" not in contenu and "sentiment" in contenu


def test_journal_contient_taux_inconnus():
    client.post("/predict", json={"texte": "Un accueil extraordinairement chaleureux"})
    derniere = Path(os.environ["PREDICTIONS_LOG"]).read_text(encoding="utf-8").strip().splitlines()[-1]
    assert '"taux_inconnus"' in derniere


def test_monitoring_structure():
    for _ in range(3):
        client.post("/predict", json={"texte": "Le service était agréable."})
    r = client.get("/monitoring")
    assert r.status_code == 200
    d = r.json()
    assert d["total"] >= 3
    assert set(d["repartition"]) == {"positif", "négatif", "neutre"}
    assert abs(sum(d["repartition"].values()) - 1) < 0.01
    assert d["statut"] in {"insuffisant", "stable", "a_surveiller", "derive"}
    assert d["modele"]["exactitude_test"] is not None


def test_monitoring_detecte_une_derive(tmp_path, monkeypatch):
    """Un flux d'avis très différent de la référence doit déclencher une alerte."""
    import json
    import app.main as m
    faux = tmp_path / "journal.jsonl"
    lignes = [{"date": "2026-12-01T10:00:00", "n_mots": 40, "sentiment": "positif", "confiance": 0.3,
               "taux_inconnus": 0.8, "aspects": ["prix"]} for _ in range(60)]
    faux.write_text("\n".join(json.dumps(l) for l in lignes), encoding="utf-8")
    monkeypatch.setattr(m, "LOG_PREDICTIONS", faux)
    d = client.get("/monitoring").json()
    assert d["statut"] == "derive" and len(d["indicateurs"]) == 4


def test_monitoring_pas_assez_de_donnees(tmp_path, monkeypatch):
    import app.main as m
    monkeypatch.setattr(m, "LOG_PREDICTIONS", tmp_path / "vide.jsonl")
    d = client.get("/monitoring").json()
    assert d["total"] == 0 and d["statut"] == "insuffisant"


def test_interface_servie():
    from app.main import FRONTEND_DIR
    if not FRONTEND_DIR.is_dir():
        pytest.skip("dossier frontend/ absent")
    r = client.get("/")
    assert r.status_code == 200 and "text/html" in r.headers["content-type"]
    assert client.get("/docs").status_code == 200       # l'API reste accessible

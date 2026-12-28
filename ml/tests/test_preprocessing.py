"""Tests de src/preprocessing.py — lancer avec :  python -m pytest -v"""
import pandas as pd
import pytest

from src.preprocessing import MOTS_VIDES, NEGATIONS, nettoyer, nettoyer_serie


def test_minuscules():
    assert nettoyer("EXCELLENT Restaurant") == "excellent restaurant"


def test_ponctuation_supprimee():
    assert nettoyer("Super !!! Vraiment... génial, non ?") == "super vraiment génial non"


def test_negation_conservee():
    assert "pas" in nettoyer("Ce n'est pas bon").split()
    assert nettoyer("pas bon") == "pas bon"


def test_jamais_et_verbe_conserves():
    res = nettoyer("N'y retournerais JAMAIS.").split()
    assert "jamais" in res and "retournerais" in res


def test_elision_n_devient_ne():
    assert "ne" in nettoyer("Il n'était pas content").split()


def test_autres_elisions():
    assert nettoyer("L'ambiance d'ici") == "ambiance ici"


def test_nombres():
    assert nettoyer("On a payé 25,50 euros pour 3 plats") == "payé nombre euros nombre plats"


@pytest.mark.parametrize("entree", ["", "   ", None, 42, float("nan")])
def test_entrees_vides(entree):
    assert nettoyer(entree) == ""


def test_accents_conserves():
    assert nettoyer("Très déçu, être à l'écoute") == "très déçu à écoute"


def test_espaces_multiples():
    assert nettoyer("service    lent\n\net   froid") == "service lent froid"


def test_idempotence():
    t = "Le service n'était PAS à la hauteur... 10/10 !!!"
    assert nettoyer(nettoyer(t)) == nettoyer(t)


def test_aujourdhui():
    assert "aujourdhui" in nettoyer("Nous y étions aujourd'hui").split()


def test_tirets_url_emoji():
    assert nettoyer("rapport qualité-prix 😍 https://exemple.com/x") == "rapport qualité prix"


def test_negations_hors_mots_vides():
    assert not (NEGATIONS & MOTS_VIDES)


def test_sans_suppression_mots_vides():
    assert nettoyer("le plat", supprimer_mots_vides=False) == "le plat"


def test_serie():
    s = pd.Series(["Très BON !", None])
    assert nettoyer_serie(s).tolist() == ["très bon", ""]

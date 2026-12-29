"""Prétraitement des textes (français) — Restaurant Feedback Analyzer.

Ce module est utilisé à deux endroits, avec EXACTEMENT la même fonction :
  * à l'entraînement (notebooks, scripts du dossier ml/) ;
  * dans l'API FastAPI (M4) pour traiter chaque nouvel avis.
Si l'un des deux change, les prédictions deviennent fausses. Toute modification de
`nettoyer` doit donc être suivie d'un nouvel entraînement du modèle.

Utilisation :
    from src.preprocessing import nettoyer
    nettoyer("Le service était PAS bon du tout !!!")   # -> 'service pas bon tout' (selon les mots vides)
"""
import re
import unicodedata

# Mots qui changent le sens d'une phrase : on ne les supprime JAMAIS.
# « pas bon » ne doit pas devenir « bon ».
NEGATIONS = frozenset({
    "ne", "pas", "jamais", "rien", "aucun", "aucune", "sans", "plus", "ni", "personne",
})

# Mots vides volontairement courts : seulement des mots grammaticaux sans valeur de sentiment.
# On garde les intensificateurs (très, trop, peu, assez, vraiment) et les mots d'opinion (bien, mal, mieux).
_MOTS_VIDES_BRUTS = """
le la les un une des de du au aux en dans sur sous par pour avec chez entre vers
et ou mais donc car or que qui quoi dont où
je tu il elle on nous vous ils elles me te se lui leur leurs y
mon ma mes ton ta tes son sa ses notre nos votre vos
ce cet cette ces ça cela ceci celui celle
est était étaient sont sera seront été être suis es êtes sommes
a ai as avons avez ont avait avaient eu avoir
fait faire
si comme
"""
MOTS_VIDES = frozenset(_MOTS_VIDES_BRUTS.split()) - NEGATIONS

_RE_URL = re.compile(r"https?://\S+|www\.\S+")
_RE_NOMBRE = re.compile(r"\d+(?:[.,]\d+)?")
_RE_ELISION_N = re.compile(r"\bn['’]")
# l' d' j' c' s' t' m' qu' jusqu' lorsqu' puisqu' : on enlève l'article élidé et on garde le mot
_RE_ELISION = re.compile(r"\b(?:[cdjlmst]|qu|jusqu|lorsqu|puisqu)['’]")
_RE_NON_LETTRE = re.compile(r"[^a-zàâäçéèêëîïôöûùüÿœæ\s]")
_RE_ESPACES = re.compile(r"\s+")


def nettoyer(texte, supprimer_mots_vides=True):
    """Transforme un avis brut en texte normalisé, prêt pour la vectorisation.

    Étapes :
      1. minuscules, normalisation Unicode ;
      2. suppression des URL ;
      3. les nombres deviennent le mot « nombre » ;
      4. apostrophes : « n' » devient « ne », les autres élisions (l', d', j'...) sont retirées ;
      5. la ponctuation, les tirets et les emojis deviennent des espaces ;
      6. suppression des mots vides, SAUF les négations ;
      7. espaces normalisés.

    Une entrée vide ou qui n'est pas du texte (None, nombre...) renvoie une chaîne vide.
    """
    if not isinstance(texte, str):
        return ""
    t = unicodedata.normalize("NFC", texte).lower()
    t = _RE_URL.sub(" ", t)
    t = _RE_NOMBRE.sub(" nombre ", t)
    t = t.replace("aujourd'hui", "aujourdhui").replace("aujourd’hui", "aujourdhui")
    t = _RE_ELISION_N.sub("ne ", t)
    t = _RE_ELISION.sub(" ", t)
    t = _RE_NON_LETTRE.sub(" ", t)
    mots = _RE_ESPACES.sub(" ", t).strip().split()
    if supprimer_mots_vides:
        mots = [m for m in mots if m not in MOTS_VIDES]
    return " ".join(mots)


def nettoyer_serie(serie, supprimer_mots_vides=True):
    """Applique `nettoyer` à une colonne pandas."""
    return serie.map(lambda t: nettoyer(t, supprimer_mots_vides))

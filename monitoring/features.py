"""Calcul des variables surveillées à partir des avis."""
import re
import unicodedata
from collections import Counter

import pandas as pd

NUMERIC_FEATURES = [
    "longueur_texte",
    "nb_mots",
    "taux_mots_inconnus",
    "part_negations",
    "nb_exclamations",
    "score_confiance",
]
CATEGORICAL_FEATURES = ["sentiment_predit"]
FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES

REQUIRED_COLUMNS = {"text", "predicted_sentiment", "confidence"}
NEGATIONS = {"pas", "jamais", "aucun", "aucune", "rien", "ni"}
_WORD = re.compile(r"[a-z]+")


def _strip_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def tokenize(text):
    return _WORD.findall(_strip_accents(str(text).lower()))


def build_vocab(texts, min_docs=2):
    """Mots présents dans au moins `min_docs` avis de référence."""
    counts = Counter()
    for t in texts.fillna(""):
        counts.update(set(tokenize(t)))
    return {w for w, n in counts.items() if n >= min_docs}


def build_features(df, vocab):
    texts = df["text"].fillna("")
    tokens = texts.map(tokenize)
    out = pd.DataFrame(
        {
            "longueur_texte": texts.str.len(),
            "nb_mots": tokens.map(len),
            "taux_mots_inconnus": tokens.map(
                lambda t: sum(w not in vocab for w in t) / len(t) if t else 0.0
            ),
            "part_negations": tokens.map(
                lambda t: sum(w in NEGATIONS for w in t) / len(t) if t else 0.0
            ),
            "nb_exclamations": texts.str.count("!"),
            "score_confiance": pd.to_numeric(df["confidence"], errors="coerce"),
            "sentiment_predit": df["predicted_sentiment"].astype(str),
        }
    )
    if "label" in df.columns:
        out["label"] = df["label"]
    return out.reset_index(drop=True)

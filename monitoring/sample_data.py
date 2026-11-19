"""Données d'exemple pour la démo : référence + avis récents avec dérive volontaire."""
from datetime import datetime, timedelta, timezone

import numpy as np
import pandas as pd

from . import config

SENTIMENTS = config.SENTIMENTS

POS = [
    "La nourriture était excellente",
    "Le service était impeccable",
    "Les plats sont savoureux et copieux",
    "Le personnel est souriant et attentionné",
    "Une ambiance chaleureuse et agréable",
    "Un très bon rapport qualité-prix",
    "La salle est propre et bien tenue",
    "Le menu du jour est une très bonne affaire",
]
NEU = [
    "Repas correct, sans plus",
    "Rien de spécial à signaler",
    "Cuisine correcte mais sans surprise",
    "Cadre agréable, plats moyens",
    "Service normal et prix habituels",
    "Une adresse comme une autre",
]
NEG = [
    "Nous avons attendu plus d'une heure",
    "Le serveur n'était pas aimable",
    "Les plats sont arrivés froids",
    "Beaucoup trop cher pour ce que c'est",
    "Les portions sont minuscules",
    "La salle était bruyante et sale",
    "Le service est très lent",
    "Il n'y a pas assez de choix sur la carte",
]
# Vocabulaire absent de la référence : livraison, appli, emporter
DELIVERY_POS = [
    "Livraison rapide et plats encore chauds",
    "Le livreur était aimable et ponctuel",
    "Commande à emporter prête à l'heure",
    "L'application est simple et pratique",
    "Emballage soigné, rien n'a coulé",
    "Le suivi de commande dans l'appli est clair",
]
DELIVERY_NEU = [
    "Livraison dans les temps, plats moyens",
    "Commande à emporter correcte",
    "L'application fonctionne, sans plus",
    "Emballage standard, rien à signaler",
    "Frais de livraison habituels",
    "Livreur poli mais pressé",
]
DELIVERY_NEG = [
    "La livraison a pris une heure et demie",
    "Le livreur n'a pas trouvé l'adresse",
    "Commande à emporter incomplète",
    "L'application a planté au moment de payer",
    "Le burger est arrivé froid et écrasé",
    "Les frais de livraison sont abusifs",
    "Emballage abîmé, sauce renversée partout",
    "Le suivi de commande dans l'appli ne fonctionne pas",
]
LOUD = [
    "Incroyable !",
    "Une honte !",
    "À éviter absolument !!",
    "Merci à toute l'équipe !",
    "Jamais vu ça !",
]

BASE = {
    "probs": (0.50, 0.20, 0.30),
    "delivery": 0.0,
    "extra_phrases": 0,
    "loud": 0.08,
    "accuracy": 0.88,
    "conf": 0.82,
}
SCENARIOS = {
    "reference": BASE,
    "ok": BASE,
    "alert": {
        **BASE,
        "probs": (0.22, 0.13, 0.65),
        "delivery": 0.60,
        "extra_phrases": 2,
        "loud": 0.50,
        "accuracy": 0.64,
        "conf": 0.68,
    },
}


def _text(rng, label, p):
    delivery = rng.random() < p["delivery"]
    if delivery:
        pool = {"positif": DELIVERY_POS, "neutre": DELIVERY_NEU, "negatif": DELIVERY_NEG}[label]
    else:
        pool = {"positif": POS, "neutre": NEU, "negatif": NEG}[label]
    n = min(int(rng.integers(1, 3)) + p["extra_phrases"], len(pool))
    text = ". ".join(str(s) for s in rng.choice(pool, size=n, replace=False)) + "."
    if rng.random() < p["loud"]:
        text += " " + str(rng.choice(LOUD))
    return text


def make_reviews(n, scenario, seed, days=14, end=None):
    p = SCENARIOS[scenario]
    rng = np.random.default_rng(seed)
    end = end or datetime.now(timezone.utc)
    rows = []
    for _ in range(n):
        label = str(rng.choice(SENTIMENTS, p=p["probs"]))
        correct = rng.random() < p["accuracy"]
        predicted = label if correct else str(rng.choice([s for s in SENTIMENTS if s != label]))
        confidence = float(np.clip(rng.normal(p["conf"] if correct else p["conf"] - 0.15, 0.08), 0.4, 0.99))
        rating = {"positif": int(rng.choice([4, 5])), "neutre": 3, "negatif": int(rng.choice([1, 2]))}[label]
        created = end - timedelta(minutes=int(rng.integers(0, days * 24 * 60)))
        rows.append(
            {
                "text": _text(rng, label, p),
                "rating": rating,
                "label": label,
                "predicted_sentiment": predicted,
                "confidence": round(confidence, 3),
                "created_at": created.isoformat(),
            }
        )
    return pd.DataFrame(rows)


def write_sample(scenario="alert", n_reference=600, n_current=200):
    if scenario not in ("ok", "alert"):
        raise ValueError("Scénario inconnu : utilisez 'ok' ou 'alert'.")
    now = datetime.now(timezone.utc)
    reference = make_reviews(n_reference, "reference", seed=42, days=60, end=now - timedelta(days=30))
    current = make_reviews(n_current, scenario, seed=7, days=14, end=now)
    config.REFERENCE_CSV.parent.mkdir(parents=True, exist_ok=True)
    config.CURRENT_CSV.parent.mkdir(parents=True, exist_ok=True)
    reference.to_csv(config.REFERENCE_CSV, index=False, encoding="utf-8")
    current.to_csv(config.CURRENT_CSV, index=False, encoding="utf-8")

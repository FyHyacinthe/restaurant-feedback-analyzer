# Contrat d'API : Restaurant Feedback Analyzer

Proposition du frontend (Membre 6), à valider avec Membre 4.
Le frontend vérifie chaque réponse (`frontend/src/api/validators.js`) : un champ manquant ou
invalide s'affiche à l'utilisateur sous la forme « Réponse inattendue du serveur (champ) ».

## Règles générales

- Toutes les routes commencent par `/api/`. Format JSON, UTF-8.
- Erreur : statut HTTP + corps `{"detail": "message lisible en français"}`.
  Le frontend affiche `detail` quand c'est une chaîne (le `detail` en liste de FastAPI donne un message générique).
- Route `/api/...` inconnue : **404 JSON**, jamais `index.html`.
- Production : un seul serveur (FastAPI sert aussi le frontend), donc pas de CORS.
  Développement : le proxy Vite envoie `/api` vers `http://localhost:8000`.
- Délai maximal côté frontend : 15 secondes.
- Dates : ISO 8601 UTC, par exemple `2026-10-07T10:00:00Z`.
- Sentiment global : `positif`, `neutre`, `negatif` (sans accent).
- Sentiment d'un aspect : `positif` ou `negatif` seulement (pas de neutre).
- Aspects (clés exactes) : `nourriture`, `service`, `temps_attente`, `prix`, `ambiance`,
  `proprete`, `menu`, `portions`.

## 1. POST /api/predict

Corps :

    { "text": "La nourriture était excellente, mais nous avons beaucoup attendu.", "rating": 2 }

Réponse 200 :

    {
      "id": "rev_045",
      "sentiment": "negatif",
      "confidence": 0.7,
      "aspects": [
        { "aspect": "nourriture", "sentiment": "positif" },
        { "aspect": "temps_attente", "sentiment": "negatif" }
      ],
      "explanation": { "top_words": [ { "word": "attendu", "weight": 0.79 } ] },
      "created_at": "2026-10-07T10:00:00Z"
    }

Règles :
- `text` : entre 3 et 1000 caractères après `trim`, sinon 422 avec un `detail` en français.
  Le frontend n'envoie rien en dessous de 10 caractères.
- `rating` : optionnel, entier de 1 à 5, sinon 422.
- `confidence` : nombre entre 0 et 1.
- `explanation` : optionnel, à omettre si indisponible. `weight` positif = le mot pousse vers le
  sentiment prédit, négatif = il va à l'encontre (à confirmer avec Membre 3).
- **Chaque prédiction doit être enregistrée** : elle alimente `/api/reviews`, `/api/stats` et le monitoring.

## 2. GET /api/reviews

| Paramètre | Valeur | Défaut |
|---|---|---|
| `page` | entier à partir de 1 | 1 |
| `limit` | 1 à 50 | 10 |
| `sentiment` | `positif`, `neutre`, `negatif` | tous |
| `aspect` | une clé d'aspect | tous |
| `aspect_sentiment` | `positif` ou `negatif`, appliqué à `aspect` | tous |
| `q` | texte recherché dans l'avis, sans tenir compte des accents ni de la casse | aucun |
| `sort` | `date_desc`, `date_asc`, `note_desc`, `note_asc`, `confiance_asc` | `date_desc` |

Pour `note_*`, les avis sans note passent en dernier. Réponse 200 :

    {
      "items": [
        {
          "id": "rev_044",
          "text": "Accueil et cuisine au top, merci à toute l'équipe !",
          "rating": 5,
          "sentiment": "positif",
          "confidence": 0.91,
          "aspects": [ { "aspect": "service", "sentiment": "positif" } ],
          "created_at": "2026-08-12T13:20:00Z"
        }
      ],
      "total": 44,
      "page": 1
    }

`rating` vaut `null` si l'avis n'a pas de note. `total` compte les avis après filtres.

## 3. GET /api/stats

    {
      "total": 44,
      "distribution": { "positif": 21, "neutre": 9, "negatif": 14 },
      "aspects": [ { "aspect": "nourriture", "positif": 20, "negatif": 6 } ],
      "timeline": [ { "date": "2026-09-14", "positif": 4, "neutre": 1, "negatif": 2 } ],
      "recurring_issues": [ { "aspect": "service", "count": 7 } ]
    }

- `aspects` : les 8 aspects, même à zéro. `positif` et `negatif` = nombre d'avis où l'aspect est positif ou négatif.
- `timeline` : une entrée par semaine (date du lundi, `YYYY-MM-DD`), ordre croissant, semaines vides incluses avec des zéros.
- `recurring_issues` : aspects avec au moins 2 avis négatifs, du plus fréquent au moins fréquent, 5 au maximum.
- Avec 0 avis, renvoyer `total: 0` et des listes vides : le frontend affiche un état vide.

## 4. GET /api/monitoring/health

    {
      "status": "ok",
      "model_version": "v1.0.0",
      "uptime_s": 259200,
      "latency_ms_p50": 42,
      "predictions_24h": 4
    }

`status` : `ok`, `degraded` ou `down`. À garder en plus d'un `/health` simple pour le healthcheck Docker (issue #34).

## 5. Dérive du modèle (fourni par `monitoring/`)

- `GET /api/monitoring/drift` : analyse de dérive (format dans `monitoring/README.md`).
- `POST /api/monitoring/drift/refresh` : relance l'analyse.
- `GET /api/monitoring/report` : rapport HTML Evidently AI.

À brancher en deux lignes dans `main.py` :

    from monitoring.service import router as monitoring_router
    app.include_router(monitoring_router, prefix="/api/monitoring")

Ne pas redéfinir `/health` à l'intérieur de ce routeur.

## 6. Stockage et démo (à décider avec Membre 4)

- Aucune issue ne couvre le stockage des avis : SQLite suffit. Colonnes proposées : `id`, `text`,
  `rating`, `sentiment`, `confidence`, `aspects` (JSON), `created_at`.
- Le stockage d'un Space Hugging Face gratuit est éphémère : au démarrage, si la table est vide,
  charger les avis d'exemple de `frontend/docs/avis_exemple.json` (44 avis ; `jours_ecoules` = ancienneté
  en jours, à convertir en `created_at`). Sans cela, Dashboard et Monitoring sont vides pendant la soutenance.
- Le monitoring lit `monitoring/data/current.csv` (colonnes `text`, `predicted_sentiment`,
  `confidence`, `label` optionnel) : prévoir un export des avis récents vers ce fichier.

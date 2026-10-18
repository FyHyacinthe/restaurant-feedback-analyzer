# Monitoring du modèle

Détection de dérive des données (Evidently AI), suivi de la performance et routeur FastAPI
pour la page Monitoring du frontend.

## Principe

On compare les **avis récents** aux **données de référence** (jeu d'entraînement ou de test).
Le JSON de `/api/monitoring/drift` est calculé avec scipy ; Evidently AI génère le **rapport HTML**
sur les mêmes variables. Une mise à jour d'Evidently ne peut donc pas casser l'API, et si Evidently
échoue, le JSON est quand même produit.

## Installation et commandes

    python -m venv monitoring/.venv
    source monitoring/.venv/Scripts/activate
    pip install -r monitoring/requirements.txt

    python -m monitoring.run --sample alert    # données d'exemple avec dérive volontaire
    python -m monitoring.run --sample ok       # données d'exemple stables
    python -m monitoring.run                   # sur les vrais fichiers CSV
    python -m pytest monitoring/tests -q       # tests
    uvicorn monitoring.dev_server:app --port 8000   # serveur de test local

## Données attendues

Deux fichiers CSV : `monitoring/data/reference.csv` et `monitoring/data/current.csv`
(chemins modifiables avec `MONITORING_REFERENCE_CSV` et `MONITORING_CURRENT_CSV`).

| Colonne | Obligatoire | Contenu |
|---|---|---|
| `text` | oui | texte de l'avis |
| `predicted_sentiment` | oui | `positif`, `neutre` ou `negatif` |
| `confidence` | oui | confiance du modèle, entre 0 et 1 |
| `label` | non | sentiment réel, pour évaluer la performance |

Le dossier `data/` n'est pas versionné. La référence est à fournir par Membre 2 (prédictions du jeu
de test) et les avis récents par Membre 4 (export de la base).

## Variables surveillées

| Variable | Sens |
|---|---|
| `longueur_texte`, `nb_mots` | taille des avis |
| `taux_mots_inconnus` | part de mots absents du vocabulaire de référence (nouveau vocabulaire) |
| `part_negations` | part de mots de négation |
| `nb_exclamations` | nombre de « ! » |
| `score_confiance` | confiance du modèle |
| `sentiment_predit` | distribution des classes prédites |

Test statistique : Kolmogorov-Smirnov pour les variables numériques (score = statistique, entre 0 et 1),
χ² pour `sentiment_predit` (score = distance de Jensen-Shannon). Une variable est en dérive si le test
est significatif (p < 0,05) **et** l'écart est suffisant (0,15 pour K-S, 0,10 pour Jensen-Shannon),
ce qui évite les faux positifs.

## Statuts et seuils (`config.py`)

| Seuil | Valeur | Rôle |
|---|---|---|
| `WARNING_SHARE` | 0,25 | part de variables en dérive qui donne `warning` |
| `ALERT_SHARE` | 0,50 | part de variables en dérive qui donne `alert` |
| `ACCURACY_DROP_ALERT` | 0,07 | baisse de précision qui déclenche le ré-entraînement |
| `MIN_CURRENT_ROWS` | 30 | avis récents minimum pour analyser |
| `MIN_LABELLED_ROWS` | 30 | avis étiquetés minimum pour évaluer la performance |

`drift_score` = part des variables en dérive. Le statut est `ok` sous 25 %, `warning` à partir de 25 %,
`alert` à partir de 50 %.

## Quand ré-entraîner (proposition à valider avec l'équipe, issue #61)

`retrain_recommended` vaut `true` si le statut est `alert` **ou** si la précision baisse d'au moins
7 points. Processus proposé :

1. Constater l'alerte sur la page Monitoring et ouvrir le rapport Evidently.
2. Rassembler des avis récents étiquetés (Membre 1).
3. Ré-entraîner et comparer les modèles, en suivant l'expérience dans MLflow (Membre 2, issue #60).
4. Déployer le nouveau `model.pkl` (Membre 5) et remplacer `reference.csv` par le nouveau jeu.
5. Relancer l'analyse : le statut doit revenir à `ok`.

## API (routeur `service.py`)

| Route | Rôle |
|---|---|
| `GET /drift` | dernière analyse (la crée à la demande si absente) |
| `POST /drift/refresh` | relance l'analyse |
| `GET /report` | rapport HTML Evidently AI |

À brancher dans l'API :

    from monitoring.service import router as monitoring_router
    app.include_router(monitoring_router, prefix="/api/monitoring")

Exemple de réponse de `/drift` (champs du contrat, puis compléments optionnels) :

    {
      "status": "alert",
      "drift_score": 1.0,
      "threshold": 0.5,
      "last_checked": "2026-10-06T10:31:17+00:00",
      "features": [ { "name": "longueur_texte", "score": 0.987, "drifted": true } ],
      "retrain_recommended": true,
      "prediction_distribution": { "reference": { "positif": 0.46, "neutre": 0.205, "negatif": 0.335 },
                                   "current": { "positif": 0.3, "neutre": 0.24, "negatif": 0.46 } },
      "performance": { "available": true, "accuracy_drop": 0.225, "degraded": true },
      "sample_sizes": { "reference": 600, "current": 200 },
      "report_url": "/api/monitoring/report",
      "demo": true
    }

## Démo (Hugging Face)

Le stockage d'un Space gratuit est éphémère. Sans fichiers CSV, `GET /drift` génère des données
d'exemple (`"demo": true`), avec ces variables d'environnement :

| Variable | Valeur | Effet |
|---|---|---|
| `MONITORING_DEMO` | `1` (défaut) ou `0` | autorise ou non les données d'exemple |
| `MONITORING_SCENARIO` | `alert` (défaut) ou `ok` | scénario d'exemple |

`alert` permet de montrer une alerte de dérive en soutenance.

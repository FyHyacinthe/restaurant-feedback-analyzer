# Backend — API FastAPI

## Installation (une fois)
Depuis la racine du dépôt :
```
.\venv\Scripts\python.exe -m pip install -r backend/requirements.txt
```
Les modèles doivent exister dans `ml/models/` (`model.pkl`, `aspects.pkl` : notebooks 06 et 07).

## Lancer
```
cd backend
..\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```
Documentation interactive : http://127.0.0.1:8000/docs

## Routes
| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | état du service |
| POST | `/predict` | sentiment + aspects d'un avis |
| POST | `/predict/batch` | jusqu'à 100 avis |
| POST | `/explain` | pourquoi cette prédiction (mots pour / contre / inconnus) |

Exemple :
```
curl -X POST http://127.0.0.1:8000/predict -H "Content-Type: application/json" -d "{\"texte\": \"Le service était super !\"}"
```

## Variables d'environnement
`ML_DIR` (dossier ml/), `CORS_ORIGINS` (adresses du frontend, séparées par des virgules), `PREDICTIONS_LOG` (journal des prédictions, pour M6).

## Tests
```
cd backend
..\venv\Scripts\python.exe -m pytest -v
```

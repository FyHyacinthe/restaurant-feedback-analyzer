# Image de l'API. À construire depuis la RACINE du dépôt :
#   docker build -f backend/Dockerfile -t restaurant-api .
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ML_DIR=/app/ml

WORKDIR /app

# 1) dépendances d'abord : cette couche est mise en cache tant que requirements.txt ne change pas
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# 2) code ML (prétraitement, prédiction, explication) et modèles entraînés
COPY ml/src ml/src
COPY ml/models ml/models

# 3) code de l'API
COPY backend/app backend/app

# utilisateur sans droits : si l'API est compromise, elle ne contrôle pas le conteneur
RUN useradd --create-home appuser \
    && mkdir -p /app/backend/logs \
    && chown -R appuser /app
USER appuser

WORKDIR /app/backend
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/health').status == 200 else 1)"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

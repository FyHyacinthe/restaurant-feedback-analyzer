"""Serveur de test local : uvicorn monitoring.dev_server:app --port 8000"""
import time

from fastapi import FastAPI

from .service import router

STARTED = time.time()

app = FastAPI(title="Monitoring (test local)")
app.include_router(router, prefix="/api/monitoring")


@app.get("/api/monitoring/health")
def health():
    # Stub de test : la vraie route appartient à l'API (Membre 4)
    return {
        "status": "ok",
        "model_version": "dev",
        "uptime_s": int(time.time() - STARTED),
        "latency_ms_p50": 0,
        "predictions_24h": 0,
    }

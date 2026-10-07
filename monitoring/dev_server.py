"""Serveur de test local : uvicorn monitoring.dev_server:app --port 8000

Si frontend/dist existe (npm run build), il est aussi servi, comme sur Hugging Face
(un seul serveur, port 7860) : uvicorn monitoring.dev_server:app --port 7860
"""
import time
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

from .service import router

STARTED = time.time()
DIST = (Path(__file__).resolve().parents[1] / "frontend" / "dist").resolve()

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


if DIST.is_dir():

    # À déclarer en dernier : sert le site et renvoie index.html pour les routes React
    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        if full_path == "api" or full_path.startswith("api/"):
            # Route d'API inconnue : 404 JSON, jamais index.html
            raise HTTPException(status_code=404, detail="Route introuvable.")
        candidate = (DIST / full_path).resolve()
        if full_path and candidate.is_file() and DIST in candidate.parents:
            return FileResponse(candidate)
        return FileResponse(DIST / "index.html")

"""Routeur FastAPI du monitoring.

Intégration côté API (Membre 4), dans main.py :

    from monitoring.service import router as monitoring_router
    app.include_router(monitoring_router, prefix="/api/monitoring")
"""
import json

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from . import config
from .run import ensure_report, run

router = APIRouter(tags=["monitoring"])


def _payload():
    try:
        ensure_report()
    except (FileNotFoundError, ValueError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return json.loads(config.DRIFT_JSON.read_text(encoding="utf-8"))


@router.get("/drift")
def get_drift():
    return _payload()


@router.post("/drift/refresh")
def refresh_drift():
    try:
        return run()
    except (FileNotFoundError, ValueError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/report")
def get_report():
    _payload()
    if not config.REPORT_HTML.exists():
        raise HTTPException(status_code=404, detail="Rapport Evidently non disponible.")
    return FileResponse(config.REPORT_HTML, media_type="text/html")

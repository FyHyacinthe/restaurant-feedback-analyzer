"""Serveur de test local : uvicorn monitoring.dev_server:app --port 8000"""
from fastapi import FastAPI

from .service import router

app = FastAPI(title="Monitoring (test local)")
app.include_router(router, prefix="/api/monitoring")

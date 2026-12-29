"""Formats d'entrée et de sortie de l'API."""
from typing import Dict, List, Literal, Optional

from pydantic import BaseModel, Field


class AvisIn(BaseModel):
    texte: str = Field(..., min_length=1, max_length=2000, examples=["Le service était excellent et les plats délicieux !"])


class LotIn(BaseModel):
    textes: List[str] = Field(..., min_length=1, max_length=100)


class ExplicationIn(AvisIn):
    n: int = Field(5, ge=1, le=15, description="Nombre de termes de chaque côté")
    classe: Optional[Literal["positif", "négatif", "neutre"]] = Field(None, description="Classe à expliquer ; par défaut la classe prédite")


class PredictionOut(BaseModel):
    sentiment: str
    probabilites: Dict[str, float]
    aspects: List[str]
    confiance: float
    texte_propre: str


class Terme(BaseModel):
    terme: str
    contribution: float


class ExplicationOut(BaseModel):
    sentiment: str
    classe_expliquee: str
    probabilites: Dict[str, float]
    pour: List[Terme]
    contre: List[Terme]
    mots_ignores: List[str]


class LigneLot(BaseModel):
    indice: int
    texte: str
    resultat: Optional[PredictionOut] = None
    erreur: Optional[str] = None

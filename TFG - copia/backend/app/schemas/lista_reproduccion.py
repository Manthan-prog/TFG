from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.schemas.cancion import CancionOut


class ListaCreate(BaseModel):
    nombre: str


class ListaUpdate(BaseModel):
    nombre: Optional[str] = None


class ListaAddCancion(BaseModel):
    cancion_id: int


class ListaOut(BaseModel):
    id: int
    usuario_id: int
    nombre: str
    fecha_creacion: datetime
    canciones: list[CancionOut] = []

    model_config = {"from_attributes": True}

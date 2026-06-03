from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class CancionCreate(BaseModel):
    titulo: str
    artista: str
    album: Optional[str] = None
    genero: Optional[str] = None
    duracion_seg: int


class CancionUpdate(BaseModel):
    titulo: Optional[str] = None
    artista: Optional[str] = None
    album: Optional[str] = None
    genero: Optional[str] = None
    duracion_seg: Optional[int] = None


class CancionOut(BaseModel):
    id: int
    titulo: str
    artista: str
    album: Optional[str] = None
    genero: Optional[str] = None
    duracion_seg: int
    fecha_alta: datetime

    model_config = {"from_attributes": True}

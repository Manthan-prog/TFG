from datetime import datetime
from pydantic import BaseModel

from app.schemas.cancion import CancionOut


class FavoritoOut(BaseModel):
    id: int
    usuario_id: int
    cancion_id: int
    fecha: datetime
    cancion: CancionOut

    model_config = {"from_attributes": True}

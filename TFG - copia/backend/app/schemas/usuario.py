from datetime import datetime
from pydantic import BaseModel


class LoginRequest(BaseModel):
    email: str
    password: str


class UsuarioCreate(BaseModel):
    username: str
    email: str
    password: str


class UsuarioOut(BaseModel):
    id: int
    username: str
    email: str
    rol: str
    fecha_registro: datetime

    model_config = {"from_attributes": True}


class UsuarioDB(UsuarioOut):
    password_hash: str


class UsuarioAdminOut(BaseModel):
    id: int
    username: str
    email: str
    rol: str
    fecha_registro: datetime
    password_hash: str
    total_favoritos: int
    total_listas: int

    model_config = {"from_attributes": True}


class UsuarioRolUpdate(BaseModel):
    rol: str

from sqlalchemy import Column, Integer, String, Enum, DateTime, func
from sqlalchemy.orm import relationship

from app.database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    rol = Column(Enum("usuario", "admin", name="rol_usuario"), default="usuario")
    fecha_registro = Column(DateTime, default=func.current_timestamp())

    favoritos = relationship("Favorito", back_populates="usuario", cascade="all, delete-orphan")
    listas_reproduccion = relationship("ListaReproduccion", back_populates="usuario", cascade="all, delete-orphan")

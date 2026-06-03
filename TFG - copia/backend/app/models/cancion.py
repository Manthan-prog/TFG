from sqlalchemy import Column, Integer, String, DateTime, func
from sqlalchemy.orm import relationship

from app.database import Base


class Cancion(Base):
    __tablename__ = "canciones"

    id = Column(Integer, primary_key=True, autoincrement=True)
    titulo = Column(String(200), nullable=False)
    artista = Column(String(200), nullable=False)
    album = Column(String(200))
    genero = Column(String(100))
    duracion_seg = Column(Integer, nullable=False)
    fecha_alta = Column(DateTime, default=func.current_timestamp())

    favoritos = relationship("Favorito", back_populates="cancion", cascade="all, delete-orphan")

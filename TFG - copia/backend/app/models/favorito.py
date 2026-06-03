from sqlalchemy import Column, Integer, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship

from app.database import Base


class Favorito(Base):
    __tablename__ = "favoritos"

    id = Column(Integer, primary_key=True, autoincrement=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    cancion_id = Column(Integer, ForeignKey("canciones.id", ondelete="CASCADE"), nullable=False)
    fecha = Column(DateTime, default=func.current_timestamp())

    usuario = relationship("Usuario", back_populates="favoritos")
    cancion = relationship("Cancion", back_populates="favoritos")

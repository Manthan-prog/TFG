from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Table, func
from sqlalchemy.orm import relationship

from app.database import Base


lista_cancion = Table(
    "lista_cancion",
    Base.metadata,
    Column("lista_id", Integer, ForeignKey("listas_reproduccion.id", ondelete="CASCADE"), primary_key=True),
    Column("cancion_id", Integer, ForeignKey("canciones.id", ondelete="CASCADE"), primary_key=True),
)


class ListaReproduccion(Base):
    __tablename__ = "listas_reproduccion"

    id = Column(Integer, primary_key=True, autoincrement=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False)
    nombre = Column(String(100), nullable=False)
    fecha_creacion = Column(DateTime, default=func.current_timestamp())

    usuario = relationship("Usuario", back_populates="listas_reproduccion")
    canciones = relationship("Cancion", secondary=lista_cancion, lazy="selectin")

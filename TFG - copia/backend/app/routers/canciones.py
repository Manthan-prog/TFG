from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin
from app.models.cancion import Cancion
from app.schemas.cancion import CancionCreate, CancionOut, CancionUpdate

router = APIRouter(prefix="/canciones", tags=["Canciones"])


@router.get("", response_model=list[CancionOut])
def listar_canciones(
    titulo: Optional[str] = None,
    artista: Optional[str] = None,
    genero: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Cancion)

    filtros = []
    if titulo:
        filtros.append(Cancion.titulo.like(f"%{titulo}%"))
    if artista:
        filtros.append(Cancion.artista.like(f"%{artista}%"))
    if genero:
        filtros.append(Cancion.genero.like(f"%{genero}%"))

    if filtros:
        query = query.filter(or_(*filtros))

    return query.all()


@router.get("/{cancion_id}", response_model=CancionOut)
def obtener_cancion(cancion_id: int, db: Session = Depends(get_db)):
    cancion = db.query(Cancion).filter(Cancion.id == cancion_id).first()
    if not cancion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Canción no encontrada",
        )
    return cancion


@router.post("", response_model=CancionOut, status_code=status.HTTP_201_CREATED)
def crear_cancion(
    data: CancionCreate,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    cancion = Cancion(**data.model_dump())
    db.add(cancion)
    db.commit()
    db.refresh(cancion)
    return cancion


@router.put("/{cancion_id}", response_model=CancionOut)
def actualizar_cancion(
    cancion_id: int,
    data: CancionUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    cancion = db.query(Cancion).filter(Cancion.id == cancion_id).first()
    if not cancion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Canción no encontrada",
        )

    for campo, valor in data.model_dump(exclude_unset=True).items():
        setattr(cancion, campo, valor)

    db.commit()
    db.refresh(cancion)
    return cancion


@router.delete("/{cancion_id}")
def eliminar_cancion(
    cancion_id: int,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    cancion = db.query(Cancion).filter(Cancion.id == cancion_id).first()
    if not cancion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Canción no encontrada",
        )
    db.delete(cancion)
    db.commit()
    return {"mensaje": "Canción eliminada"}

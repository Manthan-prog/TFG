from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.cancion import Cancion
from app.models.favorito import Favorito
from app.models.usuario import Usuario
from app.schemas.favorito import FavoritoOut

router = APIRouter(prefix="/favoritos", tags=["Favoritos"])


@router.get("", response_model=list[FavoritoOut])
def listar_favoritos(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Listar favoritos del usuario autenticado ordenados por fecha DESC."""
    favoritos = (
        db.query(Favorito)
        .filter(Favorito.usuario_id == usuario.id)
        .order_by(Favorito.fecha.desc())
        .all()
    )
    return favoritos


@router.post("/{cancion_id}", response_model=FavoritoOut, status_code=status.HTTP_201_CREATED)
def marcar_favorito(
    cancion_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Marcar una canción como favorita."""
    # Validar que la canción existe
    cancion = db.query(Cancion).filter(Cancion.id == cancion_id).first()
    if not cancion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Canción no encontrada",
        )

    # Validar que no sea favorito ya
    existe_favorito = (
        db.query(Favorito)
        .filter(Favorito.usuario_id == usuario.id, Favorito.cancion_id == cancion_id)
        .first()
    )
    if existe_favorito:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La canción ya está en favoritos",
        )

    # Crear favorito
    favorito = Favorito(usuario_id=usuario.id, cancion_id=cancion_id)
    db.add(favorito)
    db.commit()
    db.refresh(favorito)

    return favorito


@router.delete("/{cancion_id}")
def quitar_favorito(
    cancion_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Quitar una canción de favoritos."""
    favorito = (
        db.query(Favorito)
        .filter(Favorito.usuario_id == usuario.id, Favorito.cancion_id == cancion_id)
        .first()
    )

    if not favorito:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorito no encontrado",
        )

    db.delete(favorito)
    db.commit()

    return {"mensaje": "Eliminado de favoritos"}


@router.get("/check/{cancion_id}")
def verificar_favorito(
    cancion_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Verificar si una canción es favorita del usuario."""
    favorito = (
        db.query(Favorito)
        .filter(Favorito.usuario_id == usuario.id, Favorito.cancion_id == cancion_id)
        .first()
    )

    return {"es_favorito": favorito is not None}

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.cancion import Cancion
from app.models.lista_reproduccion import ListaReproduccion
from app.models.usuario import Usuario
from app.schemas.lista_reproduccion import ListaAddCancion, ListaCreate, ListaOut, ListaUpdate

router = APIRouter(prefix="/listas", tags=["Listas de Reproducción"])


@router.get("", response_model=list[ListaOut])
def listar_listas(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Listar listas de reproducción del usuario autenticado."""
    listas = (
        db.query(ListaReproduccion)
        .filter(ListaReproduccion.usuario_id == usuario.id)
        .all()
    )
    return listas


@router.post("", response_model=ListaOut, status_code=status.HTTP_201_CREATED)
def crear_lista(
    data: ListaCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Crear una nueva lista de reproducción."""
    lista = ListaReproduccion(
        usuario_id=usuario.id,
        nombre=data.nombre,
    )
    db.add(lista)
    db.commit()
    db.refresh(lista)

    return lista


@router.get("/{lista_id}", response_model=ListaOut)
def obtener_lista(
    lista_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Ver detalle de una lista de reproducción con sus canciones."""
    lista = db.query(ListaReproduccion).filter(ListaReproduccion.id == lista_id).first()

    if not lista:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lista no encontrada",
        )

    # Validar que la lista pertenezca al usuario
    if lista.usuario_id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para acceder a esta lista",
        )

    return lista


@router.put("/{lista_id}", response_model=ListaOut)
def actualizar_lista(
    lista_id: int,
    data: ListaUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Renombrar una lista de reproducción."""
    lista = db.query(ListaReproduccion).filter(ListaReproduccion.id == lista_id).first()

    if not lista:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lista no encontrada",
        )

    # Validar que la lista pertenezca al usuario
    if lista.usuario_id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para modificar esta lista",
        )

    # Actualizar campos proporcionados
    for campo, valor in data.model_dump(exclude_unset=True).items():
        setattr(lista, campo, valor)

    db.commit()
    db.refresh(lista)

    return lista


@router.delete("/{lista_id}")
def eliminar_lista(
    lista_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Eliminar una lista de reproducción."""
    lista = db.query(ListaReproduccion).filter(ListaReproduccion.id == lista_id).first()

    if not lista:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lista no encontrada",
        )

    # Validar que la lista pertenezca al usuario
    if lista.usuario_id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para eliminar esta lista",
        )

    db.delete(lista)
    db.commit()

    return {"mensaje": "Lista eliminada"}


@router.post("/{lista_id}/canciones", response_model=ListaOut)
def agregar_cancion_a_lista(
    lista_id: int,
    data: ListaAddCancion,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Añadir una canción a una lista de reproducción."""
    lista = db.query(ListaReproduccion).filter(ListaReproduccion.id == lista_id).first()

    if not lista:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lista no encontrada",
        )

    # Validar que la lista pertenezca al usuario
    if lista.usuario_id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para modificar esta lista",
        )

    # Validar que la canción existe
    cancion = db.query(Cancion).filter(Cancion.id == data.cancion_id).first()
    if not cancion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Canción no encontrada",
        )

    # Validar que la canción no esté ya en la lista
    if cancion in lista.canciones:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La canción ya está en la lista",
        )

    # Añadir canción a la lista
    lista.canciones.append(cancion)
    db.commit()
    db.refresh(lista)

    return lista


@router.delete("/{lista_id}/canciones/{cancion_id}", response_model=ListaOut)
def quitar_cancion_de_lista(
    lista_id: int,
    cancion_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    """Quitar una canción de una lista de reproducción."""
    lista = db.query(ListaReproduccion).filter(ListaReproduccion.id == lista_id).first()

    if not lista:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lista no encontrada",
        )

    # Validar que la lista pertenezca al usuario
    if lista.usuario_id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para modificar esta lista",
        )

    # Buscar la canción en la lista
    cancion = None
    for c in lista.canciones:
        if c.id == cancion_id:
            cancion = c
            break

    if not cancion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="La canción no está en la lista",
        )

    # Quitar canción de la lista
    lista.canciones.remove(cancion)
    db.commit()
    db.refresh(lista)

    return lista

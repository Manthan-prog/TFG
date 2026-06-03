from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin
from app.models.usuario import Usuario
from app.schemas.usuario import UsuarioAdminOut, UsuarioRolUpdate

router = APIRouter(prefix="/admin", tags=["Administración"])


@router.get("/usuarios", response_model=list[UsuarioAdminOut])
def listar_usuarios_admin(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    """Listar todos los usuarios con datos sensibles (solo admin)."""
    usuarios = db.query(Usuario).all()
    
    resultado = []
    for usuario in usuarios:
        # Calcular estadísticas
        total_favoritos = len(usuario.favoritos)
        total_listas = len(usuario.listas_reproduccion)
        
        usuario_data = UsuarioAdminOut(
            id=usuario.id,
            username=usuario.username,
            email=usuario.email,
            rol=usuario.rol,
            fecha_registro=usuario.fecha_registro,
            password_hash=usuario.password_hash,
            total_favoritos=total_favoritos,
            total_listas=total_listas,
        )
        resultado.append(usuario_data)
    
    return resultado


@router.put("/usuarios/{usuario_id}/rol")
def cambiar_rol_usuario(
    usuario_id: int,
    data: UsuarioRolUpdate,
    db: Session = Depends(get_db),
    admin_actual: Usuario = Depends(require_admin),
):
    """Cambiar el rol de un usuario (solo admin)."""
    # Validar que el rol proporcionado sea válido
    if data.rol not in ["usuario", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rol inválido. Debe ser 'usuario' o 'admin'",
        )
    
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )
    
    # Evitar que un admin se quite sus propios permisos
    if usuario.id == admin_actual.id and data.rol != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes quitarte permisos de administrador a ti mismo",
        )
    
    usuario.rol = data.rol
    db.commit()
    db.refresh(usuario)
    
    return {
        "mensaje": f"Rol actualizado a '{data.rol}'",
        "usuario_id": usuario.id,
        "nuevo_rol": usuario.rol,
    }


@router.delete("/usuarios/{usuario_id}")
def eliminar_usuario_admin(
    usuario_id: int,
    db: Session = Depends(get_db),
    admin_actual: Usuario = Depends(require_admin),
):
    """Eliminar una cuenta de usuario (solo admin)."""
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )
    
    # Evitar que un admin se elimine a sí mismo
    if usuario.id == admin_actual.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propia cuenta",
        )
    
    db.delete(usuario)
    db.commit()
    
    return {"mensaje": "Usuario eliminado correctamente"}

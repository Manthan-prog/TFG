from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.auth import create_access_token, hash_password, verify_password
from app.database import get_db
from app.dependencies import get_current_user
from app.models.usuario import Usuario
from app.schemas.usuario import LoginRequest, UsuarioCreate, UsuarioOut

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/registro", response_model=UsuarioOut)
def registro(
    data: UsuarioCreate,
    response: Response,
    db: Session = Depends(get_db),
):
    existe = (
        db.query(Usuario)
        .filter((Usuario.email == data.email) | (Usuario.username == data.username))
        .first()
    )
    if existe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email o nombre de usuario ya está registrado",
        )

    usuario = Usuario(
        username=data.username,
        email=data.email,
        password_hash=hash_password(data.password),
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)

    token = create_access_token(usuario.id)
    response.set_cookie(
        key="spotymar_session",
        value=token,
        httponly=True,
        max_age=604800,
        samesite="lax",
    )

    return usuario


@router.post("/login", response_model=UsuarioOut)
def login(
    data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    usuario = db.query(Usuario).filter(Usuario.email == data.email).first()
    if not usuario or not verify_password(data.password, usuario.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas",
        )

    token = create_access_token(usuario.id)
    response.set_cookie(
        key="spotymar_session",
        value=token,
        httponly=True,
        max_age=604800,
        samesite="lax",
    )

    return usuario


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key="spotymar_session")
    return {"mensaje": "Sesión cerrada"}


@router.get("/me", response_model=UsuarioOut)
def me(usuario: Usuario = Depends(get_current_user)):
    return usuario

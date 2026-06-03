from fastapi import FastAPI

from app.routers import admin, auth, canciones, favoritos, listas, usuarios

app = FastAPI(title="Spotymar API", version="1.0.0")

app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(canciones.router)
app.include_router(favoritos.router)
app.include_router(listas.router)
app.include_router(admin.router)


@app.get("/health")
def health():
    return {"status": "ok"}

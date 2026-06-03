# Plan de Implementación del Backend - Spotymar

## Fase 0: Inicialización del Proyecto

**Objetivo:** Preparar el entorno de desarrollo y la estructura base.

| Tarea | Descripción |
|-------|-------------|
| 0.1 | Crear entorno virtual con `venv` |
| 0.2 | Instalar dependencias: `fastapi`, `uvicorn`, `sqlalchemy`, `pymysql`, `pydantic`, `python-dotenv`, `passlib[bcrypt]`, `python-multipart` |
| 0.3 | Crear estructura de directorios del backend |
| 0.4 | Configurar variables de entorno (`.env`) para conexión a MySQL |
| 0.5 | Crear `requirements.txt` |

### Estructura de directorios

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # Punto de entrada FastAPI
│   ├── config.py            # Configuración desde .env
│   ├── database.py          # Conexión SQLAlchemy + sesión
│   ├── models/
│   │   ├── __init__.py
│   │   ├── usuario.py
│   │   ├── cancion.py
│   │   ├── favorito.py
│   │   └── lista_reproduccion.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── usuario.py
│   │   ├── cancion.py
│   │   ├── favorito.py
│   │   └── lista_reproduccion.py
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── usuarios.py
│   │   ├── canciones.py
│   │   ├── favoritos.py
│   │   └── listas.py
│   └── dependencies.py      # Dependencias compartidas (get_db, get_current_user)
├── database/
│   └── init.sql             # Script de creación de BD + tablas
├── .env
├── requirements.txt
└── FASES_IMPLEMENTACION.md
```

---

## Fase 1: Base de Datos y Modelos

**Objetivo:** Diseñar el esquema MySQL, crear el script SQL, implementar modelos SQLAlchemy y esquemas Pydantic.

### 1.1 Script SQL (`database/init.sql`)

| Elemento | Detalle |
|----------|---------|
| CREATE DATABASE | `spotymar` con charset `utf8mb4` |
| Tabla `usuarios` | id (INT AUTO_INCREMENT PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), rol (ENUM 'usuario','admin'), fecha_registro (DATETIME DEFAULT NOW) |
| Tabla `canciones` | id (INT AUTO_INCREMENT PK), titulo (VARCHAR), artista (VARCHAR), album (VARCHAR), genero (VARCHAR), duracion_seg (INT), fecha_alta (DATETIME DEFAULT NOW) |
| Tabla `favoritos` | id (INT AUTO_INCREMENT PK), usuario_id (INT FK), cancion_id (INT FK), fecha (DATETIME DEFAULT NOW), UNIQUE(usuario_id, cancion_id) |
| Tabla `listas_reproduccion` | id (INT AUTO_INCREMENT PK), usuario_id (INT FK), nombre (VARCHAR), fecha_creacion (DATETIME DEFAULT NOW) |
| Tabla `lista_cancion` | lista_id (INT FK), cancion_id (INT FK), PRIMARY KEY(lista_id, cancion_id) |

### 1.2 Modelos SQLAlchemy (`app/models/`)

Mapeo ORM de cada tabla del punto 1.1 con sus relaciones:

- `Usuario` → relationship a `Favorito` y `ListaReproduccion`
- `Cancion` → relationship a `Favorito`
- `Favorito` → FK a Usuario y Cancion, relationship a ambos
- `ListaReproduccion` → FK a Usuario, relationship many-to-many con Cancion via `lista_cancion`
- `lista_cancion` → tabla asociativa (usando `Table` de SQLAlchemy)

### 1.3 Esquemas Pydantic (`app/schemas/`)

| Esquema | Uso |
|---------|-----|
| `UsuarioCreate` | Validación de registro (username, email, password) |
| `UsuarioOut` | Respuesta pública (sin password_hash) |
| `UsuarioDB` | Modelo interno con password_hash |
| `CancionCreate` | Crear/editar canción |
| `CancionOut` | Respuesta de canción |
| `FavoritoOut` | Respuesta de favorito con datos de canción |
| `ListaCreate` | Crear lista con nombre |
| `ListaOut` | Lista con canciones incluidas |
| `ListaAddCancion` | Añadir canción a lista (cancion_id) |

### 1.4 Configuración (`app/config.py` + `app/database.py`)

- Leer variables de entorno: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SECRET_KEY`
- Configurar motor SQLAlchemy con `pymysql`
- Crear sesión local (`SessionLocal`)
- Dependencia `get_db` para los routers

---

## Fase 2: Autenticación y Módulo de Usuarios

**Objetivo:** Implementar registro, login/logout con sesión basada en cookies, y CRUD básico de perfil.

### 2.1 Dependencias (`app/dependencies.py`)

| Función | Propósito |
|---------|-----------|
| `get_db()` | Obtener sesión de BD por request |
| `get_current_user()` | Extraer usuario desde sesión cookie |

### 2.2 Router de Autenticación (`app/routers/auth.py`)

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/auth/registro` | POST | Crear nuevo usuario básico. Devuelve datos del usuario creado. |
| `/auth/login` | POST | Verificar credenciales y crear sesión. Body: username/email + password. |
| `/auth/logout` | POST | Cerrar sesión (eliminar cookie). |
| `/auth/me` | GET | Obtener datos del usuario autenticado. |

**Nota sobre autenticación:** Usaremos sesiones con cookies firmadas mediante `itsdangerous` o `jose` (JWT en cookie httpOnly). Alternativa ligera: token JWT almacenado en cookie `httpOnly` + `secure`.

### 2.3 Router de Usuarios (`app/routers/usuarios.py`)

| Endpoint | Método | Descripción | Rol |
|----------|--------|-------------|-----|
| `/usuarios` | GET | Listar todos los usuarios | Admin |
| `/usuarios/{id}` | GET | Ver detalle de usuario | Admin/propio |
| `/usuarios/{id}` | DELETE | Eliminar usuario | Admin |

---

## Fase 3: Módulo de Canciones

**Objetivo:** CRUD completo del catálogo de canciones + búsqueda.

### 3.1 Router de Canciones (`app/routers/canciones.py`)

| Endpoint | Método | Descripción | Rol |
|----------|--------|-------------|-----|
| `/canciones` | GET | Listar canciones (paginado, filtros por título/artista/género) | Todos |
| `/canciones/{id}` | GET | Detalle de una canción | Todos |
| `/canciones` | POST | Añadir nueva canción | Admin |
| `/canciones/{id}` | PUT | Editar canción | Admin |
| `/canciones/{id}` | DELETE | Eliminar canción | Admin |

Parámetros de búsqueda (query params): `?titulo=...&artista=...&genero=...`

---

## Fase 4: Módulo de Favoritos ✅

**Objetivo:** Gestión de canciones favoritas por usuario.

**Estado:** IMPLEMENTADO

### 4.1 Router de Favoritos (`app/routers/favoritos.py`)

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/favoritos` | GET | Listar favoritos del usuario autenticado |
| `/favoritos/{cancion_id}` | POST | Marcar canción como favorita |
| `/favoritos/{cancion_id}` | DELETE | Quitar canción de favoritos |
| `/favoritos/check/{cancion_id}` | GET | Verificar si una canción es favorita |

---

## Fase 5: Módulo de Listas de Reproducción ✅

**Objetivo:** CRUD de listas de reproducción + gestión de canciones dentro de listas.

**Estado:** IMPLEMENTADO

### 5.1 Router de Listas (`app/routers/listas.py`)

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/listas` | GET | Listar listas del usuario autenticado |
| `/listas` | POST | Crear nueva lista (body: {nombre}) |
| `/listas/{id}` | GET | Ver detalle de lista con canciones |
| `/listas/{id}` | PUT | Renombrar lista |
| `/listas/{id}` | DELETE | Eliminar lista |
| `/listas/{id}/canciones` | POST | Añadir canción a la lista (body: {cancion_id}) |
| `/listas/{id}/canciones/{cancion_id}` | DELETE | Quitar canción de la lista |

---

## Fase 6: Panel de Administración (Endpoints) ✅

**Objetivo:** Endpoints adicionales para administración.

**Estado:** IMPLEMENTADO

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/admin/usuarios` | GET | Listar todos los usuarios con datos sensibles |
| `/admin/usuarios/{id}/rol` | PUT | Cambiar rol de usuario |
| `/admin/usuarios/{id}` | DELETE | Desactivar/eliminar cuenta |

---

## Fase 7: Pruebas y Validación

**Objetivo:** Verificar el correcto funcionamiento de la API.

- Probar todos los endpoints con Swagger UI (`/docs`)
- Probar autenticación (registro → login → acceso a rutas protegidas)
- Probar CRUD de canciones, favoritos y listas
- Probar búsqueda y filtros
- Probar roles (usuario normal no puede crear canciones)

---

## Fase 8: Despliegue (Preparación)

**Objetivo:** Preparar configuración para producción.

- Archivo `nginx.conf` con reverse proxy hacia FastAPI
- Servicio systemd para ejecutar Uvicorn
- Script de inicialización de base de datos
- Instrucciones de despliegue en VPS/VM

---

## Resumen de Tecnologías

| Componente | Tecnología |
|------------|------------|
| Framework API | FastAPI (Python 3.13) |
| ORM | SQLAlchemy 2.x |
| Validación | Pydantic v2 |
| Base de datos | MySQL 8.x |
| Autenticación | Sesión con JWT en cookie httpOnly |
| Servidor ASGI | Uvicorn |
| Proxy reverso | Nginx |

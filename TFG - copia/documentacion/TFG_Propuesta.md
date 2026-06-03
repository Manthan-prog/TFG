# TFG: Spotymar - Servicio Web de Gestión de Canciones Favoritas

## Resumen

**Spotymar** es un servicio web que permite a los usuarios registrar cuentas, explorar un catálogo de canciones y marcar aquellas que prefieran como favoritas. El objetivo del proyecto es diseñar e implementar una aplicación web completa, desde la capa de presentación hasta el despliegue en producción, aplicando buenas prácticas de desarrollo.

---

## 1. Idea del Proyecto

Spotymar nace de la necesidad de tener una plataforma sencilla donde los usuarios puedan:

- Registrarse e iniciar sesión de forma segura.
- Explorar y buscar canciones por título, artista o género.
- Marcar y desmarcar canciones como favoritas.
- Crear listas de reproducción personalizadas.
- Consultar detalles de cada canción (artista, álbum, género, duración, etc.).
- Contar con un panel de administración para gestionar canciones y usuarios.

El sistema estará compuesto por un **frontend** web, una **API REST** como backend, y una base de datos relacional para la persistencia de datos.

---

## 2. Modelo de Dominio

El modelo de dominio identifica las entidades principales del sistema y sus relaciones:

### 2.1 Entidades

| Entidad | Descripción |
|---|---|
| **Usuario** | Persona registrada en la plataforma. Puede ser usuario normal o administrador. |
| **Canción** | Pieza musical con título, artista, álbum, género y duración. |
| **Favorito** | Relación entre un usuario y una canción que ha marcado como favorita. |
| **Lista de Reproducción** | Colección de canciones creada por un usuario con un nombre personalizado. |

### 2.2 Relaciones

```
Usuario (1) ──< Favorito (>── 1) Canción
Usuario (1) ──< Lista de Reproducción (>── * ) Canción
```

- Un **usuario** puede marcar muchas canciones como favoritas.
- Una **canción** puede ser favorita de muchos usuarios.
- Un **usuario** puede crear varias **listas de reproducción**.
- Una **lista de reproducción** contiene varias canciones, y una canción puede estar en múltiples listas.

### 2.3 Atributos principales

**Usuario**
- id, nombre de usuario, email, contraseña (hash), rol (usuario/admin), fecha de registro

**Canción**
- id, título, artista, álbum, género, duración (segundos), fecha de alta

**Favorito**
- id, id_usuario, id_canción, fecha

**Lista de Reproducción**
- id, id_usuario, nombre, fecha de creación

**Lista_Canción** (tabla intermedia)
- id_lista, id_canción

---

## 3. Tecnologías

### 3.1 Frontend

| Tecnología | Uso |
|---|---|
| **HTML5** | Estructura de las páginas web |
| **CSS3** | Estilos y diseño visual |
| **JavaScript** | Lógica del cliente, peticiones a la API, interactividad |

No se utilizará ningún framework frontend; se opta por tecnologías nativas para mantener el proyecto ligero y con un enfoque educativo.

### 3.2 Backend

| Tecnología | Uso |
|---|---|
| **FastAPI (Python)** | Framework para construir la API REST, rápido y con documentación automática (Swagger) |
| **Pydantic** | Validación de datos y serialización |
| **SQLAlchemy** | ORM para interactuar con la base de datos |

### 3.3 Base de Datos

| Tecnología | Uso |
|---|---|
| **MySQL** | Base de datos relacional para almacenar usuarios, canciones, favoritos y listas de reproducción |

### 3.4 Servidor y Despliegue

| Tecnología | Uso |
|---|---|
| **Nginx** | Servidor web inverso (reverse proxy) que atenderá las peticiones HTTP y las dirigirá al backend |
| **Gunicorn / Uvicorn** | Servidor ASGI para ejecutar la aplicación FastAPI en producción |
| **VM / VPS** | Entorno de despliegue en máquina virtual o servidor dedicado |

### 3.5 Arquitectura de Despliegue

```
Cliente (navegador)
        │
        ▼
    ┌─────────┐
    │  Nginx  │  ← Reverse proxy + contenido estático (frontend)
    └────┬────┘
         │
         ▼
    ┌──────────┐
    │ FastAPI  │  ← API REST (backend)
    │ (Uvicorn)│
    └────┬─────┘
         │
         ▼
    ┌──────────┐
    │  MySQL   │  ← Persistencia de datos
    └──────────┘
```

---

## 4. Funcionalidades Detalladas

### 4.1 Módulo de Usuarios

| Funcionalidad | Descripción |
|---|---|
| Registro | Creación de cuenta con nombre de usuario, email y contraseña |
| Inicio de sesión | Autenticación mediante sesión basada en cookies |
| Cierre de sesión | Invalidación de la sesión activa |
| Perfil | Visualización de datos del usuario |

### 4.2 Módulo de Canciones

| Funcionalidad | Descripción |
|---|---|
| Listado | Visualización de todas las canciones disponibles |
| Búsqueda | Filtro por título, artista o género |
| Detalle | Vista con toda la información de una canción |

### 4.3 Módulo de Favoritos

| Funcionalidad | Descripción |
|---|---|
| Marcar favorito | Añadir una canción a la lista de favoritos del usuario |
| Quitar favorito | Eliminar una canción de la lista de favoritos |
| Ver favoritos | Listado de canciones favoritas del usuario |

### 4.4 Módulo de Listas de Reproducción

| Funcionalidad | Descripción |
|---|---|
| Crear lista | Crear una nueva lista de reproducción con nombre personalizado |
| Añadir canción | Agregar canciones a una lista existente |
| Eliminar canción | Quitar canciones de una lista |
| Eliminar lista | Borrar una lista de reproducción completa |
| Ver listas | Listado de todas las listas del usuario |

### 4.5 Panel de Administración

| Funcionalidad | Descripción |
|---|---|
| Gestión de canciones | Añadir, editar y eliminar canciones del catálogo |
| Gestión de usuarios | Listar usuarios, cambiar roles o desactivar cuentas |

---

## 5. Estructura Prevista del Proyecto

```
spotymar/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       └── app.js
├── backend/
│   ├── main.py
│   ├── models/
│   ├── schemas/
│   ├── routers/
│   └── database.py
├── database/
│   └── init.sql
├── nginx/
│   └── nginx.conf
└── documentacion/
    └── TFG_Propuesta.md
```

---

## 6. Estado Actual

Este documento constituye la **propuesta inicial** del Trabajo de Fin de Grado. A continuación, se desarrollarán las siguientes fases:

1. **Diseño detallado** de la base de datos (diagrama ER).
2. **Implementación del backend** con FastAPI y conexión a MySQL.
3. **Desarrollo del frontend** con HTML, CSS y JavaScript.
4. **Integración y pruebas** de los módulos.
5. **Despliegue en producción** con Nginx en una VM/VPS.

# Funcionalidades por Rol - Spotymar API

Documento de referencia que describe todas las funcionalidades disponibles en la API organizadas por roles de usuario.

---

## 👥 Roles del Sistema

| Rol | Descripción | Acceso |
|-----|-------------|--------|
| **Invitado** | Usuario no autenticado | Solo lectura pública |
| **Usuario** | Usuario registrado y autenticado | Gestión personal + lectura pública |
| **Administrador** | Usuario con permisos elevados | Control total del sistema |

---

## 📋 RESUMEN POR ROL

### Invitado (No autenticado)
- ✅ Registrarse como nuevo usuario
- ✅ Iniciar sesión
- ✅ Ver catálogo de canciones (listar y filtrar)
- ✅ Ver detalle de canciones
- ✅ Health check

### Usuario Autenticado (rol: "usuario")
**Incluye todo lo del Invitado, más:**
- ✅ Cerrar sesión
- ✅ Ver perfil propio
- ✅ Marcar canciones como favoritas
- ✅ Gestionar favoritos (ver, añadir, quitar)
- ✅ Crear listas de reproducción
- ✅ Gestionar sus listas (CRUD completo)
- ✅ Añadir/quitar canciones de sus listas

### Administrador (rol: "admin")
**Incluye todo lo del Usuario, más:**
- ✅ Listar todos los usuarios (con datos sensibles)
- ✅ Ver cualquier perfil de usuario
- ✅ Cambiar roles de usuarios
- ✅ Eliminar cuentas de usuarios
- ✅ Gestión completa del catálogo de canciones (CRUD)
- ✅ Acceso a todas las estadísticas del sistema

---

## 🔓 FUNCIONALIDADES PÚBLICAS (Sin autenticación)

### Autenticación

| Endpoint | Método | Descripción | Requiere Auth |
|----------|--------|-------------|---------------|
| `/auth/registro` | POST | Crear nueva cuenta de usuario | ❌ No |
| `/auth/login` | POST | Iniciar sesión con credenciales | ❌ No |

**Ejemplo de uso:**
```bash
# Registro
curl -X POST "http://localhost:8000/auth/registro" \
  -H "Content-Type: application/json" \
  -d '{"username":"john", "email":"john@example.com", "password":"secret123"}'

# Login
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com", "password":"secret123"}' \
  -c cookies.txt
```

### Catálogo de Canciones

| Endpoint | Método | Descripción | Parámetros | Requiere Auth |
|----------|--------|-------------|------------|---------------|
| `/canciones` | GET | Listar todas las canciones | `?titulo=`, `?artista=`, `?genero=` | ❌ No |
| `/canciones/{id}` | GET | Ver detalle de una canción | `id`: ID de la canción | ❌ No |

**Ejemplo de uso:**
```bash
# Listar todas las canciones
curl "http://localhost:8000/canciones"

# Buscar por título
curl "http://localhost:8000/canciones?titulo=love"

# Filtrar por género
curl "http://localhost:8000/canciones?genero=rock"

# Ver detalle
curl "http://localhost:8000/canciones/1"
```

### Health Check

| Endpoint | Método | Descripción | Requiere Auth |
|----------|--------|-------------|---------------|
| `/health` | GET | Verificar estado de la API | ❌ No |

---

## 👤 FUNCIONALIDADES DE USUARIO (Autenticado)

> **Nota:** Todas estas funcionalidades requieren cookie de sesión `spotymar_session`

### Gestión de Sesión

| Endpoint | Método | Descripción | Requiere Auth |
|----------|--------|-------------|---------------|
| `/auth/logout` | POST | Cerrar sesión actual | ✅ Sí |
| `/auth/me` | GET | Obtener datos del usuario autenticado | ✅ Sí |

**Ejemplo de uso:**
```bash
# Ver mi perfil (requiere cookie de sesión)
curl "http://localhost:8000/auth/me" \
  -b cookies.txt

# Cerrar sesión
curl -X POST "http://localhost:8000/auth/logout" \
  -b cookies.txt
```

### Favoritos

| Endpoint | Método | Descripción | Parámetros | Requiere Auth |
|----------|--------|-------------|------------|---------------|
| `/favoritos` | GET | Listar mis canciones favoritas | - | ✅ Sí |
| `/favoritos/{cancion_id}` | POST | Marcar canción como favorita | `cancion_id`: ID de la canción | ✅ Sí |
| `/favoritos/{cancion_id}` | DELETE | Quitar canción de favoritos | `cancion_id`: ID de la canción | ✅ Sí |
| `/favoritos/check/{cancion_id}` | GET | Verificar si es favorita | `cancion_id`: ID de la canción | ✅ Sí |

**Ejemplo de uso:**
```bash
# Ver mis favoritos
curl "http://localhost:8000/favoritos" \
  -b cookies.txt

# Marcar favorito
curl -X POST "http://localhost:8000/favoritos/5" \
  -b cookies.txt

# Quitar favorito
curl -X DELETE "http://localhost:8000/favoritos/5" \
  -b cookies.txt

# Verificar si es favorito
curl "http://localhost:8000/favoritos/check/5" \
  -b cookies.txt
```

### Listas de Reproducción

| Endpoint | Método | Descripción | Body/Parámetros | Requiere Auth |
|----------|--------|-------------|-----------------|---------------|
| `/listas` | GET | Listar mis listas de reproducción | - | ✅ Sí |
| `/listas` | POST | Crear nueva lista | `{"nombre": "Mi Playlist"}` | ✅ Sí |
| `/listas/{id}` | GET | Ver detalle de una lista (con canciones) | `id`: ID de la lista | ✅ Sí |
| `/listas/{id}` | PUT | Renombrar lista | `{"nombre": "Nuevo nombre"}` | ✅ Sí |
| `/listas/{id}` | DELETE | Eliminar lista | `id`: ID de la lista | ✅ Sí |
| `/listas/{id}/canciones` | POST | Añadir canción a la lista | `{"cancion_id": 5}` | ✅ Sí |
| `/listas/{id}/canciones/{cancion_id}` | DELETE | Quitar canción de la lista | `id`, `cancion_id` | ✅ Sí |

**Ejemplo de uso:**
```bash
# Crear lista
curl -X POST "http://localhost:8000/listas" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nombre": "Rock Latino"}'

# Ver mis listas
curl "http://localhost:8000/listas" \
  -b cookies.txt

# Ver detalle de lista (ID: 1)
curl "http://localhost:8000/listas/1" \
  -b cookies.txt

# Añadir canción a lista
curl -X POST "http://localhost:8000/listas/1/canciones" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"cancion_id": 5}'

# Renombrar lista
curl -X PUT "http://localhost:8000/listas/1" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nombre": "Nuevo nombre"}'

# Eliminar lista
curl -X DELETE "http://localhost:8000/listas/1" \
  -b cookies.txt
```

---

## 👑 FUNCIONALIDADES DE ADMINISTRADOR (rol: "admin")

> **Nota:** Todas estas funcionalidades requieren cookie de sesión y rol "admin"

### Gestión de Usuarios

| Endpoint | Método | Descripción | Requiere Auth | Requiere Admin |
|----------|--------|-------------|---------------|----------------|
| `/usuarios` | GET | Listar todos los usuarios | ✅ Sí | ✅ Sí |
| `/usuarios/{id}` | GET | Ver detalle de cualquier usuario | ✅ Sí | ✅ Sí* |
| `/usuarios/{id}` | DELETE | Eliminar cuenta de usuario | ✅ Sí | ✅ Sí |

> *Los usuarios normales solo pueden ver su propio perfil, los admins pueden ver cualquiera

**Ejemplo de uso:**
```bash
# Listar todos los usuarios
curl "http://localhost:8000/usuarios" \
  -b cookies.txt

# Ver usuario específico
curl "http://localhost:8000/usuarios/5" \
  -b cookies.txt

# Eliminar usuario
curl -X DELETE "http://localhost:8000/usuarios/5" \
  -b cookies.txt
```

### Gestión de Canciones (Catálogo)

| Endpoint | Método | Descripción | Body | Requiere Auth | Requiere Admin |
|----------|--------|-------------|------|---------------|----------------|
| `/canciones` | POST | Añadir nueva canción | `{"titulo":"...", "artista":"..."}` | ✅ Sí | ✅ Sí |
| `/canciones/{id}` | PUT | Editar canción | Campos a actualizar | ✅ Sí | ✅ Sí |
| `/canciones/{id}` | DELETE | Eliminar canción | - | ✅ Sí | ✅ Sí |

**Ejemplo de uso:**
```bash
# Crear canción
curl -X POST "http://localhost:8000/canciones" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "titulo": "Bohemian Rhapsody",
    "artista": "Queen",
    "album": "A Night at the Opera",
    "genero": "Rock",
    "duracion_seg": 354
  }'

# Editar canción
curl -X PUT "http://localhost:8000/canciones/1" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"genero": "Rock Clásico"}'

# Eliminar canción
curl -X DELETE "http://localhost:8000/canciones/1" \
  -b cookies.txt
```

### Panel de Administración

| Endpoint | Método | Descripción | Body | Requiere Auth | Requiere Admin |
|----------|--------|-------------|------|---------------|----------------|
| `/admin/usuarios` | GET | Listar usuarios con datos sensibles | - | ✅ Sí | ✅ Sí |
| `/admin/usuarios/{id}/rol` | PUT | Cambiar rol de usuario | `{"rol": "admin"}` | ✅ Sí | ✅ Sí |
| `/admin/usuarios/{id}` | DELETE | Eliminar cuenta (admin) | - | ✅ Sí | ✅ Sí |

**Datos sensibles incluidos:**
- `password_hash`: Hash de la contraseña
- `total_favoritos`: Cantidad de favoritos del usuario
- `total_listas`: Cantidad de listas del usuario

**Ejemplo de uso:**
```bash
# Listar usuarios con datos sensibles
curl "http://localhost:8000/admin/usuarios" \
  -b cookies.txt

# Promover a admin
curl -X PUT "http://localhost:8000/admin/usuarios/5/rol" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"rol": "admin"}'

# Degradar a usuario normal
curl -X PUT "http://localhost:8000/admin/usuarios/5/rol" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"rol": "usuario"}'

# Eliminar usuario desde admin
curl -X DELETE "http://localhost:8000/admin/usuarios/5" \
  -b cookies.txt
```

---

## 🚫 RESTRICCIONES DE SEGURIDAD

### Un administrador NO puede:

1. **Quitarse permisos de admin a sí mismo**
   - Endpoint: `PUT /admin/usuarios/{id}/rol`
   - Error: `400 Bad Request`
   - Mensaje: "No puedes quitarte permisos de administrador a ti mismo"

2. **Eliminarse a sí mismo**
   - Endpoints: `DELETE /usuarios/{id}` o `DELETE /admin/usuarios/{id}`
   - Error: `400 Bad Request`
   - Mensaje: "No puedes eliminar tu propia cuenta"

### Un usuario normal NO puede:

1. **Ver perfiles de otros usuarios**
   - Error: `403 Forbidden`
   - Mensaje: "No tienes permiso para ver este usuario"

2. **Modificar/eliminar listas de otros usuarios**
   - Error: `403 Forbidden`
   - Mensaje: "No tienes permiso para acceder a esta lista"

3. **Acceder a funciones de admin**
   - Error: `403 Forbidden`
   - Mensaje: "Se requieren permisos de administrador"

---

## 📊 RESUMEN DE ENDPOINTS POR ROL

| Rol | Total Endpoints | GET | POST | PUT | DELETE |
|-----|----------------|-----|------|-----|--------|
| **Invitado** | 4 | 3 | 1 | 0 | 0 |
| **Usuario** | 17 | 7 | 5 | 2 | 3 |
| **Administrador** | 27 | 11 | 6 | 4 | 6 |

**Nota:** Los números son acumulativos. Administrador tiene acceso a todo.

---

## 🔧 CÓDIGOS DE ESTADO HTTP

| Código | Significado | Cuándo ocurre |
|--------|-------------|---------------|
| `200 OK` | Éxito | Operación completada correctamente |
| `201 Created` | Creado | Recurso creado exitosamente |
| `400 Bad Request` | Solicitud incorrecta | Datos inválidos o duplicados |
| `401 Unauthorized` | No autenticado | Falta cookie de sesión o token inválido |
| `403 Forbidden` | Prohibido | Sin permisos para la operación |
| `404 Not Found` | No encontrado | Recurso no existe |

---

## 📖 EJEMPLO COMPLETO DE FLUJO

### Flujo de Usuario Normal

```bash
# 1. Registro (como invitado)
curl -X POST "http://localhost:8000/auth/registro" \
  -H "Content-Type: application/json" \
  -d '{"username":"juan", "email":"juan@mail.com", "password":"123456"}' \
  -c cookies.txt

# 2. Explorar canciones
curl "http://localhost:8000/canciones"

# 3. Marcar favorito
curl -X POST "http://localhost:8000/favoritos/3" \
  -b cookies.txt

# 4. Crear lista
curl -X POST "http://localhost:8000/listas" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nombre": "Mis Favoritas"}'

# 5. Añadir canción a lista
curl -X POST "http://localhost:8000/listas/1/canciones" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"cancion_id": 3}'

# 6. Cerrar sesión
curl -X POST "http://localhost:8000/auth/logout" \
  -b cookies.txt
```

### Flujo de Administrador

```bash
# 1. Login (asumiendo cuenta admin existente)
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@spotymar.com", "password":"admin123"}' \
  -c cookies.txt

# 2. Ver todos los usuarios
curl "http://localhost:8000/admin/usuarios" \
  -b cookies.txt

# 3. Añadir nueva canción al catálogo
curl -X POST "http://localhost:8000/canciones" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "titulo": "Nueva Canción",
    "artista": "Artista Famous",
    "album": "Álbum Debut",
    "genero": "Pop",
    "duracion_seg": 240
  }'

# 4. Cambiar rol de usuario
curl -X PUT "http://localhost:8000/admin/usuarios/5/rol" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"rol": "admin"}'
```

---

## 📝 NOTAS ADICIONALES

1. **Autenticación:** La API usa cookies httpOnly llamadas `spotymar_session` para mantener la sesión.

2. **Documentación interactiva:** Visita `http://localhost:8000/docs` para probar todos los endpoints con Swagger UI.

3. **Esquema de respuesta:** Todas las respuestas siguen el formato JSON definido en los esquemas Pydantic.

4. **Paginación:** Actualmente no hay paginación; todos los endpoints de listado devuelven todos los registros.

5. **Filtros:** El endpoint `/canciones` acepta filtros opcionales por `titulo`, `artista` y `genero`.

---

**Documento generado:** Análisis de Integridad del Proyecto  
**Última actualización:** 2026-05-19  
**Versión API:** 1.0.0

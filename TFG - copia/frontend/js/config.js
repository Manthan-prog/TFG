/**
 * Configuración de la aplicación Spotymar
 * Constantes y configuración global
 */

const CONFIG = {
    // Información de la aplicación
    APP_NAME: 'Spotymar',
    VERSION: '1.0.0',
    
    // Configuración de API
    API_URL: 'http://localhost:8000',
    ITEMS_PER_PAGE: 20,
    
    // Endpoints de la API
    ENDPOINTS: {
        // Autenticación
        AUTH: {
            LOGIN: '/auth/login',
            REGISTER: '/auth/registro',
            LOGOUT: '/auth/logout',
            ME: '/auth/me'
        },
        
        // Canciones
        CANCIONES: {
            LIST: '/canciones',
            DETAIL: (id) => `/canciones/${id}`,
            CREATE: '/canciones',
            UPDATE: (id) => `/canciones/${id}`,
            DELETE: (id) => `/canciones/${id}`
        },
        
        // Favoritos
        FAVORITOS: {
            LIST: '/favoritos',
            ADD: (id) => `/favoritos/${id}`,
            REMOVE: (id) => `/favoritos/${id}`,
            CHECK: (id) => `/favoritos/check/${id}`
        },
        
        // Listas de reproducción
        LISTAS: {
            LIST: '/listas',
            CREATE: '/listas',
            DETAIL: (id) => `/listas/${id}`,
            UPDATE: (id) => `/listas/${id}`,
            DELETE: (id) => `/listas/${id}`,
            ADD_SONG: (id) => `/listas/${id}/canciones`,
            REMOVE_SONG: (id, songId) => `/listas/${id}/canciones/${songId}`
        },
        
        // Usuarios
        USUARIOS: {
            LIST: '/usuarios',
            DETAIL: (id) => `/usuarios/${id}`,
            DELETE: (id) => `/usuarios/${id}`
        },
        
        // Admin
        ADMIN: {
            USERS: '/admin/usuarios',
            CHANGE_ROLE: (id) => `/admin/usuarios/${id}/rol`,
            DELETE_USER: (id) => `/admin/usuarios/${id}`
        }
    },
    
    // Mensajes de error
    MESSAGES: {
        ERROR_401: 'Sesión expirada. Por favor, inicia sesión nuevamente.',
        ERROR_403: 'No tienes permisos para realizar esta acción.',
        ERROR_404: 'Recurso no encontrado.',
        ERROR_500: 'Error del servidor. Inténtalo de nuevo más tarde.',
        NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet.',
        VALIDATION_ERROR: 'Por favor, verifica los datos ingresados.',
        UNKNOWN_ERROR: 'Ha ocurrido un error inesperado.'
    },
    
    // Roles de usuario
    ROLES: {
        USUARIO: 'usuario',
        ADMIN: 'admin'
    },
    
    // Rutas de la aplicación
    ROUTES: {
        HOME: 'index.html',
        LOGIN: 'login.html',
        REGISTER: 'registro.html',
        DASHBOARD: 'dashboard.html',
        FAVORITOS: 'favoritos.html',
        MIS_LISTAS: 'mis-listas.html',
        LISTA: 'lista.html',
        PERFIL: 'perfil.html',
        ADMIN: 'admin/index.html'
    }
};

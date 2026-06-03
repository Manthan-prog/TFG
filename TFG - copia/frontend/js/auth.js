/**
 * Módulo de autenticación
 * Gestiona sesión, login, logout y permisos de usuario
 */

const auth = {
    // Estado actual del usuario
    currentUser: null,
    isLoading: false,
    
    /**
     * Inicializa el módulo de autenticación
     * Intenta recuperar el usuario actual
     */
    async init() {
        try {
            this.currentUser = await this.getCurrentUser();
        } catch (error) {
            this.currentUser = null;
        }
    },
    
    /**
     * Registra un nuevo usuario
     * @param {Object} userData - Datos del usuario (username, email, password)
     */
    async register(userData) {
        this.isLoading = true;
        try {
            const user = await api.post(CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
            this.currentUser = user;
            ui.showToast('¡Cuenta creada exitosamente!', 'success');
            return user;
        } finally {
            this.isLoading = false;
        }
    },
    
    /**
     * Inicia sesión con credenciales
     * @param {Object} credentials - Credenciales (email, password)
     */
    async login(credentials) {
        this.isLoading = true;
        try {
            const user = await api.post(CONFIG.ENDPOINTS.AUTH.LOGIN, credentials);
            this.currentUser = user;
            ui.showToast('¡Bienvenido de vuelta!', 'success');
            return user;
        } finally {
            this.isLoading = false;
        }
    },
    
    /**
     * Cierra la sesión actual
     */
    async logout() {
        try {
            await api.post(CONFIG.ENDPOINTS.AUTH.LOGOUT, {});
        } catch (error) {
            // Ignorar errores en logout
        } finally {
            this.currentUser = null;
            window.location.href = CONFIG.ROUTES.LOGIN;
        }
    },
    
    /**
     * Obtiene el usuario actualmente autenticado
     */
    async getCurrentUser() {
        try {
            return await api.get(CONFIG.ENDPOINTS.AUTH.ME);
        } catch (error) {
            return null;
        }
    },
    
    /**
     * Verifica si hay un usuario autenticado
     */
    isAuthenticated() {
        return this.currentUser !== null;
    },
    
    /**
     * Verifica si el usuario es administrador
     */
    isAdmin() {
        return this.currentUser?.rol === CONFIG.ROLES.ADMIN;
    },
    
    /**
     * Obtiene los datos del usuario actual
     */
    getUser() {
        return this.currentUser;
    },
    
    /**
     * Obtiene el ID del usuario actual
     */
    getUserId() {
        return this.currentUser?.id;
    },
    
    /**
     * Obtiene el nombre de usuario actual
     */
    getUsername() {
        return this.currentUser?.username;
    },
    
    /**
     * Obtiene el email del usuario actual
     */
    getEmail() {
        return this.currentUser?.email;
    },
    
    /**
     * Redirige a login si no está autenticado
     * @returns {boolean} - true si está autenticado
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = CONFIG.ROUTES.LOGIN;
            return false;
        }
        return true;
    },
    
    /**
     * Redirige al dashboard si ya está autenticado
     * @returns {boolean} - true si redirigió
     */
    redirectIfAuth() {
        if (this.isAuthenticated()) {
            window.location.href = CONFIG.ROUTES.DASHBOARD;
            return true;
        }
        return false;
    },
    
    /**
     * Requiere autenticación y permisos de admin
     * @returns {boolean} - true si es admin
     */
    requireAdmin() {
        if (!this.isAuthenticated()) {
            window.location.href = CONFIG.ROUTES.LOGIN;
            return false;
        }
        if (!this.isAdmin()) {
            window.location.href = CONFIG.ROUTES.DASHBOARD;
            ui.showToast('Acceso denegado. Se requieren permisos de administrador.', 'error');
            return false;
        }
        return true;
    }
};

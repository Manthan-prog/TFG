/**
 * Cliente HTTP para comunicación con la API
 * Maneja todas las peticiones fetch con autenticación y errores
 */

const api = {
    /**
     * Realiza una petición HTTP a la API
     * @param {string} endpoint - Endpoint de la API (sin base URL)
     * @param {Object} options - Opciones de la petición
     * @returns {Promise<any>} - Respuesta de la API
     */
    async request(endpoint, options = {}) {
        const url = `${CONFIG.API_URL}${endpoint}`;
        
        // Configuración por defecto
        const defaultOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            credentials: 'include' // Importante: envía cookies de sesión
        };
        
        // Merge de opciones
        const config = { ...defaultOptions, ...options };
        
        // Serializar body si es objeto
        if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }
        
        try {
            // Mostrar loader para operaciones que no son GET
            if (config.method !== 'GET') {
                ui.showLoader();
            }
            
            const response = await fetch(url, config);
            
            // Ocultar loader
            if (config.method !== 'GET') {
                ui.hideLoader();
            }
            
            // Manejo de errores HTTP
            if (!response.ok) {
                await this.handleError(response);
            }
            
            // Respuesta vacía (204 No Content)
            if (response.status === 204) {
                return null;
            }
            
            return await response.json();
            
        } catch (error) {
            // Ocultar loader en caso de error
            if (config.method !== 'GET') {
                ui.hideLoader();
            }
            
            // Error de red
            if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
                ui.showToast(CONFIG.MESSAGES.NETWORK_ERROR, 'error');
            }
            
            throw error;
        }
    },
    
    /**
     * Maneja errores HTTP
     * @param {Response} response - Objeto Response de fetch
     */
    async handleError(response) {
        let errorData = {};
        
        try {
            errorData = await response.json();
        } catch (e) {
            // Si no hay body JSON
        }
        
        const message = errorData.detail || errorData.message || this.getDefaultErrorMessage(response.status);
        
        switch (response.status) {
            case 400:
                ui.showToast(message, 'error');
                break;
            case 401:
                ui.showToast(CONFIG.MESSAGES.ERROR_401, 'error');
                auth.logout();
                break;
            case 403:
                ui.showToast(CONFIG.MESSAGES.ERROR_403, 'error');
                break;
            case 404:
                ui.showToast(CONFIG.MESSAGES.ERROR_404, 'error');
                break;
            case 422:
                // Error de validación
                const validationErrors = errorData.detail || [];
                if (Array.isArray(validationErrors) && validationErrors.length > 0) {
                    validationErrors.forEach(err => {
                        ui.showToast(`${err.loc?.join('.')}: ${err.msg}`, 'error');
                    });
                } else {
                    ui.showToast(CONFIG.MESSAGES.VALIDATION_ERROR, 'error');
                }
                break;
            case 500:
                ui.showToast(CONFIG.MESSAGES.ERROR_500, 'error');
                break;
            default:
                ui.showToast(message, 'error');
        }
        
        throw new Error(message);
    },
    
    /**
     * Obtiene mensaje de error por defecto según código HTTP
     */
    getDefaultErrorMessage(status) {
        const messages = {
            400: 'Solicitud incorrecta',
            401: 'No autorizado',
            403: 'Prohibido',
            404: 'No encontrado',
            500: 'Error interno del servidor'
        };
        return messages[status] || `Error HTTP ${status}`;
    },
    
    /**
     * Realiza petición GET
     */
    get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        return this.request(url, { method: 'GET' });
    },
    
    /**
     * Realiza petición POST
     */
    post(endpoint, data) {
        return this.request(endpoint, { method: 'POST', body: data });
    },
    
    /**
     * Realiza petición PUT
     */
    put(endpoint, data) {
        return this.request(endpoint, { method: 'PUT', body: data });
    },
    
    /**
     * Realiza petición DELETE
     */
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },
    
    /**
     * Realiza petición PATCH
     */
    patch(endpoint, data) {
        return this.request(endpoint, { method: 'PATCH', body: data });
    }
};

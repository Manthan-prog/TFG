/**
 * Funciones utilitarias generales
 */

const utils = {
    /**
     * Formatea segundos a formato mm:ss
     * @param {number} seconds - Segundos totales
     * @returns {string} - Formato "m:ss"
     */
    formatDuration(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
    
    /**
     * Formatea una fecha a formato legible
     * @param {string} dateString - Fecha en formato ISO
     * @returns {string} - Fecha formateada
     */
    formatDate(dateString) {
        if (!dateString) return '-';
        
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },
    
    /**
     * Formatea fecha y hora
     */
    formatDateTime(dateString) {
        if (!dateString) return '-';
        
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    /**
     * Limita la ejecución de una función (debounce)
     * @param {Function} func - Función a ejecutar
     * @param {number} wait - Tiempo de espera en ms
     */
    debounce(func, wait = 300) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * Limita la frecuencia de ejecución (throttle)
     * @param {Function} func - Función a ejecutar
     * @param {number} limit - Límite en ms
     */
    throttle(func, limit = 300) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    /**
     * Sanitiza HTML para prevenir XSS
     * @param {string} str - String a sanitizar
     * @returns {string} - String seguro
     */
    sanitizeHTML(str) {
        if (typeof str !== 'string') return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },
    
    /**
     * Genera un ID único
     * @returns {string} - ID único
     */
    generateId() {
        return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    },
    
    /**
     * Obtiene parámetros de la URL
     * @returns {URLSearchParams} - Parámetros de URL
     */
    getUrlParams() {
        return new URLSearchParams(window.location.search);
    },
    
    /**
     * Obtiene un parámetro específico de la URL
     * @param {string} name - Nombre del parámetro
     * @returns {string|null} - Valor del parámetro
     */
    getUrlParam(name) {
        return this.getUrlParams().get(name);
    },
    
    /**
     * Actualiza parámetros de la URL sin recargar
     * @param {Object} params - Objeto con parámetros
     */
    setUrlParams(params) {
        const url = new URL(window.location);
        Object.keys(params).forEach(key => {
            if (params[key] === null || params[key] === undefined || params[key] === '') {
                url.searchParams.delete(key);
            } else {
                url.searchParams.set(key, params[key]);
            }
        });
        window.history.pushState({}, '', url);
    },
    
    /**
     * Copia texto al portapapeles
     * @param {string} text - Texto a copiar
     * @returns {Promise<boolean>} - true si se copió exitosamente
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Error al copiar:', err);
            return false;
        }
    },
    
    /**
     * Valida formato de email
     * @param {string} email - Email a validar
     * @returns {boolean} - true si es válido
     */
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },
    
    /**
     * Valida contraseña (mínimo 6 caracteres)
     * @param {string} password - Contraseña a validar
     * @returns {boolean} - true si es válida
     */
    isValidPassword(password) {
        return password && password.length >= 6;
    },
    
    /**
     * Capitaliza primera letra
     * @param {string} str - String
     * @returns {string} - String capitalizado
     */
    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    },
    
    /**
     * Trunca texto con ellipsis
     * @param {string} text - Texto original
     * @param {number} maxLength - Longitud máxima
     */
    truncate(text, maxLength = 50) {
        if (!text || text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    },
    
    /**
     * Formatea número con separadores de miles
     */
    formatNumber(num) {
        return num?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') || '0';
    },
    
    /**
     * Almacena datos en localStorage con expiración
     * @param {string} key - Clave
     * @param {any} value - Valor
     * @param {number} ttl - Tiempo de vida en ms
     */
    setLocalStorage(key, value, ttl = null) {
        const item = {
            value: value,
            expiry: ttl ? Date.now() + ttl : null
        };
        localStorage.setItem(key, JSON.stringify(item));
    },
    
    /**
     * Obtiene datos de localStorage respetando expiración
     * @param {string} key - Clave
     * @returns {any} - Valor o null si expiró
     */
    getLocalStorage(key) {
        const itemStr = localStorage.getItem(key);
        if (!itemStr) return null;
        
        const item = JSON.parse(itemStr);
        if (item.expiry && Date.now() > item.expiry) {
            localStorage.removeItem(key);
            return null;
        }
        return item.value;
    }
};

/**
 * Utilidades de UI - Notificaciones, modales, loaders
 */

const ui = {
    /**
     * Muestra una notificación tipo toast
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo: 'info', 'success', 'warning', 'error'
     * @param {number} duration - Duración en ms
     */
    showToast(message, type = 'info', duration = 3000) {
        // Crear contenedor si no existe
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        
        // Crear toast
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        // Icono según tipo
        const icons = {
            success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
            error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
            warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
            info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${utils.sanitizeHTML(message)}</span>
            <button class="toast-close" aria-label="Cerrar">×</button>
        `;
        
        container.appendChild(toast);
        
        // Animación de entrada
        requestAnimationFrame(() => {
            toast.classList.add('toast-visible');
        });
        
        // Cerrar al hacer click
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.hideToast(toast);
        });
        
        // Auto-remover
        if (duration > 0) {
            setTimeout(() => {
                this.hideToast(toast);
            }, duration);
        }
        
        return toast;
    },
    
    /**
     * Oculta un toast específico
     */
    hideToast(toast) {
        toast.classList.remove('toast-visible');
        toast.classList.add('toast-hiding');
        setTimeout(() => toast.remove(), 300);
    },
    
    /**
     * Muestra loader global
     * @param {string} message - Mensaje opcional
     */
    showLoader(message = 'Cargando...') {
        let loader = document.getElementById('global-loader');
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'global-loader';
            loader.className = 'global-loader';
            loader.innerHTML = `
                <div class="loader-content">
                    <div class="loader-spinner"></div>
                    <span class="loader-text">${utils.sanitizeHTML(message)}</span>
                </div>
            `;
            document.body.appendChild(loader);
        } else {
            loader.querySelector('.loader-text').textContent = message;
            loader.style.display = 'flex';
        }
    },
    
    /**
     * Oculta loader global
     */
    hideLoader() {
        const loader = document.getElementById('global-loader');
        if (loader) {
            loader.style.display = 'none';
        }
    },
    
    /**
     * Muestra un modal
     * @param {string} content - Contenido HTML del modal
     * @param {Object} options - Opciones del modal
     */
    showModal(content, options = {}) {
        const defaults = {
            title: null,
            size: '', // '', 'small', 'large'
            showClose: true,
            closeOnOverlay: true,
            onClose: null
        };
        const config = { ...defaults, ...options };
        
        // Crear overlay
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.id = 'modal-overlay';
        
        // Construir modal
        let modalHTML = `<div class="modal ${config.size}">`;
        
        if (config.title) {
            modalHTML += `
                <div class="modal-header">
                    <h3 class="modal-title">${utils.sanitizeHTML(config.title)}</h3>
                    ${config.showClose ? '<button class="modal-close" aria-label="Cerrar">×</button>' : ''}
                </div>
            `;
        } else if (config.showClose) {
            modalHTML += `<button class="modal-close modal-close-float" aria-label="Cerrar">×</button>`;
        }
        
        modalHTML += `<div class="modal-body">${content}</div></div>`;
        overlay.innerHTML = modalHTML;
        
        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';
        
        // Animación de entrada
        requestAnimationFrame(() => {
            overlay.classList.add('modal-visible');
        });
        
        // Cerrar con botón
        const closeBtn = overlay.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeModal());
        }
        
        // Cerrar al hacer click fuera
        if (config.closeOnOverlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.closeModal();
                }
            });
        }
        
        // Cerrar con Escape
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
        
        // Callback onClose
        if (config.onClose) {
            overlay.dataset.onClose = config.onClose;
        }
    },
    
    /**
     * Cierra el modal activo
     */
    closeModal() {
        const overlay = document.getElementById('modal-overlay');
        if (overlay) {
            overlay.classList.remove('modal-visible');
            
            // Ejecutar callback si existe
            if (overlay.dataset.onClose) {
                try {
                    eval(overlay.dataset.onClose);
                } catch (e) {
                    console.error('Error en callback onClose:', e);
                }
            }
            
            setTimeout(() => {
                overlay.remove();
                document.body.style.overflow = '';
            }, 200);
        }
    },
    
    /**
     * Renderiza estado vacío
     * @param {string} message - Mensaje a mostrar
     * @param {string} icon - Icono: 'music', 'heart', 'list', 'search', 'user'
     * @returns {string} - HTML del estado vacío
     */
    renderEmptyState(message, icon = 'music') {
        const icons = {
            music: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`,
            heart: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
            list: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>`,
            search: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
            user: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`
        };
        
        return `
            <div class="empty-state">
                <div class="empty-state-icon">${icons[icon] || icons.music}</div>
                <p class="empty-state-message">${utils.sanitizeHTML(message)}</p>
            </div>
        `;
    },
    
    /**
     * Renderiza mensaje de error
     * @param {string} message - Mensaje de error
     * @param {Function} retryCallback - Función para reintentar
     * @returns {string} - HTML del error
     */
    renderError(message, retryCallback = null) {
        return `
            <div class="error-state">
                <div class="error-state-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                </div>
                <h3 class="error-state-title">Ha ocurrido un error</h3>
                <p class="error-state-message">${utils.sanitizeHTML(message)}</p>
                ${retryCallback ? `<button class="btn btn-primary" onclick="${retryCallback}()">Reintentar</button>` : ''}
            </div>
        `;
    },
    
    /**
     * Muestra diálogo de confirmación
     * @param {string} message - Mensaje de confirmación
     * @param {Function} onConfirm - Callback al confirmar
     * @param {Function} onCancel - Callback al cancelar (opcional)
     * @param {Object} options - Opciones adicionales
     */
    confirm(message, onConfirm, onCancel = null, options = {}) {
        const config = {
            title: 'Confirmar acción',
            confirmText: 'Confirmar',
            cancelText: 'Cancelar',
            confirmClass: 'btn-primary',
            danger: false,
            ...options
        };
        
        if (config.danger) {
            config.confirmClass = 'btn-danger';
        }
        
        const content = `
            <p class="confirm-message">${utils.sanitizeHTML(message)}</p>
            <div class="modal-actions">
                <button class="btn btn-secondary" id="btn-cancel">${config.cancelText}</button>
                <button class="btn ${config.confirmClass}" id="btn-confirm">${config.confirmText}</button>
            </div>
        `;
        
        this.showModal(content, { title: config.title, showClose: false });
        
        document.getElementById('btn-confirm')?.addEventListener('click', () => {
            this.closeModal();
            if (onConfirm) onConfirm();
        });
        
        document.getElementById('btn-cancel')?.addEventListener('click', () => {
            this.closeModal();
            if (onCancel) onCancel();
        });
    },
    
    /**
     * Formatea errores de validación de API
     * @param {Array} errors - Array de errores de Pydantic
     * @returns {string} - Mensajes formateados
     */
    formatValidationErrors(errors) {
        if (!Array.isArray(errors)) return 'Error de validación';
        
        return errors.map(err => {
            const field = err.loc?.join('.') || 'campo';
            return `${field}: ${err.msg}`;
        }).join('\n');
    },
    
    /**
     * Scroll suave a un elemento
     * @param {string} elementId - ID del elemento
     * @param {number} offset - Offset adicional
     */
    scrollTo(elementId, offset = 0) {
        const element = document.getElementById(elementId);
        if (element) {
            const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    },
    
    /**
     * Actualiza el título de la página
     * @param {string} title - Título (sin nombre de app)
     */
    setPageTitle(title) {
        document.title = title ? `${title} - ${CONFIG.APP_NAME}` : CONFIG.APP_NAME;
    },
    
    /**
     * Activa/desactiva modo de carga en un botón
     * @param {HTMLElement} button - Elemento botón
     * @param {boolean} loading - Estado de carga
     * @param {string} text - Texto durante carga (opcional)
     */
    setButtonLoading(button, loading, text = 'Cargando...') {
        if (loading) {
            button.dataset.originalText = button.innerHTML;
            button.disabled = true;
            button.innerHTML = `<span class="spinner-small"></span> ${text}`;
        } else {
            button.disabled = false;
            button.innerHTML = button.dataset.originalText || button.innerHTML;
        }
    }
};

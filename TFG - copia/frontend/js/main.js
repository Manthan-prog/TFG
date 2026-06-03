/**
 * Inicialización global de la aplicación
 * Se ejecuta cuando el DOM está listo
 */

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Inicializar tema primero para evitar flash de tema incorrecto
    theme.init();
    
    // 2. Inicializar autenticación
    await auth.init();
    
    // 3. Renderizar componentes base
    components.renderHeader();
    components.renderSidebar();
    
    // 4. Inicializar reproductor
    player.init();
    
    // 5. Marcar página como cargada
    document.body.classList.add('app-loaded');
    
    // 6. Configurar comportamientos globales
    setupGlobalBehaviors();
    
    console.log('✅ Spotymar inicializado correctamente');
});

/**
 * Configura comportamientos globales de la aplicación
 */
function setupGlobalBehaviors() {
    // Smooth scroll para enlaces con hash
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
    
    // Cerrar dropdowns al hacer click fuera
    document.addEventListener('click', (e) => {
        const dropdowns = document.querySelectorAll('.dropdown, .user-dropdown');
        dropdowns.forEach(dropdown => {
            if (!dropdown.contains(e.target)) {
                dropdown.hidden = true;
                const toggle = document.querySelector(`[aria-controls="${dropdown.id}"]`);
                if (toggle) {
                    toggle.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });
    
    // Prevenir envío de formularios con Enter en ciertos casos
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
                // Permitir comportamiento por defecto en inputs normales
            }
        });
    });
    
    // Manejar navegación con teclado
    document.addEventListener('keydown', (e) => {
        // Escape cierra modales
        if (e.key === 'Escape') {
            const modal = document.querySelector('.modal-overlay');
            if (modal) {
                ui.closeModal();
            }
        }
        
        // / para buscar (solo si no estamos en un input)
        if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
            e.preventDefault();
            const searchInput = document.getElementById('global-search');
            if (searchInput) {
                searchInput.focus();
            }
        }
    });
    
    // Manejar errores de imágenes
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function() {
            // Imagen por defecto si falla la carga
            if (!this.src.includes('default-album')) {
                this.src = 'assets/images/default-album.jpg';
            }
        });
    });
}

/**
 * Utilidad para esperar a que un elemento exista en el DOM
 * @param {string} selector - Selector CSS
 * @param {number} timeout - Tiempo máximo de espera
 */
function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const element = document.querySelector(selector);
        if (element) {
            resolve(element);
            return;
        }
        
        const observer = new MutationObserver(() => {
            const element = document.querySelector(selector);
            if (element) {
                observer.disconnect();
                resolve(element);
            }
        });
        
        observer.observe(document.body, { childList: true, subtree: true });
        
        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Elemento ${selector} no encontrado después de ${timeout}ms`));
        }, timeout);
    });
}

/**
 * Helper para manejar errores async
 * @param {Promise} promise - Promesa a manejar
 * @returns {Promise<[error, result]>} - Tupla [error, resultado]
 */
async function handleAsync(promise) {
    try {
        const result = await promise;
        return [null, result];
    } catch (error) {
        return [error, null];
    }
}

// Exponer funciones útiles globalmente (para handlers inline en HTML)
window.handleAsync = handleAsync;
window.waitForElement = waitForElement;

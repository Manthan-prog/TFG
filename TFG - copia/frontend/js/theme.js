/**
 * Gestión de tema oscuro/claro
 * Persistencia en localStorage
 */

const theme = {
    STORAGE_KEY: 'spotymar_theme',
    
    // Iconos SVG para el toggle
    ICONS: {
        moon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>`,
        sun: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>`
    },
    
    /**
     * Inicializa el tema
     * Recupera tema guardado o usa preferencia del sistema
     */
    init() {
        const savedTheme = localStorage.getItem(this.STORAGE_KEY);
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            this.set(savedTheme);
        } else if (prefersDark) {
            this.set('dark');
        } else {
            this.set('light');
        }
        
        // Escuchar cambios en preferencia del sistema
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem(this.STORAGE_KEY)) {
                this.set(e.matches ? 'dark' : 'light');
            }
        });
    },
    
    /**
     * Establece el tema
     * @param {string} themeName - 'dark' o 'light'
     */
    set(themeName) {
        document.documentElement.setAttribute('data-theme', themeName);
        localStorage.setItem(this.STORAGE_KEY, themeName);
        this.updateToggleIcon();
        
        // Actualizar logo si existe
        this.updateLogo();
    },
    
    /**
     * Cambia entre temas
     */
    toggle() {
        const current = this.get();
        const next = current === 'dark' ? 'light' : 'dark';
        this.set(next);
        
        // Mostrar toast con el cambio
        const themeName = next === 'dark' ? 'oscuro' : 'claro';
        ui.showToast(`Tema ${themeName} activado`, 'info');
    },
    
    /**
     * Obtiene el tema actual
     * @returns {string} - 'dark' o 'light'
     */
    get() {
        return document.documentElement.getAttribute('data-theme') || 'dark';
    },
    
    /**
     * Verifica si el tema actual es oscuro
     */
    isDark() {
        return this.get() === 'dark';
    },
    
    /**
     * Actualiza el icono del botón de tema
     */
    updateToggleIcon() {
        const toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            const icon = this.isDark() ? this.ICONS.sun : this.ICONS.moon;
            toggleBtn.innerHTML = icon;
            toggleBtn.title = this.isDark() ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
        }
    },
    
    /**
     * Actualiza el logo según el tema
     */
    updateLogo() {
        const logoImg = document.querySelector('.header-logo img');
        if (logoImg) {
            const basePath = 'assets/images/logo';
            logoImg.src = this.isDark() ? `${basePath}-white.png` : `${basePath}.png`;
        }
    }
};

/**
 * Componentes dinámicos reutilizables
 * Renderizado de elementos HTML comunes
 */

const components = {
    /**
     * Renderiza el header principal
     * @param {string} containerId - ID del contenedor (por defecto: main-header)
     */
    renderHeader(containerId = 'main-header') {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const isAuth = auth.isAuthenticated();
        const user = auth.getUser();
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        const headerHTML = `
            <header class="main-header">
                <div class="header-left">
                    <a href="${isAuth ? 'dashboard.html' : 'index.html'}" class="header-logo">
                        <img src="assets/images/logo${theme.isDark() ? '-white' : ''}.png" 
                             alt="${CONFIG.APP_NAME}" 
                             height="32"
                             onerror="this.src=''">
                        <span class="logo-text">${CONFIG.APP_NAME}</span>
                    </a>
                    
                    ${isAuth ? `
                        <div class="search-bar">
                            <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="11" cy="11" r="8"></circle>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                            </svg>
                            <input type="text" 
                                   id="global-search" 
                                   placeholder="Buscar canciones, artistas..." 
                                   autocomplete="off">
                        </div>
                    ` : ''}
                </div>
                
                <div class="header-right">
                    <button id="theme-toggle" 
                            class="header-btn" 
                            aria-label="Cambiar tema" 
                            title="Cambiar tema">
                        ${theme.isDark() ? theme.ICONS.sun : theme.ICONS.moon}
                    </button>
                    
                    ${isAuth ? `
                        <div class="user-menu">
                            <button class="user-menu-btn" id="user-menu-toggle" aria-haspopup="true" aria-expanded="false">
                                <span class="user-avatar">${(user?.username?.charAt(0) || 'U').toUpperCase()}</span>
                                <span class="user-name">${user?.username || 'Usuario'}</span>
                                <svg class="chevron-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                            </button>
                            <div class="user-dropdown" id="user-dropdown" hidden>
                                <a href="perfil.html" class="dropdown-item ${currentPage === 'perfil.html' ? 'active' : ''}">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>
                                    <span>Perfil</span>
                                </a>
                                ${auth.isAdmin() ? `
                                    <a href="admin/index.html" class="dropdown-item">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                                        </svg>
                                        <span>Panel Admin</span>
                                    </a>
                                ` : ''}
                                <hr class="dropdown-divider">
                                <button class="dropdown-item dropdown-item-danger" onclick="auth.logout()">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                        <polyline points="16 17 21 12 16 7"></polyline>
                                        <line x1="21" y1="12" x2="9" y2="12"></line>
                                    </svg>
                                    <span>Cerrar sesión</span>
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="auth-buttons">
                            <a href="registro.html" class="btn btn-secondary">Registrarse</a>
                            <a href="login.html" class="btn btn-primary">Iniciar sesión</a>
                        </div>
                    `}
                </div>
            </header>
        `;
        
        container.innerHTML = headerHTML;
        this.attachHeaderEvents();
    },
    
    /**
     * Asigna eventos al header
     */
    attachHeaderEvents() {
        // Toggle menú de usuario
        const menuToggle = document.getElementById('user-menu-toggle');
        const dropdown = document.getElementById('user-dropdown');
        
        if (menuToggle && dropdown) {
            menuToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
                menuToggle.setAttribute('aria-expanded', !isExpanded);
                dropdown.hidden = isExpanded;
            });
            
            // Cerrar al hacer click fuera
            document.addEventListener('click', (e) => {
                if (!menuToggle.contains(e.target) && !dropdown.contains(e.target)) {
                    menuToggle.setAttribute('aria-expanded', 'false');
                    dropdown.hidden = true;
                }
            });
        }
        
        // Toggle tema
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => theme.toggle());
        }
        
        // Búsqueda global (con debounce)
        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            searchInput.addEventListener('input', utils.debounce((e) => {
                const query = e.target.value.trim();
                if (query.length >= 2) {
                    // Disparar evento de búsqueda
                    window.dispatchEvent(new CustomEvent('globalSearch', { detail: query }));
                }
            }, 300));
        }
    },
    
    /**
     * Renderiza la barra lateral de navegación
     * @param {string} containerId - ID del contenedor
     */
    renderSidebar(containerId = 'sidebar') {
        const container = document.getElementById(containerId);
        if (!container || !auth.isAuthenticated()) {
            if (container) container.style.display = 'none';
            return;
        }
        
        const currentPage = window.location.pathname.split('/').pop() || '';
        
        const sidebarHTML = `
            <nav class="sidebar-nav">
                <div class="nav-section">
                    <a href="dashboard.html" class="nav-item ${currentPage === 'dashboard.html' ? 'active' : ''}">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                            <polyline points="9 22 9 12 15 12 15 22"></polyline>
                        </svg>
                        <span>Inicio</span>
                    </a>
                    <a href="favoritos.html" class="nav-item ${currentPage === 'favoritos.html' ? 'active' : ''}">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                        <span>Mis Favoritos</span>
                    </a>
                </div>
                
                <div class="nav-section">
                    <div class="nav-header">
                        <span>Tus Listas</span>
                        <button class="btn-icon btn-icon-small" onclick="components.showCreateListModal()" title="Crear nueva lista">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                    <div id="sidebar-lists" class="nav-lists">
                        <div class="nav-loading">Cargando...</div>
                    </div>
                </div>
            </nav>
        `;
        
        container.innerHTML = sidebarHTML;
        this.loadSidebarLists();
    },
    
    /**
     * Carga las listas del usuario en el sidebar
     */
    async loadSidebarLists() {
        const container = document.getElementById('sidebar-lists');
        if (!container) return;
        
        try {
            const listas = await api.get(CONFIG.ENDPOINTS.LISTAS.LIST);
            
            if (listas.length === 0) {
                container.innerHTML = `
                    <div class="nav-empty">
                        <a href="mis-listas.html" class="nav-link">Crea tu primera lista</a>
                    </div>
                `;
                return;
            }
            
            const currentPage = window.location.pathname.split('/').pop() || '';
            const urlParams = utils.getUrlParams();
            const currentListId = urlParams.get('id');
            
            container.innerHTML = listas.map(lista => `
                <a href="lista.html?id=${lista.id}" 
                   class="nav-item nav-item-playlist ${(currentPage === 'lista.html' && currentListId == lista.id) ? 'active' : ''}">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 18V5l12-2v13"></path>
                        <circle cx="6" cy="18" r="3"></circle>
                        <circle cx="18" cy="16" r="3"></circle>
                    </svg>
                    <span class="nav-playlist-name">${utils.sanitizeHTML(lista.nombre)}</span>
                </a>
            `).join('');
            
        } catch (error) {
            container.innerHTML = `
                <div class="nav-empty">
                    <a href="mis-listas.html" class="nav-link">Ver mis listas</a>
                </div>
            `;
        }
    },
    
    /**
     * Renderiza una tarjeta de canción
     * @param {Object} cancion - Datos de la canción
     * @param {Object} options - Opciones adicionales
     */
    renderSongCard(cancion, options = {}) {
        const { showFavorite = true, showAddToList = true, isFavorite = false } = options;
        
        return `
            <div class="song-card" data-id="${cancion.id}">
                <div class="song-card-image">
                    <img src="assets/images/default-album.jpg" alt="${utils.sanitizeHTML(cancion.titulo)}">
                    <button class="song-card-play" onclick="player.loadSong(${JSON.stringify(cancion).replace(/"/g, '&quot;')})" aria-label="Reproducir">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                    </button>
                </div>
                <div class="song-card-content">
                    <h3 class="song-card-title" title="${utils.sanitizeHTML(cancion.titulo)}">
                        ${utils.sanitizeHTML(utils.truncate(cancion.titulo, 40))}
                    </h3>
                    <p class="song-card-artist">${utils.sanitizeHTML(cancion.artista)}</p>
                    ${cancion.album ? `<p class="song-card-album">${utils.sanitizeHTML(cancion.album)}</p>` : ''}
                </div>
                <div class="song-card-actions">
                    ${showFavorite ? `
                        <button class="btn-icon btn-favorite ${isFavorite ? 'active' : ''}" 
                                onclick="components.toggleFavorite(${cancion.id}, this)"
                                aria-label="${isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFavorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                            </svg>
                        </button>
                    ` : ''}
                    ${showAddToList ? `
                        <button class="btn-icon" onclick="components.showAddToListModal(${cancion.id})" aria-label="Añadir a lista">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    },
    
    /**
     * Renderiza una tarjeta de lista de reproducción
     */
    renderPlaylistCard(lista, options = {}) {
        const { songCount = 0, showActions = true } = options;
        
        return `
            <div class="playlist-card" data-id="${lista.id}">
                <a href="lista.html?id=${lista.id}" class="playlist-card-link">
                    <div class="playlist-card-image">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M9 18V5l12-2v13"></path>
                            <circle cx="6" cy="18" r="3"></circle>
                            <circle cx="18" cy="16" r="3"></circle>
                        </svg>
                    </div>
                    <div class="playlist-card-content">
                        <h3 class="playlist-card-title" title="${utils.sanitizeHTML(lista.nombre)}">
                            ${utils.sanitizeHTML(utils.truncate(lista.nombre, 35))}
                        </h3>
                        <p class="playlist-card-meta">
                            ${songCount} canciones • Creada ${utils.formatDate(lista.fecha_creacion)}
                        </p>
                    </div>
                </a>
                ${showActions ? `
                    <div class="playlist-card-actions">
                        <button class="btn-icon" onclick="components.playPlaylist(${lista.id})" aria-label="Reproducir lista">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                        </button>
                        <button class="btn-icon" onclick="components.editPlaylist(${lista.id}, '${utils.sanitizeHTML(lista.nombre)}')" aria-label="Editar lista">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    },
    
    /**
     * Renderiza paginación
     */
    renderPagination(total, current, onPageChange) {
        const totalPages = Math.ceil(total / CONFIG.ITEMS_PER_PAGE);
        if (totalPages <= 1) return '';
        
        let pages = [];
        
        // Primera página
        pages.push(this.renderPageButton(1, current, onPageChange));
        
        // Puntos suspensivos si es necesario
        if (current > 3) {
            pages.push('<span class="pagination-ellipsis">...</span>');
        }
        
        // Páginas alrededor de la actual
        for (let i = Math.max(2, current - 1); i <= Math.min(totalPages - 1, current + 1); i++) {
            pages.push(this.renderPageButton(i, current, onPageChange));
        }
        
        // Puntos suspensivos si es necesario
        if (current < totalPages - 2) {
            pages.push('<span class="pagination-ellipsis">...</span>');
        }
        
        // Última página
        if (totalPages > 1) {
            pages.push(this.renderPageButton(totalPages, current, onPageChange));
        }
        
        return `
            <div class="pagination">
                <button class="pagination-btn ${current === 1 ? 'disabled' : ''}" 
                        onclick="${current > 1 ? `${onPageChange}(${current - 1})` : ''}"
                        ${current === 1 ? 'disabled' : ''}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                </button>
                ${pages.join('')}
                <button class="pagination-btn ${current === totalPages ? 'disabled' : ''}" 
                        onclick="${current < totalPages ? `${onPageChange}(${current + 1})` : ''}"
                        ${current === totalPages ? 'disabled' : ''}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                </button>
            </div>
        `;
    },
    
    renderPageButton(page, current, onPageChange) {
        const isActive = page === current;
        return `
            <button class="pagination-btn ${isActive ? 'active' : ''}" 
                    onclick="${isActive ? '' : `${onPageChange}(${page})`}"
                    ${isActive ? 'disabled' : ''}>
                ${page}
            </button>
        `;
    },
    
    /**
     * Toggle favorito
     */
    async toggleFavorite(cancionId, button) {
        try {
            const isFavorite = button.classList.contains('active');
            
            if (isFavorite) {
                await api.delete(CONFIG.ENDPOINTS.FAVORITOS.REMOVE(cancionId));
                button.classList.remove('active');
                button.querySelector('svg').setAttribute('fill', 'none');
                ui.showToast('Eliminado de favoritos', 'success');
            } else {
                await api.post(CONFIG.ENDPOINTS.FAVORITOS.ADD(cancionId), {});
                button.classList.add('active');
                button.querySelector('svg').setAttribute('fill', 'currentColor');
                ui.showToast('Añadido a favoritos', 'success');
            }
        } catch (error) {
            console.error('Error al toggle favorito:', error);
        }
    },
    
    /**
     * Modal para crear lista
     */
    showCreateListModal() {
        const content = `
            <form id="create-list-form" onsubmit="components.handleCreateList(event)">
                <div class="form-group">
                    <label for="list-name">Nombre de la lista</label>
                    <input type="text" id="list-name" name="nombre" required 
                           maxlength="100" placeholder="Ej: Mis favoritas del verano">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="ui.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Crear lista</button>
                </div>
            </form>
        `;
        
        ui.showModal(content, { title: 'Crear nueva lista' });
        
        // Focus en el input
        setTimeout(() => document.getElementById('list-name')?.focus(), 100);
    },
    
    /**
     * Handler para crear lista
     */
    async handleCreateList(event) {
        event.preventDefault();
        const form = event.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        
        ui.setButtonLoading(submitBtn, true, 'Creando...');
        
        try {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            await api.post(CONFIG.ENDPOINTS.LISTAS.CREATE, data);
            ui.closeModal();
            ui.showToast('Lista creada exitosamente', 'success');
            
            // Recargar sidebar
            this.loadSidebarLists();
            
            // Si estamos en mis-listas.html, recargar
            if (window.location.pathname.includes('mis-listas')) {
                window.location.reload();
            }
        } catch (error) {
            console.error('Error al crear lista:', error);
        } finally {
            ui.setButtonLoading(submitBtn, false);
        }
    },
    
    /**
     * Modal para añadir a lista
     */
    async showAddToListModal(cancionId) {
        try {
            const listas = await api.get(CONFIG.ENDPOINTS.LISTAS.LIST);
            
            if (listas.length === 0) {
                ui.showModal(`
                    <p>No tienes listas de reproducción.</p>
                    <div class="modal-actions">
                        <button class="btn btn-secondary" onclick="ui.closeModal()">Cerrar</button>
                        <button class="btn btn-primary" onclick="ui.closeModal(); components.showCreateListModal()">Crear lista</button>
                    </div>
                `, { title: 'Añadir a lista' });
                return;
            }
            
            const content = `
                <form id="add-to-list-form" onsubmit="components.handleAddToList(event, ${cancionId})">
                    <div class="form-group">
                        <label for="select-list">Selecciona una lista</label>
                        <select id="select-list" name="lista_id" required>
                            ${listas.map(l => `<option value="${l.id}">${utils.sanitizeHTML(l.nombre)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" onclick="ui.closeModal()">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Añadir</button>
                    </div>
                </form>
            `;
            
            ui.showModal(content, { title: 'Añadir a lista' });
        } catch (error) {
            ui.showToast('Error al cargar listas', 'error');
        }
    },
    
    /**
     * Handler para añadir a lista
     */
    async handleAddToList(event, cancionId) {
        event.preventDefault();
        const form = event.target;
        const listaId = form.querySelector('#select-list').value;
        
        try {
            await api.post(CONFIG.ENDPOINTS.LISTAS.ADD_SONG(listaId), { cancion_id: cancionId });
            ui.closeModal();
            ui.showToast('Canción añadida a la lista', 'success');
        } catch (error) {
            console.error('Error al añadir a lista:', error);
        }
    },
    
    /**
     * Reproducir lista
     */
    playPlaylist(listaId) {
        ui.showToast('Cargando lista...', 'info');
        // Implementar reproducción de lista
    },
    
    /**
     * Editar lista
     */
    editPlaylist(listaId, nombreActual) {
        const content = `
            <form id="edit-list-form" onsubmit="components.handleEditList(event, ${listaId})">
                <div class="form-group">
                    <label for="edit-list-name">Nombre de la lista</label>
                    <input type="text" id="edit-list-name" name="nombre" required 
                           maxlength="100" value="${utils.sanitizeHTML(nombreActual)}">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" onclick="ui.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Guardar</button>
                </div>
            </form>
        `;
        
        ui.showModal(content, { title: 'Editar lista' });
    },
    
    /**
     * Handler para editar lista
     */
    async handleEditList(event, listaId) {
        event.preventDefault();
        const form = event.target;
        
        try {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            await api.put(CONFIG.ENDPOINTS.LISTAS.UPDATE(listaId), data);
            ui.closeModal();
            ui.showToast('Lista actualizada', 'success');
            
            // Recargar sidebar
            this.loadSidebarLists();
            
            // Recargar página si es necesario
            if (window.location.pathname.includes('lista.html') || window.location.pathname.includes('mis-listas')) {
                window.location.reload();
            }
        } catch (error) {
            console.error('Error al editar lista:', error);
        }
    }
};

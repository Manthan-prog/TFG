/**
 * Reproductor de música - UI y controles
 * Versión base: solo UI, sin reproducción real
 */

const player = {
    // Estado del reproductor
    currentSong: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 70,
    isShuffle: false,
    isRepeat: false,
    
    // Elementos del DOM
    elements: {},
    
    /**
     * Inicializa el reproductor
     */
    init() {
        this.render();
        this.cacheElements();
        this.attachEventListeners();
    },
    
    /**
     * Renderiza la estructura HTML del reproductor
     */
    render() {
        const playerHTML = `
            <div id="music-player" class="music-player">
                <div class="player-song-info">
                    <div class="player-album-art">
                        <img src="assets/images/default-album.jpg" alt="Álbum" id="player-image">
                    </div>
                    <div class="player-text">
                        <div class="player-title" id="player-title">Selecciona una canción</div>
                        <div class="player-artist" id="player-artist">-</div>
                    </div>
                    <button class="player-btn-fav" id="player-fav" aria-label="Favorito" title="Añadir a favoritos">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                    </button>
                </div>
                
                <div class="player-controls">
                    <div class="player-buttons">
                        <button class="player-btn ${this.isShuffle ? 'active' : ''}" id="btn-shuffle" aria-label="Aleatorio" title="Reproducción aleatoria">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="16 3 21 3 21 8"></polyline>
                                <line x1="4" y1="20" x2="21" y2="3"></line>
                                <polyline points="21 16 21 21 16 21"></polyline>
                                <line x1="15" y1="15" x2="21" y2="21"></line>
                                <line x1="4" y1="4" x2="9" y2="9"></line>
                            </svg>
                        </button>
                        <button class="player-btn" id="btn-prev" aria-label="Anterior" title="Canción anterior">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polygon points="19 20 9 12 19 4 19 20"></polygon>
                                <line x1="5" y1="19" x2="5" y2="5"></line>
                            </svg>
                        </button>
                        <button class="player-btn player-btn-play" id="btn-play" aria-label="Reproducir/Pausar" title="Reproducir">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" id="icon-play">
                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" id="icon-pause" style="display: none;">
                                <rect x="6" y="4" width="4" height="16"></rect>
                                <rect x="14" y="4" width="4" height="16"></rect>
                            </svg>
                        </button>
                        <button class="player-btn" id="btn-next" aria-label="Siguiente" title="Canción siguiente">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polygon points="5 4 15 12 5 20 5 4"></polygon>
                                <line x1="19" y1="5" x2="19" y2="19"></line>
                            </svg>
                        </button>
                        <button class="player-btn ${this.isRepeat ? 'active' : ''}" id="btn-repeat" aria-label="Repetir" title="Repetir">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="17 1 21 5 17 9"></polyline>
                                <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                                <polyline points="7 23 3 19 7 15"></polyline>
                                <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                            </svg>
                        </button>
                    </div>
                    <div class="player-progress">
                        <span class="player-time" id="current-time">0:00</span>
                        <div class="progress-bar" id="progress-bar">
                            <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
                        </div>
                        <span class="player-time" id="duration">0:00</span>
                    </div>
                </div>
                
                <div class="player-extra">
                    <button class="player-btn" id="btn-lyrics" aria-label="Letra" title="Ver letra">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M9 18V5l12-2v13"></path>
                            <circle cx="6" cy="18" r="3"></circle>
                            <circle cx="18" cy="16" r="3"></circle>
                        </svg>
                    </button>
                    <div class="volume-control">
                        <button class="player-btn" id="btn-mute" aria-label="Silenciar" title="Silenciar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" id="icon-volume">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                            </svg>
                        </button>
                        <div class="volume-bar" id="volume-bar">
                            <div class="volume-fill" id="volume-fill" style="width: ${this.volume}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Insertar al final del body
        document.body.insertAdjacentHTML('beforeend', playerHTML);
    },
    
    /**
     * Guarda referencias a elementos del DOM
     */
    cacheElements() {
        this.elements = {
            player: document.getElementById('music-player'),
            image: document.getElementById('player-image'),
            title: document.getElementById('player-title'),
            artist: document.getElementById('player-artist'),
            favBtn: document.getElementById('player-fav'),
            playBtn: document.getElementById('btn-play'),
            playIcon: document.getElementById('icon-play'),
            pauseIcon: document.getElementById('icon-pause'),
            prevBtn: document.getElementById('btn-prev'),
            nextBtn: document.getElementById('btn-next'),
            shuffleBtn: document.getElementById('btn-shuffle'),
            repeatBtn: document.getElementById('btn-repeat'),
            progressBar: document.getElementById('progress-bar'),
            progressFill: document.getElementById('progress-fill'),
            currentTime: document.getElementById('current-time'),
            duration: document.getElementById('duration'),
            volumeBar: document.getElementById('volume-bar'),
            volumeFill: document.getElementById('volume-fill'),
            muteBtn: document.getElementById('btn-mute')
        };
    },
    
    /**
     * Asigna event listeners
     */
    attachEventListeners() {
        this.elements.playBtn?.addEventListener('click', () => this.togglePlay());
        this.elements.prevBtn?.addEventListener('click', () => this.previous());
        this.elements.nextBtn?.addEventListener('click', () => this.next());
        this.elements.shuffleBtn?.addEventListener('click', () => this.toggleShuffle());
        this.elements.repeatBtn?.addEventListener('click', () => this.toggleRepeat());
        this.elements.favBtn?.addEventListener('click', () => this.toggleFavorite());
        
        // Barra de progreso (click para saltar)
        this.elements.progressBar?.addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            this.seek(percent * this.duration);
        });
        
        // Control de volumen
        this.elements.volumeBar?.addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            this.setVolume(Math.round(percent * 100));
        });
        
        this.elements.muteBtn?.addEventListener('click', () => this.toggleMute());
    },
    
    /**
     * Carga una canción en el reproductor
     * @param {Object} cancion - Datos de la canción
     */
    loadSong(cancion) {
        this.currentSong = cancion;
        this.currentTime = 0;
        this.duration = cancion.duracion_seg || 0;
        this.isPlaying = false;
        
        // Actualizar UI
        this.elements.title.textContent = cancion.titulo;
        this.elements.artist.textContent = cancion.artista;
        this.elements.duration.textContent = utils.formatDuration(this.duration);
        this.elements.currentTime.textContent = '0:00';
        this.elements.progressFill.style.width = '0%';
        
        // Actualizar iconos
        this.updatePlayIcon();
        
        // Mostrar reproductor
        this.elements.player?.classList.add('active');
        
        ui.showToast(`Reproduciendo: ${cancion.titulo}`, 'info');
    },
    
    /**
     * Alterna entre reproducir y pausar
     */
    togglePlay() {
        if (!this.currentSong) {
            ui.showToast('Selecciona una canción primero', 'warning');
            return;
        }
        
        this.isPlaying = !this.isPlaying;
        this.updatePlayIcon();
        
        if (this.isPlaying) {
            this.startProgressSimulation();
        } else {
            this.stopProgressSimulation();
        }
    },
    
    /**
     * Actualiza el icono de play/pausa
     */
    updatePlayIcon() {
        if (this.isPlaying) {
            this.elements.playIcon.style.display = 'none';
            this.elements.pauseIcon.style.display = 'block';
            this.elements.playBtn.title = 'Pausar';
        } else {
            this.elements.playIcon.style.display = 'block';
            this.elements.pauseIcon.style.display = 'none';
            this.elements.playBtn.title = 'Reproducir';
        }
    },
    
    /**
     * Simula progreso de reproducción (para demo)
     */
    startProgressSimulation() {
        this.progressInterval = setInterval(() => {
            if (this.currentTime < this.duration) {
                this.currentTime++;
                this.updateProgress();
            } else {
                this.togglePlay();
                if (this.isRepeat) {
                    this.currentTime = 0;
                    this.togglePlay();
                }
            }
        }, 1000);
    },
    
    /**
     * Detiene la simulación de progreso
     */
    stopProgressSimulation() {
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }
    },
    
    /**
     * Actualiza la barra de progreso
     */
    updateProgress() {
        const percent = this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
        this.elements.progressFill.style.width = `${percent}%`;
        this.elements.currentTime.textContent = utils.formatDuration(this.currentTime);
    },
    
    /**
     * Salta a una posición específica
     */
    seek(time) {
        this.currentTime = Math.min(Math.max(0, time), this.duration);
        this.updateProgress();
    },
    
    /**
     * Canción anterior
     */
    previous() {
        ui.showToast('Canción anterior', 'info');
    },
    
    /**
     * Canción siguiente
     */
    next() {
        ui.showToast('Canción siguiente', 'info');
    },
    
    /**
     * Alterna modo aleatorio
     */
    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        this.elements.shuffleBtn?.classList.toggle('active', this.isShuffle);
        ui.showToast(this.isShuffle ? 'Modo aleatorio activado' : 'Modo aleatorio desactivado', 'info');
    },
    
    /**
     * Alterna modo repetición
     */
    toggleRepeat() {
        this.isRepeat = !this.isRepeat;
        this.elements.repeatBtn?.classList.toggle('active', this.isRepeat);
        ui.showToast(this.isRepeat ? 'Repetición activada' : 'Repetición desactivada', 'info');
    },
    
    /**
     * Alterna favorito
     */
    toggleFavorite() {
        this.elements.favBtn?.classList.toggle('active');
        const isFav = this.elements.favBtn?.classList.contains('active');
        ui.showToast(isFav ? 'Añadido a favoritos' : 'Eliminado de favoritos', 'success');
    },
    
    /**
     * Establece volumen
     */
    setVolume(value) {
        this.volume = Math.min(100, Math.max(0, value));
        this.elements.volumeFill.style.width = `${this.volume}%`;
    },
    
    /**
     * Alterna silencio
     */
    toggleMute() {
        ui.showToast('Silencio', 'info');
    }
};

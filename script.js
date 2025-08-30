// Clase principal de la aplicación
class RickMortyApp {
    constructor() {
        // Arreglo donde se guardan los personajes cargados de la API
        this.characters = [];

        // Página actual que se está mostrando (listado o detalle)
        this.currentPage = 'characters';

        // Inicializar la aplicación
        this.init();
    }

    // Método inicial de la aplicación
    async init() {
        // Cargar personajes desde la API
        await this.loadCharacters();

        // Configurar eventos (ej: botón volver)
        this.setupEventListeners();
    }

    // Método para obtener personajes de la API
    async loadCharacters() {
        try {
            // Hacer petición HTTP a la API de Rick and Morty
            const response = await fetch('https://rickandmortyapi.com/api/character');
            const data = await response.json();

            // Guardar los personajes en el arreglo
            this.characters = data.results;

            // Renderizar (mostrar) los personajes en pantalla
            this.renderCharacters();
        } catch (error) {
            // Si hay error, mostrarlo en consola y en la página
            console.error('Error loading characters:', error);
            document.getElementById('loading').textContent = 'Error al cargar los personajes';
        }
    }

    // Método para pintar los personajes en el grid
    renderCharacters() {
        const grid = document.getElementById('characters-grid');
        const loading = document.getElementById('loading');
        
        // Ocultar el texto de "Cargando"
        loading.style.display = 'none';
        
        // Crear el HTML de cada tarjeta con la información del personaje
        grid.innerHTML = this.characters.map(character => `
            <div class="character-card" data-id="${character.id}">
                <img src="${character.image}" alt="${character.name}">
                <h3>${character.name}</h3>
                <div class="character-info">
                    <span><strong>Estado:</strong> ${character.status}</span>
                    <span><strong>Especie:</strong> ${character.species}</span>
                    <span><strong>Género:</strong> ${character.gender}</span>
                    <span><strong>Ubicación:</strong> ${character.location.name}</span>
                </div>
            </div>
        `).join('');

        // Agregar evento de click a cada tarjeta para ver el detalle
        grid.querySelectorAll('.character-card').forEach(card => {
            card.addEventListener('click', () => {
                const characterId = card.dataset.id;
                this.showCharacterDetail(characterId);
            });
        });
    }

    // Mostrar detalle de un personaje específico
    async showCharacterDetail(characterId) {
        try {
            // Obtener datos del personaje desde la API
            const response = await fetch(`https://rickandmortyapi.com/api/character/${characterId}`);
            const character = await response.json();

            // Obtener los episodios en los que aparece el personaje
            const episodePromises = character.episode.map(episodeUrl => 
                fetch(episodeUrl).then(res => res.json())
            );
            const episodes = await Promise.all(episodePromises);

            // Renderizar el detalle del personaje con sus episodios
            this.renderCharacterDetail(character, episodes);

            // Cambiar de página (del listado al detalle)
            this.showPage('character-detail');
        } catch (error) {
            console.error('Error loading character detail:', error);
        }
    }

    // Pintar en pantalla la información del personaje y sus episodios
    renderCharacterDetail(character, episodes) {
        const detailContainer = document.getElementById('character-detail');
        
        detailContainer.innerHTML = `
            <img src="${character.image}" alt="${character.name}">
            <h2>${character.name}</h2>
            <div class="episodes-section">
                <h3>Episodios (${episodes.length})</h3>
                <div class="episodes-list">
                    ${episodes.map(episode => `
                        <div class="episode-item">
                            <strong>${episode.episode}</strong> - ${episode.name}
                            <br>
                            <small>Fecha: ${episode.air_date}</small>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Cambiar entre páginas (listado o detalle)
    showPage(pageId) {
        // Ocultar todas las páginas
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Mostrar solo la página indicada
        document.getElementById(`${pageId}-page`).classList.add('active');
        this.currentPage = pageId;
    }

    // Configurar eventos globales
    setupEventListeners() {
        // Botón de volver al listado de personajes
        document.getElementById('back-button').addEventListener('click', () => {
            this.showPage('characters');
        });
    }
}

// Ejecutar la aplicación cuando cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
    new RickMortyApp();
});

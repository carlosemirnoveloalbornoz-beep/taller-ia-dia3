// API Rick and Morty Character Database

const API_BASE = 'https://rickandmortyapi.com/api';
let allCharacters = [];
let filteredCharacters = [];
let currentPage = 1;
const itemsPerPage = 12;

// Elementos del DOM
const searchInput = document.getElementById('searchInput');
const filterStatus = document.getElementById('filterStatus');
const filterSpecies = document.getElementById('filterSpecies');
const clearFiltersBtn = document.getElementById('clearFilters');
const container = document.getElementById('charactersContainer');
const loadingEl = document.getElementById('loading');
const noResultsEl = document.getElementById('noResults');
const statsBar = document.getElementById('statsBar');
const modal = document.getElementById('modal');
const closeModalBtn = document.getElementById('closeModal');
const paginationEl = document.getElementById('pagination');

// Cargar personajes
async function loadCharacters() {
    loadingEl.style.display = 'block';
    container.innerHTML = '';
    noResultsEl.style.display = 'none';
    allCharacters = [];
    
    try {
        let page = 1;
        let hasNextPage = true;
        
        while (hasNextPage) {
            const response = await fetch(`${API_BASE}/character?page=${page}`);
            if (!response.ok) break;
            
            const data = await response.json();
            allCharacters.push(...data.results);
            
            hasNextPage = data.info.next !== null;
            page++;
        }
        
        console.log(`Cargados ${allCharacters.length} personajes`);
        populateSpeciesFilter();
        applyFilters();
        updateStats();
    } catch (err) {
        console.error('Error cargando personajes:', err);
        container.innerHTML = '<div class="no-results">Error al cargar los personajes</div>';
    } finally {
        loadingEl.style.display = 'none';
    }
}

// Llenar filtro de especies
function populateSpeciesFilter() {
    const species = new Set(allCharacters.map(c => c.species).filter(s => s));
    filterSpecies.innerHTML = '<option value="">Todas las Especies</option>';
    
    Array.from(species).sort().forEach(s => {
        const option = document.createElement('option');
        option.value = s;
        option.textContent = s;
        filterSpecies.appendChild(option);
    });
}

// Aplicar filtros
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const statusFilter = filterStatus.value;
    const speciesFilter = filterSpecies.value;
    
    filteredCharacters = allCharacters.filter(char => {
        const matchesSearch = char.name.toLowerCase().includes(searchTerm);
        const matchesStatus = !statusFilter || char.status === statusFilter;
        const matchesSpecies = !speciesFilter || char.species === speciesFilter;
        
        return matchesSearch && matchesStatus && matchesSpecies;
    });
    
    currentPage = 1;
    renderCharacters();
}

// Renderizar personajes
function renderCharacters() {
    container.innerHTML = '';
    noResultsEl.style.display = 'none';
    
    if (filteredCharacters.length === 0) {
        noResultsEl.style.display = 'block';
        paginationEl.innerHTML = '';
        return;
    }
    
    // Paginación
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageCharacters = filteredCharacters.slice(start, end);
    
    pageCharacters.forEach(char => {
        const card = createCharacterCard(char);
        container.appendChild(card);
    });
    
    renderPagination();
}

// Crear tarjeta de personaje
function createCharacterCard(char) {
    const card = document.createElement('div');
    card.className = 'character-card';
    
    const statusColor = {
        'Alive': 'status-alive',
        'Dead': 'status-dead',
        'unknown': 'status-unknown'
    }[char.status] || 'status-unknown';
    
    card.innerHTML = `
        <div class="character-image">
            <img src="${char.image}" alt="${char.name}" onerror="this.style.display='none'">
        </div>
        <div class="character-info">
            <div class="character-name">${char.name}</div>
            <div class="character-detail">
                <strong>Especie:</strong> ${char.species}
            </div>
            <div class="character-detail">
                <strong>Género:</strong> ${char.gender}
            </div>
            <div class="character-detail">
                <strong>Origen:</strong> ${char.origin?.name || 'Desconocido'}
            </div>
            <span class="status-badge ${statusColor}">● ${char.status}</span>
        </div>
    `;
    
    card.addEventListener('click', () => showModal(char));
    return card;
}

// Mostrar modal con detalles
async function showModal(char) {
    document.getElementById('modalName').textContent = char.name;
    document.getElementById('modalImage').innerHTML = `<img src="${char.image}" alt="${char.name}">`;
    
    const statusColor = {
        'Alive': 'status-alive',
        'Dead': 'status-dead',
        'unknown': 'status-unknown'
    }[char.status] || 'status-unknown';
    
    document.getElementById('modalBasicInfo').innerHTML = `
        <span class="status-badge ${statusColor}">● ${char.status}</span>
    `;
    
    const detailsHTML = `
        <div class="detail-group">
            <label>Especie</label>
            <p>${char.species}</p>
        </div>
        <div class="detail-group">
            <label>Género</label>
            <p>${char.gender}</p>
        </div>
        <div class="detail-group">
            <label>Tipo</label>
            <p>${char.type || 'No especificado'}</p>
        </div>
        <div class="detail-group">
            <label>Planeta de Origen</label>
            <p>${char.origin?.name || 'Desconocido'}</p>
        </div>
        <div class="detail-group">
            <label>Última Localización</label>
            <p>${char.location?.name || 'Desconocido'}</p>
        </div>
        <div class="detail-group">
            <label>Episodios de Aparición</label>
            <p>${char.episode.length} episodios</p>
        </div>
    `;
    
    document.getElementById('modalDetails').innerHTML = detailsHTML;
    
    // Cargar episodios
    if (char.episode.length > 0) {
        await loadEpisodes(char.episode);
    }
    
    modal.classList.add('active');
}

// Cargar detalles de episodios
async function loadEpisodes(episodeUrls) {
    const episodesSection = document.getElementById('episodesSection');
    const episodesList = document.getElementById('episodesList');
    
    try {
        const episodeIds = episodeUrls.map(url => url.split('/').pop());
        const ids = episodeIds.join(',');
        
        const response = await fetch(`${API_BASE}/episode/${ids}`);
        if (!response.ok) throw new Error('Error cargando episodios');
        
        let episodes = await response.json();
        if (!Array.isArray(episodes)) episodes = [episodes];
        
        episodesList.innerHTML = episodes
            .map(ep => `<div class="episode-tag" title="${ep.name}">${ep.episode}</div>`)
            .join('');
        
        episodesSection.style.display = 'block';
    } catch (err) {
        console.error('Error cargando episodios:', err);
        episodesSection.style.display = 'none';
    }
}

// Renderizar paginación
function renderPagination() {
    const totalPages = Math.ceil(filteredCharacters.length / itemsPerPage);
    paginationEl.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Botón anterior
    if (currentPage > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.textContent = '← Anterior';
        prevBtn.addEventListener('click', () => {
            currentPage--;
            renderCharacters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationEl.appendChild(prevBtn);
    }
    
    // Números de página
    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    
    if (endPage - startPage < maxButtons - 1) {
        startPage = Math.max(1, endPage - maxButtons + 1);
    }
    
    if (startPage > 1) {
        const firstBtn = document.createElement('button');
        firstBtn.textContent = '1';
        firstBtn.addEventListener('click', () => {
            currentPage = 1;
            renderCharacters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationEl.appendChild(firstBtn);
        
        if (startPage > 2) {
            const dots = document.createElement('span');
            dots.style.color = 'var(--accent)';
            dots.textContent = '...';
            paginationEl.appendChild(dots);
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.style.opacity = i === currentPage ? '1' : '0.6';
        btn.style.borderColor = i === currentPage ? 'var(--accent)' : 'var(--primary)';
        btn.addEventListener('click', () => {
            currentPage = i;
            renderCharacters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationEl.appendChild(btn);
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const dots = document.createElement('span');
            dots.style.color = 'var(--accent)';
            dots.textContent = '...';
            paginationEl.appendChild(dots);
        }
        
        const lastBtn = document.createElement('button');
        lastBtn.textContent = totalPages;
        lastBtn.addEventListener('click', () => {
            currentPage = totalPages;
            renderCharacters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationEl.appendChild(lastBtn);
    }
    
    // Botón siguiente
    if (currentPage < totalPages) {
        const nextBtn = document.createElement('button');
        nextBtn.textContent = 'Siguiente →';
        nextBtn.addEventListener('click', () => {
            currentPage++;
            renderCharacters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationEl.appendChild(nextBtn);
    }
    
    // Info de página
    const info = document.createElement('div');
    info.className = 'page-info';
    info.textContent = `Página ${currentPage} de ${totalPages}`;
    paginationEl.appendChild(info);
}

// Actualizar estadísticas
function updateStats() {
    const alive = allCharacters.filter(c => c.status === 'Alive').length;
    const dead = allCharacters.filter(c => c.status === 'Dead').length;
    const unknown = allCharacters.filter(c => c.status === 'unknown').length;
    const species = new Set(allCharacters.map(c => c.species)).size;
    
    statsBar.innerHTML = `
        <div class="stat-card">
            <strong>${allCharacters.length}</strong>
            <span>Total de Personajes</span>
        </div>
        <div class="stat-card">
            <strong>${alive}</strong>
            <span>Vivos 🟢</span>
        </div>
        <div class="stat-card">
            <strong>${dead}</strong>
            <span>Muertos 💀</span>
        </div>
        <div class="stat-card">
            <strong>${unknown}</strong>
            <span>Desconocido ❓</span>
        </div>
        <div class="stat-card">
            <strong>${species}</strong>
            <span>Especies Únicas</span>
        </div>
    `;
}

// Event listeners
searchInput.addEventListener('input', applyFilters);
filterStatus.addEventListener('change', applyFilters);
filterSpecies.addEventListener('change', applyFilters);
clearFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    filterStatus.value = '';
    filterSpecies.value = '';
    applyFilters();
});

closeModalBtn.addEventListener('click', () => {
    modal.classList.remove('active');
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
    }
});

// Cargar datos al iniciar
document.addEventListener('DOMContentLoaded', loadCharacters);

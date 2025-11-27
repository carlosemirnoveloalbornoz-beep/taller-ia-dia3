// Versión Pokédex para navegador de la función que obtiene datos de la PokeAPI

const typeColors = {
    normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030',
    grass: '#78C850', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0',
    ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
    rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848',
    steel: '#B8B8D0', fairy: '#EE99AC'
};

async function obtenerPokemonApiWeb(nombrePokemon) {
    const cardEl = document.getElementById('card');
    const nombreEl = document.getElementById('nombre');
    const idEl = document.getElementById('id-badge');
    const spriteEl = document.getElementById('sprite');
    const typesEl = document.getElementById('types');
    const alturaEl = document.getElementById('altura');
    const pesoEl = document.getElementById('peso');
    const expEl = document.getElementById('exp');
    const habilidadesEl = document.getElementById('habilidades');
    const movimientosEl = document.getElementById('movimientos');
    const movimientosSecEl = document.getElementById('movimientos-section');
    const evolucionesEl = document.getElementById('chain');
    const evolucionesSecEl = document.getElementById('evoluciones-section');
    
    if (!nombrePokemon || !nombrePokemon.trim()) {
        cardEl.classList.remove('active');
        return null;
    }

    const nombre = nombrePokemon.trim().toLowerCase();
    const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(nombre)}`;
    
    spriteEl.innerHTML = '<span style="color:rgba(255,214,10,0.5);font-size:48px">⏳</span>';
    cardEl.classList.add('active');

    try {
        const resp = await fetch(url);
        if (!resp.ok) {
            if (resp.status === 404) {
                nombreEl.textContent = 'No encontrado';
                spriteEl.innerHTML = '<span style="color:rgba(255,214,10,0.5);font-size:48px">❌</span>';
                return null;
            }
            throw new Error(`${resp.status} ${resp.statusText}`);
        }

        const datos = await resp.json();
        
        // Actualizar nombre e ID
        nombreEl.textContent = datos.name;
        idEl.textContent = `#${datos.id.toString().padStart(3, '0')}`;

        // Mostrar imagen
        const spriteUrl = datos.sprites?.other?.['official-artwork']?.front_default || 
                          datos.sprites?.front_default || '';
        if (spriteUrl) {
            spriteEl.innerHTML = `<img src="${spriteUrl}" alt="${datos.name}">`;
        } else {
            spriteEl.innerHTML = '<span style="color:rgba(255,214,10,0.5);font-size:48px">🎨</span>';
        }

        // Mostrar tipos con colores
        typesEl.innerHTML = datos.types.map(t => {
            const typeName = t.type.name;
            const color = typeColors[typeName] || '#999';
            return `<div class="type-badge" style="background:${color}">${typeName}</div>`;
        }).join('');

        // Mostrar estadísticas
        alturaEl.textContent = `${datos.height / 10} m`;
        pesoEl.textContent = `${datos.weight / 10} kg`;
        expEl.textContent = datos.base_experience || '—';

        // Mostrar habilidades
        const abilities = datos.abilities.map(a => a.ability.name).join(', ');
        habilidadesEl.textContent = abilities || '—';

        // Mostrar estadísticas base
        const stats = datos.stats;
        const maxStat = 255;
        
        stats.forEach(stat => {
            const statName = stat.stat.name;
            const statValue = stat.base_stat;
            const percentage = (statValue / maxStat) * 100;
            
            if (statName === 'hp') {
                document.getElementById('hp-val').textContent = statValue;
                document.getElementById('hp-bar').style.setProperty('--value', percentage + '%');
            } else if (statName === 'attack') {
                document.getElementById('ataque-val').textContent = statValue;
                document.getElementById('ataque-bar').style.setProperty('--value', percentage + '%');
            } else if (statName === 'defense') {
                document.getElementById('defensa-val').textContent = statValue;
                document.getElementById('defensa-bar').style.setProperty('--value', percentage + '%');
            } else if (statName === 'sp-atk') {
                document.getElementById('ataque-esp-val').textContent = statValue;
                document.getElementById('ataque-esp-bar').style.setProperty('--value', percentage + '%');
            } else if (statName === 'sp-def') {
                document.getElementById('defensa-esp-val').textContent = statValue;
                document.getElementById('defensa-esp-bar').style.setProperty('--value', percentage + '%');
            } else if (statName === 'speed') {
                document.getElementById('velocidad-val').textContent = statValue;
                document.getElementById('velocidad-bar').style.setProperty('--value', percentage + '%');
            }
        });

        // Obtener movimientos iniciales
        const movimientos = datos.moves
            .filter(m => m.version_group_details.some(vgd => vgd.move_learn_method.name === 'level-up' && vgd.level_learned_at === 1))
            .map(m => m.move.name)
            .slice(0, 4);
        
        if (movimientos.length > 0) {
            movimientosEl.textContent = movimientos.map(m => m.charAt(0).toUpperCase() + m.slice(1).replace('-', ' ')).join(', ');
            movimientosSecEl.style.display = 'block';
        } else {
            movimientosSecEl.style.display = 'none';
        }

        // Obtener cadena evolutiva
        try {
            const speciesResp = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${datos.id}`);
            if (speciesResp.ok) {
                const speciesData = await speciesResp.json();
                const chainResp = await fetch(speciesData.evolution_chain.url);
                if (chainResp.ok) {
                    const chainData = await chainResp.json();
                    const chain = obtenerCadenaEvolutiva(chainData.chain);
                    if (chain.length > 1) {
                        evolucionesEl.innerHTML = chain.map((name, idx) => {
                            let html = `<div class="evolution-badge">${name}</div>`;
                            if (idx < chain.length - 1) html += '<div class="evolution-arrow">→</div>';
                            return html;
                        }).join('');
                        evolucionesSecEl.style.display = 'block';
                    } else {
                        evolucionesSecEl.style.display = 'none';
                    }
                }
            }
        } catch (e) {
            evolucionesSecEl.style.display = 'none';
        }

        return datos;
    } catch (err) {
        nombreEl.textContent = 'Error';
        spriteEl.innerHTML = '<span style="color:rgba(255,214,10,0.5);font-size:48px">⚠️</span>';
        return null;
    }
}

function obtenerCadenaEvolutiva(chain, evolutions = []) {
    evolutions.push(chain.species.name);
    if (chain.evolves_to && chain.evolves_to.length > 0) {
        obtenerCadenaEvolutiva(chain.evolves_to[0], evolutions);
    }
    return evolutions;
}

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('pokemon');
    const btn = document.getElementById('btn-buscar');

    btn.addEventListener('click', () => {
        obtenerPokemonApiWeb(input.value);
    });

    input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
            ev.preventDefault();
            obtenerPokemonApiWeb(input.value);
        }
    });

    const params = new URLSearchParams(location.search);
    if (params.has('q')) {
        input.value = params.get('q');
        obtenerPokemonApiWeb(input.value);
    }
});

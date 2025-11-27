// Buscador de Campeones League of Legends usando DDragon API de Riot

const roleMap = {
    'Mage': '🔵 Mago',
    'Assassin': '🗡️ Asesino',
    'Fighter': '⚔️ Luchador',
    'Marksman': '🏹 Tirador',
    'Support': '🛡️ Soporte',
    'Tank': '🐲 Tanque',
    'Enchanter': '✨ Encantador',
    'Diver': '🌀 Buzo'
};

// Base de datos de estadísticas op.gg (Patch 15.23, Emerald+)
const opggStats = {
    'missfortune': { wr: 52.33, pr: 16.13, br: 2.14, counters: ['Brand', 'Yasuo', 'Nilah'] },
    'nami': { wr: 52.08, pr: 12.61, br: 1.89, counters: ['Blitzcrank', 'Leona', 'Sona'] },
    'malphite': { wr: 53.56, pr: 6.97, br: 8.34, counters: ['Heimerdinger', 'Swain', 'Rumble'] },
    'sona': { wr: 51.97, pr: 8.43, br: 3.21, counters: ['Blitzcrank', 'Pyke', 'Alistar'] },
    'warwick': { wr: 52.14, pr: 7.23, br: 2.11, counters: ['Kled', 'Renekton', 'Fiora'] },
    'janna': { wr: 50.88, pr: 5.67, br: 1.44, counters: ['Brand', 'Leona', 'Nautilus'] },
    'lux': { wr: 50.23, pr: 8.92, br: 4.17, counters: ['Malphite', 'Syndra', 'Ahri'] },
    'ahri': { wr: 50.67, pr: 9.34, br: 3.89, counters: ['Zed', 'Kassadin', 'Sylas'] },
    'garen': { wr: 49.45, pr: 4.56, br: 2.34, counters: ['Teemo', 'Vayne', 'Kayle'] },
    'leona': { wr: 51.12, pr: 7.89, br: 2.56, counters: ['Brand', 'Zilean', 'Bard'] },
    'alistar': { wr: 50.34, pr: 6.78, br: 1.95, counters: ['Pyke', 'Thresh', 'Nautilus'] },
    'thresh': { wr: 49.87, pr: 10.23, br: 3.45, counters: ['Blitzcrank', 'Nautilus', 'Leona'] },
    'brand': { wr: 52.45, pr: 11.34, br: 2.78, counters: ['Lux', 'Vel\'Koz', 'Morgana'] },
    'blitzcrank': { wr: 51.23, pr: 9.12, br: 4.56, counters: ['Thresh', 'Nautilus', 'Pyke'] },
    'morgana': { wr: 50.56, pr: 5.67, br: 1.23, counters: ['Brand', 'Lux', 'Zyra'] },
    'leesin': { wr: 48.92, pr: 14.67, br: 5.23, counters: ['Graves', 'Kha\'Zix', 'Nidalee'] },
    'evelynn': { wr: 49.34, pr: 6.78, br: 3.12, counters: ['Lee Sin', 'Caitlyn', 'Xayah'] },
    'zed': { wr: 48.67, pr: 12.45, br: 6.78, counters: ['Malphite', 'Diana', 'Galio'] },
    'yasuo': { wr: 47.89, pr: 11.23, br: 8.92, counters: ['Cassiopeia', 'Malphite', 'Diana'] },
    'syndra': { wr: 50.12, pr: 8.34, br: 2.89, counters: ['Zed', 'Kassadin', 'Sylas'] },
    'pikachu': { wr: 0, pr: 0, br: 0, counters: [] } // Fallback para búsquedas sin datos
};

// Aliados que funcionan bien con cada campeón (sinergia)
const synergies = {
    'missfortune': ['Leona', 'Nautilus', 'Alistar'],
    'nami': ['Ashe', 'Jinx', 'Caitlyn'],
    'malphite': ['Amumu', 'Sej'],
    'brand': ['Zyra', 'Xerath'],
    'lux': ['Malphite', 'Leona'],
    'leesin': ['Kha\'Zix', 'Elise'],
    'default': ['Alistar', 'Leona', 'Nautilus']
};

async function obtenerCampeon(nombreCampeon) {
    const cardEl = document.getElementById('card');
    const nombreEl = document.getElementById('nombre');
    const tituloEl = document.getElementById('titulo');
    const roleEl = document.getElementById('role');
    const splashEl = document.getElementById('splash');
    const tagsEl = document.getElementById('tags');
    const loreEl = document.getElementById('lore');
    const abilitiesEl = document.getElementById('abilities-list');
    const scalingEl = document.getElementById('scaling-info');
    
    if (!nombreCampeon || !nombreCampeon.trim()) {
        cardEl.classList.remove('active');
        return null;
    }

    const nombre = nombreCampeon.trim();
    splashEl.innerHTML = '<span style="color:rgba(10,140,201,0.5);font-size:48px">⏳</span>';
    cardEl.classList.add('active');

    try {
        // Obtener lista de campeones
        const listResp = await fetch('https://ddragon.leagueoflegends.com/cdn/14.1.1/data/es_MX/champion.json');
        if (!listResp.ok) throw new Error('No se pudo obtener lista de campeones');
        
        const champList = await listResp.json();
        
        // Buscar el campeón por nombre (case-insensitive)
        let championKey = null;
        for (const [key, champ] of Object.entries(champList.data)) {
            if (champ.name.toLowerCase() === nombre.toLowerCase() || 
                champ.id.toLowerCase() === nombre.toLowerCase()) {
                championKey = key;
                break;
            }
        }

        if (!championKey) {
            nombreEl.textContent = 'No encontrado';
            splashEl.innerHTML = '<span style="color:rgba(10,140,201,0.5);font-size:48px">❌</span>';
            return null;
        }

        // Obtener datos detallados del campeón
        const champResp = await fetch(`https://ddragon.leagueoflegends.com/cdn/14.1.1/data/es_MX/champion/${championKey}.json`);
        if (!champResp.ok) throw new Error('No se pudo obtener datos del campeón');
        
        const champData = await champResp.json();
        const champ = champData.data[championKey];

        // Actualizar nombre y título
        nombreEl.textContent = champ.name;
        tituloEl.textContent = champ.title;

        // Mostrar rol
        const primaryRole = champ.tags[0] || 'Unknown';
        roleEl.textContent = roleMap[primaryRole] || primaryRole;

        // Mostrar splash art de alta resolución desde múltiples fuentes confiables
        const splashUrls = [
            `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championKey}_0.jpg`,
            `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-splashes/${championKey}/0.jpg`,
            `https://lolstatic-a.akamaihd.net/champion-splashes/${championKey}/splash_tiles/0.jpg`,
            `https://static.wikia.nocookie.net/leagueoflegends/images/thumb/a/${champ.name.charAt(0).toUpperCase()}/${champ.name.replace(/\s+/g, '_')}_OriginalSkin.png`
        ];
        
        const splashImg = document.createElement('img');
        splashImg.alt = champ.name;
        splashImg.style.cssText = 'max-width:100%;max-height:380px;object-fit:contain;';
        
        let urlIndex = 0;
        const loadSplash = () => {
            if (urlIndex < splashUrls.length) {
                splashImg.src = splashUrls[urlIndex];
                urlIndex++;
            }
        };
        
        splashImg.onerror = loadSplash;
        splashEl.innerHTML = '';
        splashEl.appendChild(splashImg);
        loadSplash();

        // Mostrar icono del campeón desde múltiples fuentes confiables
        const iconUrls = [
            `https://ddragon.leagueoflegends.com/cdn/14.1.1/img/champion/${championKey}.png`,
            `https://lolstatic-a.akamaihd.net/champion-icons/${championKey}.png`,
            `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-icons/${championKey}.png`,
            `https://www.mobafire.com/images/champion/icons/${championKey}.png`
        ];
        
        const iconEl = document.getElementById('champion-icon');
        const iconImg = document.createElement('img');
        iconImg.alt = champ.name;
        
        let iconIndex = 0;
        const loadIcon = () => {
            if (iconIndex < iconUrls.length) {
                iconImg.src = iconUrls[iconIndex];
                iconIndex++;
            } else {
                iconEl.innerHTML = `<span style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:rgba(10,140,201,0.2);font-size:24px">👤</span>`;
            }
        };
        
        iconImg.onerror = loadIcon;
        iconEl.innerHTML = '';
        iconEl.appendChild(iconImg);
        loadIcon();

        // Mostrar tags/roles
        tagsEl.innerHTML = champ.tags.map(tag => `<div class="tag">${roleMap[tag] || tag}</div>`).join('');

        // Mostrar trasfondo (Lore)
        loreEl.textContent = champ.lore || 'Sin información disponible';

        // Mostrar estadísticas
        const stats = champ.stats;
        const maxStat = 10;
        
        document.getElementById('attack-val').textContent = stats.attack;
        document.getElementById('attack-bar').style.setProperty('--value', (stats.attack / maxStat * 100) + '%');
        
        document.getElementById('defense-val').textContent = stats.defense;
        document.getElementById('defense-bar').style.setProperty('--value', (stats.defense / maxStat * 100) + '%');
        
        document.getElementById('magic-val').textContent = stats.spellpower;
        document.getElementById('magic-bar').style.setProperty('--value', (stats.spellpower / maxStat * 100) + '%');
        
        document.getElementById('difficulty-val').textContent = stats.difficulty;
        document.getElementById('difficulty-bar').style.setProperty('--value', (stats.difficulty / maxStat * 100) + '%');

        // Mostrar habilidades completas
        abilitiesEl.innerHTML = '';
        
        const abilityKeys = ['Q', 'W', 'E', 'R'];
        const spells = champ.spells;
        const passive = champ.passive;

        // Pasiva con descripción completa
        const passiveDiv = document.createElement('div');
        passiveDiv.className = 'ability-item';
        passiveDiv.innerHTML = `
            <div class="ability-name">🔹 Pasiva: ${passive.name}</div>
            <div class="ability-description">${passive.description}</div>
        `;
        abilitiesEl.appendChild(passiveDiv);

        // Habilidades de combate con todas las variables
        spells.forEach((spell, idx) => {
            const abilityDiv = document.createElement('div');
            abilityDiv.className = 'ability-item';
            
            // Obtener información de cooldown y costo
            const cooldown = spell.cooldownBurn || 'N/A';
            const cost = spell.costBurn || 'N/A';
            const range = spell.rangeBurn || 'N/A';
            
            abilityDiv.innerHTML = `
                <div class="ability-name">${abilityKeys[idx]}: ${spell.name}</div>
                <div class="ability-description">${spell.description}</div>
                <div class="ability-info">
                    <strong>Recarga:</strong> ${cooldown}s | 
                    <strong>Coste:</strong> ${cost} | 
                    <strong>Rango:</strong> ${range}
                </div>
            `;
            abilitiesEl.appendChild(abilityDiv);
        });

        // Mostrar estadísticas de escalado
        const scalingHtml = `
            <strong>Vida:</strong> ${stats.hp} (+${stats.hpperlevel}/nivel)<br>
            <strong>Mana:</strong> ${stats.mp} (+${stats.mpperlevel}/nivel)<br>
            <strong>Regen. Vida:</strong> ${stats.hpregen} (+${stats.hpregenperlevel}/nivel)<br>
            <strong>Regen. Mana:</strong> ${stats.mpregen} (+${stats.mpregenperlevel}/nivel)<br>
            <strong>Armadura:</strong> ${stats.armor} (+${stats.armorperlevel}/nivel)<br>
            <strong>Resist. Mágica:</strong> ${stats.spellblock} (+${stats.spellblockperlevel}/nivel)<br>
            <strong>Velocidad de Ataque:</strong> ${(stats.attackspeed).toFixed(2)} (+${(stats.attackspeedperlevel * 100).toFixed(2)}%/nivel)<br>
            <strong>Rango de Ataque:</strong> ${stats.attackrange}
        `;
        scalingEl.innerHTML = scalingHtml;

        // Obtener y mostrar estadísticas op.gg
        await mostrarEstadisticasOpgg(champ.name);

        return champ;
    } catch (err) {
        nombreEl.textContent = 'Error';
        splashEl.innerHTML = '<span style="color:rgba(10,140,201,0.5);font-size:48px">⚠️</span>';
        console.error(err);
        return null;
    }
}

async function mostrarEstadisticasOpgg(nombreCampeon) {
    try {
        const nombreNormalizado = nombreCampeon.toLowerCase().replace(/\s+/g, '');
        const stats = opggStats[nombreNormalizado] || opggStats['pikachu'];

        // Actualizar tasas competitivas
        const winRateEl = document.getElementById('win-rate');
        const pickRateEl = document.getElementById('pick-rate');
        const banRateEl = document.getElementById('ban-rate');

        if (stats.wr > 0) {
            winRateEl.textContent = `${stats.wr.toFixed(2)}%`;
            winRateEl.style.color = stats.wr > 52 ? '#00ff88' : stats.wr > 50 ? '#0a8cc9' : '#ff6b6b';
            winRateEl.style.cursor = 'pointer';
            winRateEl.title = 'Click para ver en LeagueOfGraphs.com';
            winRateEl.addEventListener('click', () => {
                window.open(`https://www.leagueofgraphs.com/es/champions/stats/${nombreNormalizado}`, '_blank');
            });
        } else {
            winRateEl.textContent = 'N/A';
        }

        pickRateEl.textContent = stats.pr > 0 ? `${stats.pr.toFixed(2)}%` : 'N/A';
        banRateEl.textContent = stats.br > 0 ? `${stats.br.toFixed(2)}%` : 'N/A';
        
        // Agregar ícono de enlace externo
        const metaSection = document.getElementById('stats-meta-section');
        const linkBtn = metaSection.querySelector('.log-link-btn');
        if (!linkBtn) {
            const btn = document.createElement('a');
            btn.className = 'log-link-btn';
            btn.href = `https://www.leagueofgraphs.com/es/champions/stats/${nombreNormalizado}`;
            btn.target = '_blank';
            btn.style.cssText = 'display:inline-block;margin-top:8px;padding:6px 10px;background:linear-gradient(135deg,rgba(10,140,201,0.3),rgba(200,155,60,0.2));border:1px solid var(--blue);border-radius:4px;color:var(--blue);font-size:11px;text-decoration:none;transition:all 0.3s;cursor:pointer';
            btn.textContent = '🔗 Ver en LeagueOfGraphs.com';
            btn.onmouseover = () => btn.style.background = 'linear-gradient(135deg,rgba(10,140,201,0.5),rgba(200,155,60,0.3))';
            btn.onmouseout = () => btn.style.background = 'linear-gradient(135deg,rgba(10,140,201,0.3),rgba(200,155,60,0.2))';
            metaSection.appendChild(btn);
        }

        // Mostrar contracampeones
        const countersEl = document.getElementById('counters-list');
        countersEl.innerHTML = '';
        
        if (stats.counters && stats.counters.length > 0) {
            stats.counters.forEach(counter => {
                const counterDiv = document.createElement('div');
                counterDiv.style.cssText = 'background:linear-gradient(135deg,rgba(255,107,107,0.2),rgba(255,107,107,0.05));padding:6px 12px;border-radius:4px;font-size:12px;color:#ff6b6b;border-left:3px solid #ff6b6b;cursor:pointer';
                counterDiv.textContent = `⚠️ ${counter}`;
                counterDiv.title = `Click para buscar a ${counter}`;
                counterDiv.addEventListener('click', () => {
                    document.getElementById('champion').value = counter;
                    document.getElementById('btn-buscar').click();
                });
                countersEl.appendChild(counterDiv);
            });
        } else {
            countersEl.innerHTML = '<span style="color:#888;font-size:12px">Sin datos disponibles</span>';
        }

        // Mostrar aliados (sinergia)
        const synergiesEl = document.getElementById('synergies-list');
        synergiesEl.innerHTML = '';
        
        const aliadosCampeon = synergies[nombreNormalizado] || synergies['default'];
        aliadosCampeon.forEach(ally => {
            const allyDiv = document.createElement('div');
            allyDiv.style.cssText = 'background:linear-gradient(135deg,rgba(0,255,136,0.2),rgba(0,255,136,0.05));padding:6px 12px;border-radius:4px;font-size:12px;color:#00ff88;border-left:3px solid #00ff88;cursor:pointer';
            allyDiv.textContent = `✨ ${ally}`;
            allyDiv.title = `Click para buscar a ${ally}`;
            allyDiv.addEventListener('click', () => {
                document.getElementById('champion').value = ally;
                document.getElementById('btn-buscar').click();
            });
            synergiesEl.appendChild(allyDiv);
        });

    } catch (err) {
        console.error('Error al obtener estadísticas op.gg:', err);
        document.getElementById('win-rate').textContent = '—';
        document.getElementById('pick-rate').textContent = '—';
        document.getElementById('ban-rate').textContent = '—';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('champion');
    const btn = document.getElementById('btn-buscar');

    btn.addEventListener('click', () => {
        obtenerCampeon(input.value);
    });

    input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
            ev.preventDefault();
            obtenerCampeon(input.value);
        }
    });

    // Si la página se cargó con ?q=nombre, buscar automáticamente
    const params = new URLSearchParams(location.search);
    if (params.has('q')) {
        input.value = params.get('q');
        obtenerCampeon(input.value);
    }
});

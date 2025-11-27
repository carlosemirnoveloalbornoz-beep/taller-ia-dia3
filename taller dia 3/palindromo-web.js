// Lógica para validar palíndromos en el navegador
function esPalindromo(palabra) {
    if (typeof palabra !== 'string') return false;
    // Convertir a minúsculas y eliminar espacios
    const limpia = palabra.toLowerCase().replace(/\s/g, '');
    // Comparar con su reverso
    const reversa = limpia.split('').reverse().join('');
    return limpia === reversa;
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('pal-form');
    const input = document.getElementById('palabra');
    const resultado = document.getElementById('resultado');
    const btnLimpiar = document.getElementById('btn-limpiar');

    form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const txt = input.value || '';
        if (txt.trim() === '') {
            resultado.style.display = '';
            resultado.className = 'result bad';
            resultado.textContent = 'Ingresa una palabra o frase para validar.';
            return;
        }

        const ok = esPalindromo(txt);
        resultado.style.display = '';
        if (ok) {
            resultado.className = 'result ok';
            resultado.textContent = `"${txt}" es un palíndromo ✓`;
        } else {
            resultado.className = 'result bad';
            resultado.textContent = `"${txt}" NO es un palíndromo ✗`;
        }
        input.focus();
        input.select();
    });

    btnLimpiar.addEventListener('click', () => {
        input.value = '';
        resultado.style.display = 'none';
        input.focus();
    });
});

// Exportar para consola (opcional)
window.esPalindromo = esPalindromo;

const readline = require('readline');

function esPalindromo(palabra) {
    // Convertir a minúsculas y eliminar espacios
    const limpia = palabra.toLowerCase().replace(/\s/g, '');
    
    // Comparar con su reverso
    const reversa = limpia.split('').reverse().join('');
    
    return limpia === reversa;
}

// Recibir entrada del usuario
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Ingresa una palabra: ', (palabra) => {
    if (esPalindromo(palabra)) {
        console.log(`"${palabra}" es un palíndromo ✓`);
    } else {
        console.log(`"${palabra}" NO es un palíndromo ✗`);
    }
    rl.close();
});
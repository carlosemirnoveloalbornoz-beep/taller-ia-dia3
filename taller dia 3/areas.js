const readline = require('readline');

// /c:/Users/carlo/OneDrive/Documentos/taller dia 3/areas.js
// Programa en Node.js que usa herencia para calcular áreas pidiendo valores al usuario.


class Shape {
    constructor(name) { this.name = name; }
    area() { throw new Error('area() debe implementarse en la subclase'); }
}

class Rectangle extends Shape {
    constructor(width, height) { super('Rectángulo'); this.width = width; this.height = height; }
    area() { return this.width * this.height; }
}

class Circle extends Shape {
    constructor(radius) { super('Círculo'); this.radius = radius; }
    area() { return Math.PI * this.radius * this.radius; }
}

class Triangle extends Shape {
    constructor(base, height) { super('Triángulo'); this.base = base; this.height = height; }
    area() { return (this.base * this.height) / 2; }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// Mensaje de inicio para depuración rápida
console.log('Script arrancó. Ejecuta `node areas.js` desde PowerShell y responde a los prompts.');

const ask = (q) => new Promise(resolve => rl.question(q, answer => resolve(answer)));

const readNumber = async (prompt) => {
    while (true) {
        const input = (await ask(prompt)).replace(',', '.').trim();
        const n = parseFloat(input);
        if (!isNaN(n) && isFinite(n) && n >= 0) return n;
        console.log('Valor inválido. Ingresa un número no negativo.');
    }
};

async function calcularAreaOpcion(opcion) {
    switch (opcion) {
        case '1': {
            const w = await readNumber('Ancho del rectángulo: ');
            const h = await readNumber('Alto del rectángulo: ');
            const r = new Rectangle(w, h);
            console.log(`${r.name} -> área = ${r.area()}\n`);
            break;
        }
        case '2': {
            const rad = await readNumber('Radio del círculo: ');
            const c = new Circle(rad);
            console.log(`${c.name} -> área = ${c.area().toFixed(4)}\n`);
            break;
        }
        case '3': {
            const b = await readNumber('Base del triángulo: ');
            const h = await readNumber('Altura del triángulo: ');
            const t = new Triangle(b, h);
            console.log(`${t.name} -> área = ${t.area()}\n`);
            break;
        }
        default:
            console.log('Opción no válida.\n');
    }
}

async function main() {
    console.log('Calculadora de áreas (con herencia)\n');
    while (true) {
        console.log('Elige una opción:');
        console.log('1) Rectángulo');
        console.log('2) Círculo');
        console.log('3) Triángulo');
        console.log('4) Salir');
        const opt = (await ask('Opción: ')).trim();
        if (opt === '4' || opt.toLowerCase() === 'salir') break;
        await calcularAreaOpcion(opt);
    }
    console.log('Hasta luego.');
    rl.close();
}

// Manejo de Ctrl+C para cerrar readline y salir limpio
process.on('SIGINT', () => {
    console.log('\nInterrumpido por el usuario. Saliendo...');
    try { rl.close(); } catch (e) {}
    process.exit(0);
});

main().catch(err => { console.error(err); try { rl.close(); } catch (e) {} });
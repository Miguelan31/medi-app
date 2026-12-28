import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

/** Falla si el JavaScript que se carga al abrir la app supera el límite. */
const LIMITE_KB = 100;
const html = readFileSync('dist/index.html', 'utf8');
const archivos = [...html.matchAll(/(?:src|href)="[^"]*?(assets\/[^"]+\.js)"/g)].map((m) => m[1] ?? '');
const kb = archivos.reduce((s, a) => s + gzipSync(readFileSync(`dist/${a}`)).length, 0) / 1024;
console.log(`JavaScript inicial: ${kb.toFixed(1)} KB comprimidos (límite ${LIMITE_KB}).`);
if (!archivos.length || kb > LIMITE_KB) process.exitCode = 1;

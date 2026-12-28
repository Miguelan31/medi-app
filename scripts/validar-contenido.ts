import { readFileSync } from 'node:fs';
import { leerFuentes, leerLecciones, leerTemarios } from './lecciones.ts';
import { validar } from './reglas.ts';

const lecciones = leerLecciones('content');
const temario = leerTemarios('content');
const { errores, avisos } = validar(lecciones, temario, leerFuentes(readFileSync('docs/fuentes.md', 'utf8')));

for (const aviso of avisos) console.warn(`Aviso  ${aviso}`);
for (const error of errores) console.error(`Error  ${error}`);
const verificadas = lecciones.filter((l) => l.campos.estado === 'verificado').length;
console.log(`${temario.length} previstas, ${lecciones.length} escritas (${verificadas} verificadas), ${errores.length} errores, ${avisos.length} avisos.`);
if (errores.length) process.exitCode = 1;

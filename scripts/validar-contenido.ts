import { readFileSync } from 'node:fs';
import { cargarCobertura } from './cobertura.ts';
import { leerFuentes, leerLecciones, leerTemarios } from './lecciones.ts';
import { validar } from './reglas.ts';

const lecciones = leerLecciones('content');
const puntos = cargarCobertura();
const temario = leerTemarios('content');
const { errores, avisos } = validar(lecciones, temario, leerFuentes(readFileSync('docs/fuentes.md', 'utf8')), new Date(), puntos);

for (const aviso of avisos) console.warn(`Aviso  ${aviso}`);
for (const error of errores) console.error(`Error  ${error}`);
const verificadas = lecciones.filter((l) => l.campos.estado === 'verificado').length;
console.log(`${temario.length} previstas, ${lecciones.length} escritas (${verificadas} verificadas), ${puntos.filter((p) => p.estado === 'Verificado').length} de ${puntos.length} puntos cubiertos, ${errores.length} errores, ${avisos.length} avisos.`);
if (errores.length) process.exitCode = 1;

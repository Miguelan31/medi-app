import { readFileSync } from 'node:fs';
import { cargarCobertura } from './cobertura.ts';
import { leerFuentes, leerLecciones, leerTemarios } from './lecciones.ts';
import { validar } from './reglas.ts';
import { VERSIONES } from './reglas-practica.ts';
import { versionesDe } from '../src/data/versiones.ts';
import type { PreguntaPractica } from '../src/data/practica.ts';

const lecciones = leerLecciones('content');
const puntos = cargarCobertura();
const temario = leerTemarios('content');
const { errores, avisos } = validar(lecciones, temario, leerFuentes(readFileSync('docs/fuentes.md', 'utf8')), new Date(), puntos);

for (const aviso of avisos) console.warn(`Aviso  ${aviso}`);
for (const error of errores) console.error(`Error  ${error}`);
const verificadas = lecciones.filter((l) => l.campos.estado === 'verificado').length;
console.log(`${temario.length} previstas, ${lecciones.length} escritas (${verificadas} verificadas), ${puntos.filter((p) => p.estado === 'Verificado').length} de ${puntos.length} puntos cubiertos, ${errores.length} errores, ${avisos.length} avisos.`);
const bancos = errores.length ? [] : lecciones.map((l) => ({ id: l.campos.id, preguntas: (l.practica as { preguntas?: PreguntaPractica[] } | null)?.preguntas ?? [] }));
const conVersiones = (ps: PreguntaPractica[]): number => ps.filter((p) => versionesDe(p).length >= VERSIONES).length;
const faltan = bancos.filter((b) => conVersiones(b.preguntas) < b.preguntas.length).map((b) => b.id);
if (bancos.length) console.log(`Preguntas de Práctica con ${VERSIONES} versiones: ${conVersiones(bancos.flatMap((b) => b.preguntas))} de ${bancos.flatMap((b) => b.preguntas).length}.${faltan.length ? ` Faltan en: ${faltan.join(', ')}.` : ''}`);
if (errores.length) process.exitCode = 1;

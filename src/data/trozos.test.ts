import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Bloque } from './leccion.ts';
import { avisoClinico, conDosPuntos, conPunto, trozos } from './trozos.ts';

const parrafo: Bloque = { tipo: 'parrafo', texto: ['Texto.'] };
const dibujo: Bloque = { tipo: 'ilustracion', svg: '', pie: '' };
const subtitulo = (texto: string): Bloque => ({ tipo: 'subtitulo', id: texto, texto });

test('cada subtítulo y cada segundo dibujo empiezan un trozo', () => {
  const partes = trozos([parrafo, subtitulo('A'), parrafo, dibujo, dibujo, parrafo, subtitulo('Utilidad clínica de A'), parrafo]);
  assert.deepEqual(partes.map((t) => [t.subtitulo?.id, t.bloques.length, Boolean(t.dibujo), t.consulta]), [
    [undefined, 1, false, false], ['A', 2, true, false], [undefined, 2, true, false], ['Utilidad clínica de A', 1, false, true],
  ]);
});

test('un párrafo clínico pierde su entrada y empieza en mayúscula', () => {
  assert.deepEqual(avisoClinico([{ fuerte: 'Utilidad clínica:' }, ' una mama', { citas: ['a'] }]), { titulo: 'En la consulta', texto: ['Una mama', { citas: ['a'] }] });
  assert.equal(avisoClinico([{ fuerte: 'Signo de alarma:' }, ' x'])?.titulo, 'Signo de alarma');
  assert.equal(avisoClinico([{ fuerte: 'Paso de seguridad:' }, ' x'])?.titulo, 'Paso de seguridad');
  assert.equal(avisoClinico([{ fuerte: 'Otra cosa:' }, ' x']), undefined);
  assert.equal(avisoClinico(['Utilidad clínica: x']), undefined);
});

test('el punto y los dos puntos solo se añaden si faltan', () => {
  assert.deepEqual(conPunto(['Dato', { citas: ['a'] }]), ['Dato', { citas: ['a'] }, '.']);
  for (const t of ['Dato.', '¿Sí?', '—', '']) assert.deepEqual(conPunto([t]), [t]);
  assert.equal(conDosPuntos('Función'), 'Función:');
  assert.equal(conDosPuntos('¿Lleva vasos?'), '¿Lleva vasos?');
});

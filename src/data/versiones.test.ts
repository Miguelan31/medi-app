import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearSesion, depurarSesion, type Banco, type PreguntaPractica } from './practica.ts';
import { anotarVersion, buscarVersion, elegirVersion, ORIGINAL, versionesDe } from './versiones.ts';

const opciones = (p: string) => ['a', 'b', 'c', 'd'].map((o) => ({ id: `${p}${o}`, texto: o, porque: o, ...(o === 'a' && { correcta: true as const }) }));
const pregunta: PreguntaPractica = {
  id: 'q', tema: 'x', nivel: 'basico', dificultad: 'baja', tipo: 'grafica', enunciado: 'original', fuentes: ['f'], seccion: 's', opciones: opciones('o'),
  grafica: { id: 'g', descripcion: 'd' },
  variantes: [1, 2, 3, 4].map((n) => ({ id: `v${n}`, tipo: n > 2 ? 'caso' as const : 'concepto' as const, enunciado: `v${n}`, opciones: opciones(`v${n}`) })),
};
const banco: Banco = { leccion: 'x', fuentes: [], graficas: {}, preguntas: [pregunta] };

test('una variante conserva el id y las fuentes, y no arrastra la gráfica', () => {
  const v = buscarVersion(pregunta, 'v1');
  assert.deepEqual([v?.id, v?.fuentes, v?.enunciado, v?.grafica], ['q', ['f'], 'v1', undefined]);
  assert.equal(buscarVersion(pregunta)?.grafica?.id, 'g');
  assert.equal(buscarVersion(pregunta, 'borrada'), undefined);
});

test('salen las cinco antes de repetir, y nunca la misma dos veces seguidas', () => {
  for (let ronda = 0; ronda < 50; ronda++) {
    let vistas: string[] = [];
    const salieron = Array.from({ length: 15 }, () => {
      const { version } = elegirVersion(pregunta, vistas);
      vistas = anotarVersion(vistas, version);
      return version;
    });
    assert.equal(new Set(salieron.slice(0, 5)).size, 5);
    assert.ok(salieron.every((v, i) => v !== salieron[i - 1]));
  }
});

test('al pedir casos salen casos; sin variantes, sale la original', () => {
  for (let i = 0; i < 30; i++) assert.match(elegirVersion(pregunta, [], 'caso').version, /v[34]/);
  const { variantes: _, ...sola } = pregunta;
  assert.equal(elegirVersion(sola, [ORIGINAL], 'caso').version, ORIGINAL);
  assert.equal(versionesDe(sola).length, 1);
});

test('la práctica guarda qué versión salió y se puede continuar; si se retira, se quita', () => {
  const s = crearSesion([banco], [{ leccion: 'x', pregunta: 'q' }], 1, { vistas: () => [ORIGINAL, 'v1', 'v2', 'v3'] });
  assert.equal(s.preguntas[0]?.version, 'v4');
  assert.ok(s.preguntas[0]?.opciones.every((o) => o.startsWith('v4')));
  assert.equal(depurarSesion(s, [banco]).preguntas.length, 1);
  assert.equal(depurarSesion(s, [{ ...banco, preguntas: [{ ...pregunta, variantes: pregunta.variantes?.slice(0, 3) ?? [] }] }]).preguntas.length, 0);
});

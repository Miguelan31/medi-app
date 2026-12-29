import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reconstruir, resumirSemana } from './actividad.ts';
import type { Actividad } from './esquema.ts';

const dia = (d: string, preguntas: number, partes = 0): Actividad => ({ dia: d, preguntas, aciertos: 0, partes });

test('la semana son siete días hasta hoy, y se compara con los siete anteriores', () => {
  const s = resumirSemana([dia('2026-03-10', 4), dia('2026-03-04', 6), dia('2026-03-05', 0, 2), dia('2026-03-03', 9), dia('2026-02-25', 1), dia('2026-02-24', 50)], '2026-03-10');
  assert.deepEqual(s.dias.map((d) => d.preguntas), [6, 0, 0, 0, 0, 0, 4]);
  assert.deepEqual([s.preguntas, s.previa, s.partes, s.estudiados], [10, 10, 2, 3]);
});

test('reconstruye lo de antes de contar por día, sin inventar lo que no se sabe', () => {
  const fecha = new Date(2026, 2, 1, 12).toISOString();
  const lectura = { leccion: 'a', seccion: 's', dentro: 0, terminada: true, fecha };
  const r = reconstruir(
    [{ id: 'a/1', leccion: 'a', materia: 'm', recordada: true, fecha }],
    [{ id: 'a/2', leccion: 'a', pregunta: '2', acertada: false, fecha }, { id: 'a/3', leccion: 'a', pregunta: '3', acertada: true, fecha: 'mal' }],
    [lectura, { ...lectura, leccion: 'b', terminada: false }, { ...lectura, leccion: 'c', completada: '2026-01-01' }],
  );
  assert.deepEqual(r.actividad, [{ dia: '2026-03-01', preguntas: 2, aciertos: 1, partes: 0 }]);
  assert.deepEqual(r.lecturas, [{ ...lectura, completada: '2026-03-01' }]);
});

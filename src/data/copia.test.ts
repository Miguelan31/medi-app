import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearCopia, leerCopia, nombreArchivo } from './copia.ts';
import { convertir, responder } from './repaso.ts';
import { VERSION, type Intento, type Lectura, type Recuerdo, type Sesion } from './esquema.ts';

const recuerdo: Recuerdo = {
  id: 'prueba/p1', leccion: 'prueba', materia: 'ginecologia-obstetricia', recordada: true, fecha: '2026-01-01T00:00:00.000Z',
};
const lectura: Lectura = { leccion: 'prueba', seccion: 's', dentro: 0.5, terminada: false, fecha: recuerdo.fecha };
const intento: Intento = { id: 'prueba/q1', leccion: 'prueba', pregunta: 'q1', acertada: false, fecha: recuerdo.fecha };
const sesion: Sesion = {
  id: 'actual', posicion: 0, fecha: recuerdo.fecha,
  preguntas: [{ leccion: 'prueba', pregunta: 'q1', opciones: ['a', 'b'], elegida: 'b' }, { leccion: 'prueba', pregunta: 'q2', opciones: ['a', 'b'] }],
};
const repaso = responder(undefined, { tipo: 'memoria', leccion: 'prueba', pregunta: 'p1' }, 4, '2026-01-01');
const copia = crearCopia({
  intentos: [intento], sesiones: [sesion], repasos: [repaso], actividad: [{ dia: '2026-01-01', preguntas: 2, aciertos: 1, partes: 3 }],
  recuerdos: [recuerdo], ajustes: [{ clave: 'a', valor: 'b' }], lecturas: [lectura] }, new Date('2026-01-02'));

test('lo exportado se puede importar sin perder nada', () => {
  assert.deepEqual(leerCopia(JSON.stringify(copia)), copia);
  assert.equal(nombreArchivo(copia), 'medi-app-progreso-2026-01-02.json');
});

test('los apartados vistos viajan en la copia; una sin ellos también sirve', () => {
  const con = (extra: object): string => JSON.stringify({ ...copia, lecturas: [{ ...lectura, ...extra }] });
  assert.deepEqual(leerCopia(con({ vistos: ['uno'] })).lecturas, [{ ...lectura, vistos: ['uno'] }]);
  assert.deepEqual(leerCopia(con({})).lecturas, [lectura]);
  assert.throws(() => leerCopia(con({ vistos: [1] })), /dañada/);
});

test('una copia de la versión 3 trae el repaso de lo ya respondido; una nueva exige el suyo', () => {
  const { repasos: _, ...sinRepasos } = copia;
  const { repasos } = leerCopia(JSON.stringify({ ...sinRepasos, version: 3 }));
  assert.deepEqual(repasos, convertir([recuerdo], [intento]));
  assert.deepEqual(repasos.map((r) => [r.id, r.nota]), [['memoria/prueba/p1', 3], ['practica/prueba/q1', 1]]);
  assert.throws(() => leerCopia(JSON.stringify(sinRepasos)), /dañada/);
  for (const mal of [{ vence: '2026-02-31' }, { nota: 5 }, { estabilidad: null }, { id: 'otro' }]) {
    assert.throws(() => leerCopia(JSON.stringify({ ...copia, repasos: [{ ...repaso, ...mal }] })), /dañada/);
  }
});

test('importa una copia de la versión 1 e ignora las materias retiradas', () => {
  // Archivo tal como lo exportaba la fase 1: no lo actualices al cambiar el formato.
  const antigua = `{
    "tipo": "medi-app-progreso", "version": 1, "creada": "2026-12-28T12:00:00.000Z",
    "recuerdos": [
      { "id": "a/p1", "leccion": "a", "materia": "etica-medica", "recordada": true, "fecha": "2026-12-27T10:00:00.000Z" },
      { "id": "a/p2", "leccion": "a", "materia": "medicina-legal", "recordada": false, "fecha": "2026-12-28T10:00:00.000Z" }
    ],
    "ajustes": [{ "clave": "materia-actual", "valor": "etica-medica" }]
  }`;
  assert.deepEqual(leerCopia(antigua), {
    tipo: 'medi-app-progreso', version: VERSION, creada: '2026-12-28T12:00:00.000Z', recuerdos: [], ajustes: [], lecturas: [], intentos: [], sesiones: [], repasos: [], actividad: [],
  });
});

test('de una copia de la versión 2 conserva todo lo de Ginecología', () => {
  const vieja = { ...recuerdo, id: 'x/1', leccion: 'x', materia: 'historia-medicina' };
  const propios = [
    { clave: 'materia-actual', valor: 'ginecologia-obstetricia' },
    { clave: 'nivel-ginecologia-obstetricia', valor: 'avanzado' }, { clave: 'efecto-vidrio', valor: 'no' },
  ];
  const leida = leerCopia(JSON.stringify({
    ...copia, version: 2, intentos: undefined, sesiones: undefined, recuerdos: [vieja, recuerdo], lecturas: [{ ...lectura, leccion: 'x' }, lectura],
    ajustes: [...propios, { clave: 'nivel-historia-medicina', valor: 'basico' }],
  }));
  assert.deepEqual([leida.recuerdos, leida.lecturas, leida.ajustes], [[recuerdo], [lectura], propios]);
  assert.deepEqual([leida.intentos, leida.sesiones, leida.version], [[], [], VERSION]);
});

test('rechaza archivos ajenos, dañados o de otra versión', () => {
  const con = (cambio: object): (() => unknown) => () => leerCopia(JSON.stringify({ ...copia, ...cambio }));
  assert.throws(() => leerCopia('hola'), /no se puede leer/);
  assert.throws(() => leerCopia('[]'), /no es una copia/);
  assert.throws(con({ tipo: 'otra' }), /no es una copia/);
  assert.throws(con({ version: 999 }), /más nueva/);
  assert.throws(con({ recuerdos: undefined }), /dañada/);
  assert.throws(con({ lecturas: undefined }), /dañada/);
  assert.throws(con({ intentos: undefined }), /dañada/);
  assert.throws(con({ intentos: [{ ...intento, acertada: 'sí' }] }), /dañada/);
  assert.throws(con({ sesiones: [{ ...sesion, posicion: 9 }] }), /dañada/);
  assert.throws(con({ recuerdos: [{ ...recuerdo, materia: 'x' }] }), /dañada/);
});

test('una copia de la versión 4 recupera la actividad de lo respondido; una nueva exige la suya', () => {
  const { actividad: _, ...sin } = copia;
  const leida = leerCopia(JSON.stringify({ ...sin, version: 4, lecturas: [{ ...lectura, terminada: true }] }));
  assert.equal(leida.actividad.reduce((n, a) => n + a.preguntas, 0), 2);
  assert.ok(leida.lecturas[0]?.completada);
  assert.throws(() => leerCopia(JSON.stringify(sin)), /dañada/);
  for (const mal of [{ dia: 'ayer' }, { preguntas: -1 }, { partes: 1.5 }]) {
    assert.throws(() => leerCopia(JSON.stringify({ ...copia, actividad: [{ dia: '2026-01-01', preguntas: 1, aciertos: 1, partes: 0, ...mal }] })), /dañada/);
  }
});

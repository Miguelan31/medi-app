import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { diaDe, diasEntre, sumarDias } from './dia.ts';
import type { Intento, Recuerdo, Repaso } from './esquema.ts';
import { convertir, cuando, idRepaso, plazos, responder, retencion, type Nota } from './repaso.ts';

const HOY = '2026-03-10';
const cual = { tipo: 'memoria', leccion: 'a', pregunta: '1' } as const;
const primera = (nota: Nota): Repaso => responder(undefined, cual, nota, HOY);
const ZONA = process.env.TZ;
afterEach(() => { if (ZONA === undefined) delete process.env.TZ; else process.env.TZ = ZONA; });

test('primer repaso: cada nota tiene su fecha', () => {
  assert.deepEqual(plazos(undefined, cual, HOY), { 1: 1, 2: 2, 3: 3, 4: 8 });
  assert.deepEqual([1, 3, 59, 90].map(cuando), ['mañana', 'en 3 días', 'en 59 días', 'en 3 meses']);
  const r = primera(3);
  assert.deepEqual([r.vence, r.ultimo, r.tocaba, r.veces, r.fallos], ['2026-03-13', HOY, false, 1, 0]);
});

test('acertar en su fecha aleja el siguiente repaso y fallar lo trae a mañana', () => {
  const r = primera(3);
  const bien = responder(r, cual, 3, r.vence);
  assert.ok(diasEntre(bien.ultimo, bien.vence) > 3 && bien.tocaba);
  // También si ya se sabía muy bien.
  let sabida = r;
  for (let i = 0; i < 6; i++) sabida = responder(sabida, cual, 3, sabida.vence);
  const mal = responder(sabida, cual, 1, sabida.vence);
  assert.deepEqual([mal.vence, mal.fallos, mal.nota], [sumarDias(sabida.vence, 1), 1, 1]);
  assert.ok(mal.estabilidad < sabida.estabilidad);
});

test('el mismo día, acertar otra vez no cambia la fecha y fallar la deja para mañana', () => {
  const bien = primera(3);
  for (const nota of [2, 3, 4] as const) assert.deepEqual(responder(bien, cual, nota, HOY), { ...bien, nota });
  assert.deepEqual(plazos(bien, cual, HOY), { 1: 1, 2: 3, 3: 3, 4: 3 });
  const mal = responder(bien, cual, 1, HOY);
  assert.equal(mal.vence, sumarDias(HOY, 1));
  // Y después de fallarla, acertarla no la aleja ni volver a fallarla la castiga dos veces.
  assert.equal(responder(mal, cual, 4, HOY).vence, mal.vence);
  assert.deepEqual(responder(mal, cual, 1, HOY), mal);
});

test('pasada la medianoche sigue siendo el mismo día, y desde las 4 a. m. es otro', () => {
  const noche = responder(undefined, cual, 3, diaDe(new Date(2026, 2, 10, 23)));
  assert.equal(responder(noche, cual, 3, diaDe(new Date(2026, 2, 11, 2))).vence, noche.vence);
  assert.notEqual(responder(noche, cual, 3, diaDe(new Date(2026, 2, 11, 5))).vence, noche.vence);
});

test('cambiar de zona horaria no mueve las fechas ni repite el día', () => {
  process.env.TZ = 'Asia/Tokyo';
  const enTokio = responder(undefined, cual, 3, diaDe(new Date('2026-03-11T02:00:00Z')));
  assert.equal(enTokio.vence, '2026-03-14');
  process.env.TZ = 'America/Bogota';
  const enBogota = diaDe(new Date('2026-03-11T03:00:00Z'));
  assert.equal(enBogota, '2026-03-10');
  assert.equal(responder(enTokio, cual, 3, enBogota).vence, '2026-03-14');
  assert.ok(retencion(enTokio, enBogota) <= 1);
});

test('si el reloj estuvo adelantado, la pregunta se vuelve a programar desde hoy', () => {
  const futuro = responder(undefined, cual, 3, '2030-01-01');
  const r = responder(futuro, cual, 3, HOY);
  assert.ok(r.ultimo === HOY && diasEntre(HOY, r.vence) >= 1 && diasEntre(HOY, r.vence) <= 180);
});

test('ningún plazo pasa de 180 días', () => {
  let r = primera(4);
  for (let i = 0; i < 15; i++) {
    r = responder(r, cual, 4, r.vence);
    assert.ok(diasEntre(r.ultimo, r.vence) <= 180 && Number.isFinite(r.estabilidad));
  }
  assert.equal(diasEntre(r.ultimo, r.vence), 180);
  assert.ok(Object.values(plazos(r, cual, r.vence)).every((d) => d <= 180));
});

test('una de memoria y una de Práctica con el mismo id no chocan', () => {
  assert.notEqual(idRepaso('memoria', 'a', '1'), idRepaso('practica', 'a', '1'));
  const fecha = new Date(2026, 2, 10, 12).toISOString();
  const recuerdo: Recuerdo = { id: 'a/1', leccion: 'a', materia: 'ginecologia-obstetricia', recordada: true, fecha };
  const intento: Intento = { id: 'a/1', leccion: 'a', pregunta: '1', acertada: false, fecha };
  const filas = convertir([recuerdo], [intento]);
  assert.deepEqual(filas.map((r) => [r.id, r.vence]), [['memoria/a/1', '2026-03-13'], ['practica/a/1', '2026-03-11']]);
  // Repetir la conversión da las mismas filas, con las mismas claves.
  assert.deepEqual(convertir([recuerdo], [intento]), filas);
  assert.deepEqual(convertir([{ ...recuerdo, fecha: 'x' }, { ...recuerdo, materia: 'historia-medicina' }], []), []);
});

import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { diaDe, diasEntre, esDia, sumarDias } from './dia.ts';

const ZONA = process.env.TZ;
afterEach(() => { if (ZONA === undefined) delete process.env.TZ; else process.env.TZ = ZONA; });

test('el día de estudio cambia a las 4 a. m. del dispositivo', () => {
  for (const zona of ['America/Bogota', 'Asia/Tokyo', 'UTC']) {
    process.env.TZ = zona;
    assert.equal(diaDe(new Date(2026, 2, 10, 23, 59)), '2026-03-10', zona);
    assert.equal(diaDe(new Date(2026, 2, 11, 3, 59)), '2026-03-10', zona);
    assert.equal(diaDe(new Date(2026, 2, 11, 4, 0)), '2026-03-11', zona);
    assert.equal(diaDe(new Date(2026, 0, 1, 1)), '2025-12-31', zona);
  }
});

test('el mismo momento es un día u otro según la zona horaria', () => {
  const momento = new Date('2026-03-11T02:00:00Z');
  process.env.TZ = 'America/Bogota';
  assert.equal(diaDe(momento), '2026-03-10');
  process.env.TZ = 'Asia/Tokyo';
  assert.equal(diaDe(momento), '2026-03-11');
});

test('suma y cuenta días enteros aunque cambie la hora de verano', () => {
  process.env.TZ = 'America/New_York';
  assert.equal(sumarDias('2026-03-07', 2), '2026-03-09');
  assert.equal(diasEntre('2026-10-31', '2026-11-02'), 2);
  assert.equal(sumarDias('2026-12-30', 3), '2027-01-02');
  assert.deepEqual(['2026-02-28', '2026-02-31', 'ayer', 3].map(esDia), [true, false, false, false]);
});

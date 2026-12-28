import type { MateriaId } from '../data/materias.ts';

/** Trazo en un lienzo de 100 × 100 y su longitud, medida con `getTotalLength`. */
export type Trazo = [forma: string, largo: number];

const elipse = (x: number, y: number): Trazo => [`M${x - 7.5} ${y}a7.5 5.5 0 1 1 15 0a7.5 5.5 0 1 1-15 0`, 41.1];

/** Trazos de cada materia, en el orden en que se vuelven dorados. */
export const DIBUJOS: Record<MateriaId, Trazo[]> = {
  'ginecologia-obstetricia': [
    ['M42 43C47 46 53 46 58 43C56 53 52 59 50 73C48 59 44 53 42 43Z', 79],
    ['M43 90V69C42 57 36 49 33 38C40 31 60 31 67 38C64 49 58 57 57 69V90', 143.8],
    ['M43 78C47 81 53 81 57 78', 15],
    ['M33 38C26 26 14 26 9 37C7 42 8 46 10 49', 43.7],
    ['M10 49l-5 5', 7.1], ['M10 49l1 7', 7.1], ['M10 49l6 4', 7.2],
    elipse(26, 59),
    ['M33 57L39 53', 7.2],
    ['M67 38C74 26 86 26 91 37C93 42 92 46 90 49', 43.7],
    ['M90 49l5 5', 7.1], ['M90 49l-1 7', 7.1], ['M90 49l-6 4', 7.2],
    elipse(74, 59),
    ['M67 57L61 53', 7.2],
  ],
  'medicina-legal': [
    ['M42 45v17', 17],
    ['M35 58V45a7 7 0 0 1 14 0v15', 50],
    ['M28 54V45a14 14 0 0 1 28 0v11', 64],
    ['M21 50V45a21 21 0 0 1 42 0v6', 77],
    ['M42 8a34 34 0 1 1 0 68a34 34 0 1 1 0-68', 213.7],
    ['M68 62L62 68L83 90C87 94 94 87 90 83Z', 83.9],
  ],
  'etica-medica': [
    ['M50 25C40 17 38 9 43 6C47 4 50 7 50 10C50 7 53 4 57 6C62 9 60 17 50 25Z', 66.4],
    ['M50 25V84', 59],
    ['M34 90C38 83 62 83 66 90Z', 66.9],
    ['M18 34C30 30 40 32 50 29C60 32 70 30 82 34', 65],
    ['M18 34L7 62', 30.1], ['M18 34L29 62', 30.1],
    ['M5 62H31C29 72 7 72 5 62Z', 58.4],
    ['M82 34L71 62', 30.1], ['M82 34L93 62', 30.1],
    ['M69 62H95C93 72 71 72 69 62Z', 58.4],
  ],
  'historia-medicina': [
    ['M50 5a4 4 0 1 1 0 8a4 4 0 1 1 0-8', 25.1],
    ['M50 13V95', 82],
    ['M66 23C52 21 33 27 33 38C33 50 68 46 68 59C68 71 37 67 37 79C37 86 46 88 56 86', 146.3],
    ['M66 23C70 16 80 17 83 23C79 28 70 28 66 23Z', 39.8],
    ['M83 23l6-3', 6.7], ['M83 23l6 3', 6.7],
  ],
};

/** Posiciones de los trazos que se conservan en tamaño pequeño. */
export const ESENCIALES: Record<MateriaId, number[]> = {
  'ginecologia-obstetricia': [1, 3, 7, 9, 13],
  'medicina-legal': [1, 3, 4, 5],
  'etica-medica': [1, 2, 3, 6, 9],
  'historia-medicina': [1, 2, 3],
};

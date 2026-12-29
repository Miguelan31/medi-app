/** Trazo en un lienzo de 100 × 100 y su longitud, medida con `getTotalLength`. */
export type Trazo = [forma: string, largo: number];

/**
 * Encuadre del SVG. Los trazos van de 28,9 a 90 en vertical: se baja la ventana 9,44 para que su centro sea el del lienzo.
 * Si cambias los trazos, `dibujos.test.ts` dice si hay que ajustarlo.
 */
export const ENCUADRE = '0 9.44 100 100';

const elipse = (x: number, y: number): Trazo => [`M${x - 7.5} ${y}a7.5 5.5 0 1 1 15 0a7.5 5.5 0 1 1-15 0`, 41.1];

/** Trazos del dibujo, en el orden en que se vuelven dorados. */
export const DIBUJO: Trazo[] = [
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
];

/** Posiciones de los trazos que se conservan en tamaño pequeño. */
export const ESENCIALES = [1, 3, 7, 9, 13];

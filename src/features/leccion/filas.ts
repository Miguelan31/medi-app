import type { Parte } from '../../data/partes.ts';
import type { Origen } from '../../rutas.ts';
import { enlaces } from '../../ui/enlaces.ts';
import type { FilaParte } from '../../ui/lectura/ListaPartes.tsx';

/** Las partes como se muestran en las listas. En una consulta, sus enlaces siguen siendo de consulta. */
export const filasDe = (leccion: string, partes: Parte[], leidas: ReadonlySet<string>, desde?: Origen): FilaParte[] =>
  partes.map(({ id, titulo, dibujos }) => ({
    id, titulo, dibujos, leida: leidas.has(id),
    href: desde ? enlaces.parte(leccion, id, desde === 'practica' ? undefined : desde) : enlaces.leer(leccion, id),
  }));

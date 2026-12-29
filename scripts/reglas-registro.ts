import { TIPOS_FUENTE, type Fuente } from '../src/data/leccion.ts';
import { MATERIA } from '../src/data/materias.ts';
import { MODULOS } from '../src/data/modulos.ts';
import type { Prevista } from './lecciones.ts';

/** Reglas del temario y del registro de fuentes, explicadas en docs/contenido.md. */
export function fechaValida(v: string | undefined, hoy: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v ?? '')) return false;
  const fecha = new Date(`${v}T00:00:00Z`);
  // Comparar el texto evita fechas imposibles, como 31 de febrero.
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(v ?? '') && fecha <= hoy;
}

export function revisarTemario(temario: Prevista[]): string[] {
  const vistos = new Set<string>();
  const ordenes = new Map<string, number>();
  const modulos = new Map<string, number>();
  return temario.flatMap((t) => {
    const p: string[] = [];
    const lugar = `${t.materia}/${t.nivel ?? '?'}`;
    const esperado = (ordenes.get(lugar) ?? 0) + 1;
    ordenes.set(lugar, esperado);
    if (t.materia !== MATERIA.id) p.push('la materia no existe');
    if (!t.nivel) p.push('no está debajo de un nivel válido');
    const modulo = MODULOS.findIndex((m) => m.id === t.modulo);
    if (modulo < 0) p.push('no está debajo de un módulo válido');
    if (modulo < (modulos.get(lugar) ?? 0)) p.push('los módulos no están en orden');
    modulos.set(lugar, modulo);
    if (!/^[a-z0-9-]+$/.test(t.id)) p.push('el id solo admite minúsculas, números y guiones');
    if (!t.titulo) p.push('falta el título');
    if (vistos.has(t.id)) p.push('id repetido');
    if (t.orden !== esperado) p.push(`el orden debería ser ${esperado}`);
    vistos.add(t.id);
    return p.map((x) => `temario ${lugar}, ${t.orden}. "${t.id}": ${x}`);
  });
}

export function revisarFuentes(fuentes: Fuente[], hoy: Date): string[] {
  const vistos = new Set<string>();
  return fuentes.flatMap((f) => {
    const p: string[] = [];
    if (!/^[a-z0-9-]+$/.test(f.id)) p.push('el id solo admite minúsculas, números y guiones');
    if (vistos.has(f.id)) p.push('id repetido');
    if (!f.titulo || !f.organizacion) p.push('falta el título o la organización');
    if (!/^\d{4}$/.test(f.anio)) p.push('falta el año');
    if (!f.tipo) p.push(`el tipo debe ser ${Object.keys(TIPOS_FUENTE).join(', ')}`);
    if (!fechaValida(f.consulta, hoy)) p.push('la fecha de consulta debe ser real, no futura, con formato AAAA-MM-DD');
    if (!URL.canParse(f.enlace) || !/^https?:/.test(f.enlace)) p.push('enlace no válido');
    vistos.add(f.id);
    return p.map((x) => `fuente "${f.id}": ${x}`);
  });
}

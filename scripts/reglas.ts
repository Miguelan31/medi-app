import { esNivel, MATERIA } from '../src/data/materias.ts';
import type { Fuente } from '../src/data/leccion.ts';
import { revisarGraficas } from './reglas-graficas.ts';
import { revisarPractica } from './reglas-practica.ts';
import { lista, type Leccion, type Prevista } from './lecciones.ts';

/** Reglas explicadas en docs/contenido.md. Cada función devuelve los problemas encontrados. */
const OBLIGATORIOS = ['id', 'titulo', 'materia', 'nivel', 'orden', 'minutos', 'estado', 'revisado', 'fuentes'];
const MARCA = '{critico}';
/** Pistas de cifra clínica, dosis o ley: obligan a marcar el párrafo como crítico. */
export const PARECE_CRITICO =
  /\d\s*(?:%|mg|g|kg|mcg|µg|ml|l|ui|mmhg|cm|mm|semanas?|d[ií]as?|horas?|años?)(?![\p{L}\d])|(?<!\p{L})(?:ley|decreto|resoluci[oó]n|art[ií]culo|sentencia)\s+[\p{L}.°-]{0,3}\s*\d/iu;

const esEnteroPositivo = (v: string | undefined): boolean => /^[1-9]\d*$/.test(v ?? '');

function fechaValida(v: string | undefined, hoy: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v ?? '')) return false;
  const fecha = new Date(`${v}T00:00:00Z`);
  // Comparar el texto evita fechas imposibles, como 31 de febrero.
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(v ?? '') && fecha <= hoy;
}

function revisarCampos({ campos }: Leccion, hoy: Date): string[] {
  const p = OBLIGATORIOS.filter((c) => !campos[c]).map((c) => `falta el campo "${c}"`);
  for (const c of ['orden', 'minutos']) {
    if (campos[c] && !esEnteroPositivo(campos[c])) p.push(`"${c}" debe ser un número entero mayor que cero`);
  }
  if (campos.revisado && !fechaValida(campos.revisado, hoy)) {
    p.push('"revisado" debe ser una fecha real, no futura, con formato AAAA-MM-DD');
  }
  return p;
}

function revisarTexto({ campos, cuerpo, graficos }: Leccion, fuentes: Map<string, Fuente>): string[] {
  const p: string[] = [];
  const declaradas = new Set(lista(campos.fuentes));
  const usadas = new Set<string>();
  for (const id of declaradas) if (!fuentes.has(id)) p.push(`la fuente "${id}" no está en docs/fuentes.md`);

  const bloques = cuerpo.split(/\r?\n\s*\r?\n|\r?\n(?=\s*(?:[-*]|\d+\.|\|)\s*)/).map((b) => b.trim());
  if (!bloques.some((b) => b && !b.startsWith('#'))) p.push('la lección no tiene texto');
  for (const [, nombre = ''] of cuerpo.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    if (!nombre.startsWith('grafica:') && !graficos[nombre]) p.push(`falta el gráfico "${nombre}"`);
  }
  for (const bloque of bloques) {
    const citas = new Set([...bloque.matchAll(/\[\^([^\]]+)\]/g)].map((m) => m[1] ?? ''));
    for (const id of citas) {
      usadas.add(id);
      if (!declaradas.has(id)) p.push(`se cita "${id}" pero no está en el campo "fuentes"`);
    }
    const inicio = `"${bloque.slice(0, 50)}"`;
    if (bloque.includes(MARCA)) {
      const oficial = [...citas].some((id) => fuentes.get(id)?.oficial);
      if (citas.size < 2 && !oficial) p.push(`dato crítico sin dos fuentes ni norma oficial: ${inicio}`);
    } else if (PARECE_CRITICO.test(bloque.replace(/\[\^[^\]]+\]/g, ''))) {
      p.push(`parece una cifra, dosis o ley sin marcar con ${MARCA}: ${inicio}`);
    }
  }
  for (const id of declaradas) if (!usadas.has(id)) p.push(`la fuente "${id}" no se cita en el texto`);
  return p;
}

function revisarPreguntas({ campos, preguntas }: Leccion, fuentes: Map<string, Fuente>): string[] {
  if (!Array.isArray(preguntas) || preguntas.length === 0) return ['preguntas.json falta, está vacío o tiene errores'];
  const declaradas = lista(campos.fuentes);
  const ids = new Set<unknown>();
  const p: string[] = [];
  preguntas.forEach((q: Record<string, unknown> | null, i) => {
    const n = `pregunta ${i + 1}`;
    for (const c of ['id', 'pregunta', 'respuesta', 'explicacion']) {
      if (typeof q?.[c] !== 'string' || !q[c]) p.push(`${n}: falta "${c}"`);
    }
    if (q?.tipo !== 'comprension' && q?.tipo !== 'aplicacion') p.push(`${n}: "tipo" debe ser comprension o aplicacion`);
    if (q?.id && ids.has(q.id)) p.push(`${n}: el id "${String(q.id)}" está repetido`);
    ids.add(q?.id);
    const citas = q?.fuentes;
    if (!Array.isArray(citas) || !citas.length || citas.some((f) => !declaradas.includes(String(f)))) {
      p.push(`${n}: necesita "fuentes" que estén en la lección`);
    } else if (PARECE_CRITICO.test(`${String(q?.respuesta)} ${String(q?.explicacion)}`)) {
      const oficial = citas.some((f) => fuentes.get(String(f))?.oficial);
      if (new Set(citas).size < 2 && !oficial) p.push(`${n}: dato crítico sin dos fuentes ni norma oficial`);
    }
  });
  return p;
}

/** Problemas que impiden saber qué lección es: fallan también en borradores. */
function revisarIdentidad({ ruta, campos }: Leccion): string[] {
  const p: string[] = [];
  const [materia, nivel, id] = ruta;
  if (ruta.length !== 3) p.push('debe estar en content/<materia>/<nivel>/<leccion>/');
  if (materia !== MATERIA.id) p.push(`la materia "${materia}" no existe`);
  if (!esNivel(nivel)) p.push(`el nivel "${nivel}" no existe`);
  if (campos.id !== id || campos.materia !== materia || campos.nivel !== nivel) {
    p.push('id, materia y nivel deben coincidir con las carpetas');
  }
  if (campos.estado !== 'borrador' && campos.estado !== 'verificado') {
    p.push('"estado" debe ser borrador o verificado');
  }
  return p;
}

/** La lección debe estar prevista en el temario, en el mismo lugar y con el mismo título. */
function revisarLugar({ campos }: Leccion, temario: Prevista[]): string[] {
  const prevista = temario.find((t) => t.id === campos.id && t.materia === campos.materia);
  if (!prevista) return [`"${campos.id ?? ''}" no está en el temario de su materia`];
  const p: string[] = [];
  if (prevista.nivel !== campos.nivel) p.push(`el temario la pone en el nivel "${prevista.nivel ?? ''}"`);
  if (campos.orden && String(prevista.orden) !== campos.orden) p.push(`el temario le da el orden ${prevista.orden}`);
  if (campos.titulo && prevista.titulo !== campos.titulo) p.push(`el temario la titula "${prevista.titulo}"`);
  return p;
}

export function revisarTemario(temario: Prevista[]): string[] {
  const vistos = new Set<string>();
  const ordenes = new Map<string, number>();
  return temario.flatMap((t) => {
    const p: string[] = [];
    const lugar = `${t.materia}/${t.nivel ?? '?'}`;
    const esperado = (ordenes.get(lugar) ?? 0) + 1;
    ordenes.set(lugar, esperado);
    if (t.materia !== MATERIA.id) p.push('la materia no existe');
    if (!t.nivel) p.push('no está debajo de un nivel válido');
    if (!/^[a-z0-9-]+$/.test(t.id)) p.push('el id solo admite minúsculas, números y guiones');
    if (!t.titulo) p.push('falta el título');
    if (vistos.has(t.id)) p.push('id repetido');
    if (t.orden !== esperado) p.push(`el orden debería ser ${esperado}`);
    vistos.add(t.id);
    return p.map((x) => `temario ${lugar}, ${t.orden}. "${t.id}": ${x}`);
  });
}

export function revisarFuentes(fuentes: Fuente[]): string[] {
  const vistos = new Set<string>();
  return fuentes.flatMap((f) => {
    const p: string[] = [];
    if (!/^[a-z0-9-]+$/.test(f.id)) p.push(`fuente "${f.id}": el id solo admite minúsculas, números y guiones`);
    if (vistos.has(f.id)) p.push(`fuente "${f.id}": id repetido`);
    if (!f.titulo || !f.organizacion) p.push(`fuente "${f.id}": falta el título o la organización`);
    if (!/^\d{4}$/.test(f.anio)) p.push(`fuente "${f.id}": falta el año`);
    if (!URL.canParse(f.enlace) || !/^https?:/.test(f.enlace)) p.push(`fuente "${f.id}": enlace no válido`);
    vistos.add(f.id);
    return p;
  });
}

export interface Informe {
  errores: string[];
  avisos: string[];
}

export function validar(lecciones: Leccion[], temario: Prevista[], fuentes: Fuente[], hoy = new Date()): Informe {
  const errores = [...revisarFuentes(fuentes), ...revisarTemario(temario)];
  const avisos: string[] = [];
  const registro = new Map(fuentes.map((f) => [f.id, f]));
  const ids = new Set<string>();
  for (const leccion of lecciones) {
    const conRuta = (p: string): string => `${leccion.ruta.join('/')}: ${p}`;
    const { id = '', estado } = leccion.campos;
    errores.push(...[...revisarIdentidad(leccion), ...revisarLugar(leccion, temario)].map(conRuta));
    if (id && ids.has(id)) errores.push(conRuta(`el id "${id}" ya lo usa otra lección`));
    ids.add(id);
    const problemas = [
      ...revisarCampos(leccion, hoy),
      ...revisarTexto(leccion, registro),
      ...revisarGraficas(leccion),
      ...revisarPreguntas(leccion, registro),
    ].map(conRuta);
    // Las preguntas de Práctica se revisan siempre, también en borrador: así llegan bien hechas a quien las aprueba.
    errores.push(...revisarPractica(leccion, registro).map(conRuta));
    // A un borrador le puede faltar todo lo demás: solo se avisa.
    (estado === 'verificado' ? errores : avisos).push(...problemas);
  }
  return { errores, avisos };
}

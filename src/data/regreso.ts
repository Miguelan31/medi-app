/** Tiempo fuera de la app a partir del cual, al volver, se empieza en Hoy. */
export const AUSENCIA = 10 * 60_000;
/** Copia rápida, como la de la apariencia: es de este dispositivo y no viaja en la copia del progreso. */
const CLAVE = 'medi-app-regreso';

/** Dónde se quedó alguien al salir de la app, listo para mostrarse. */
export interface Sitio {
  hash: string;
  /** Desplazamiento de la pantalla. */
  y: number;
  hora: number;
  titulo: string;
  detalle: string;
  /** Vive solo mientras la app está abierta, como un cuestionario a medida: si se cerró, ya no se ofrece. */
  efimero?: true;
}

let pendiente: Sitio | undefined;

/** Lo que Hoy ofrece para seguir. */
export const sitioPendiente = (): Sitio | undefined => pendiente;

/** Texto dañado, de otra versión o ausente: no hay nada que ofrecer. */
export function entenderSitio(texto: string | null): Sitio | undefined {
  try {
    const s = JSON.parse(texto ?? '') as Partial<Sitio> | null;
    const bien = typeof s?.hash === 'string' && s.hash.startsWith('#/') && typeof s.titulo === 'string' && typeof s.detalle === 'string' && Number.isFinite(s.hora) && Number.isFinite(s.y);
    return bien ? (s as Sitio) : undefined;
  } catch {
    return undefined;
  }
}

function guardar(sitio: Sitio | undefined): void {
  try {
    if (sitio) localStorage.setItem(CLAVE, JSON.stringify(sitio));
    else localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento rápido, sirve mientras la app siga abierta.
  }
}

/** Al salir. Desde Hoy no hay sitio nuevo: se conserva el que ya se estaba ofreciendo. */
export function anotarSalida(sitio: Sitio | undefined, enHoy: boolean): void {
  if (!enHoy || !pendiente) guardar(sitio);
}

/** Al volver sin que la app se cerrara. */
export const alRegresar = (sitio: Sitio | undefined): void => void (pendiente = sitio);

export function olvidarSitio(): void {
  pendiente = undefined;
  guardar(undefined);
}

/** Al abrir la app. Devuelve si hay que empezar en Hoy; un enlace distinto del último sitio se respeta. */
export function alAbrir(hash: string, ahora: number, sitio: Sitio | undefined): boolean {
  if (!sitio) return false;
  const enHoy = ['', '#', '#/', '#/hoy'].includes(hash);
  const largo = ahora - sitio.hora >= AUSENCIA;
  const aHoy = hash === sitio.hash && largo;
  if ((enHoy || aHoy) && !sitio.efimero) pendiente = sitio;
  return aHoy;
}

export function leerSitio(): Sitio | undefined {
  try {
    return entenderSitio(localStorage.getItem(CLAVE));
  } catch {
    return undefined;
  }
}

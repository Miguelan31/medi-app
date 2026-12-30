import { NOMBRE_APP } from './config.ts';
import { cargarBancos, cargarLeccion, leccionAbierta } from './data/contenido.ts';
import { dividir, parteCon } from './data/partes.ts';
import { prepararRonda } from './data/ronda.ts';
import { prepararProgreso, sesionEnMemoria } from './data/progreso.ts';
import { alAbrir, alRegresar, anotarSalida, AUSENCIA, leerSitio, olvidarSitio, sitioPendiente, type Sitio } from './data/regreso.ts';
import { leerRuta, type Ruta } from './rutas.ts';
import { describir } from './sitio.ts';
import { enlaces } from './ui/enlaces.ts';
import { precargarFiguras } from './ui/lectura/graficas/FiguraDiferida.tsx';
import { transicionar, type Sentido } from './ui/transicion.ts';

declare global {
  interface Window {
    /** La define src/entrada/entrada.js. */
    appLista?: () => void;
  }
}

/** Orden de las secciones en el menú: decide hacia qué lado se mueven. */
const ORDEN: Ruta['seccion'][] = ['hoy', 'temario', 'practica', 'repasar', 'progreso', 'buscar', 'ajustes', 'perdida'];
/** Tiempo que la pantalla anterior espera a que la nueva tenga sus datos. */
const ESPERA_MAXIMA = 600;

/** Desde aquí el Temario muestra a la vez los módulos y los temas del elegido. El mismo corte está en temario.css. */
export const dosColumnas = (): boolean => typeof matchMedia === 'function' && matchMedia('(min-width: 64em)').matches;

const enModulo = (ruta: Ruta): boolean => ruta.seccion === 'temario' && ruta.modulo !== undefined && !dosColumnas();

/** Identifica la pantalla: cambiar de nivel en el temario no cuenta como pantalla nueva. Un módulo sí, si ocupa la pantalla entera. */
export function clave(ruta: Ruta): string {
  if (enModulo(ruta)) return 'temario-modulo';
  if (!('leccion' in ruta)) return ruta.seccion;
  const base = `${ruta.seccion}-${ruta.leccion.id}`;
  if (ruta.seccion !== 'leccion' || ruta.lugar.en === 'portada') return base;
  return `${base}-${ruta.lugar.en}${'parte' in ruta.lugar ? `-${ruta.lugar.parte}` : ''}`;
}

function profundidad(ruta: Ruta): number {
  if (ruta.seccion === 'sesion' || ruta.seccion === 'repaso') return 1;
  if (ruta.seccion === 'leccion') return { portada: 1, parte: 2, fin: 2, consulta: 4 }[ruta.lugar.en];
  if (enModulo(ruta)) return 0.5;
  return 'leccion' in ruta ? 3 : 0;
}

const leyendo = (ruta: Ruta): boolean => ruta.seccion === 'leccion' && 'parte' in ruta.lugar;

/** Lugar de una parte en su tema. "Tema completado" va después de la última. */
function ordenDeParte(ruta: Ruta): number {
  if (ruta.seccion !== 'leccion' || !('parte' in ruta.lugar)) return Infinity;
  const partes = dividir(leccionAbierta(ruta.leccion)?.secciones ?? []);
  return partes.indexOf(parteCon(partes, ruta.lugar.parte)!);
}

export function sentidoEntre(antes: Ruta, despues: Ruta): Sentido {
  if (clave(antes) === clave(despues)) return 'quieto';
  if ('leccion' in antes && 'leccion' in despues && antes.leccion.id !== despues.leccion.id) return 'siguiente';
  const salto = profundidad(despues) - profundidad(antes);
  if (salto) return salto > 0 ? 'adelante' : 'atras';
  if (antes.seccion === 'leccion' && despues.seccion === 'leccion') return ordenDeParte(despues) >= ordenDeParte(antes) ? 'siguiente' : 'anterior';
  return ORDEN.indexOf(despues.seccion) >= ORDEN.indexOf(antes.seccion) ? 'siguiente' : 'anterior';
}

/** Trae lo que la pantalla necesita, para que entre completa. Si tarda o falla, ella misma lo muestra. */
async function preparar(ruta: Ruta): Promise<void> {
  const tareas: Promise<unknown>[] = [prepararProgreso()];
  if ('leccion' in ruta) tareas.push(cargarLeccion(ruta.leccion));
  if (ruta.seccion === 'sesion') tareas.push(prepararProgreso().then(() => cargarBancos(sesionEnMemoria()?.preguntas.map((p) => p.leccion) ?? [])));
  if (ruta.seccion === 'repaso') tareas.push(prepararRonda());
  if (['leccion', 'sesion', 'repaso'].includes(ruta.seccion)) tareas.push(precargarFiguras());
  await Promise.race([Promise.allSettled(tareas), new Promise((seguir) => setTimeout(seguir, ESPERA_MAXIMA))]);
}

/** Cierra con Atrás la hoja que hubiera quedado abierta, para que no tape Hoy ni sobre en el historial. */
async function cerrarHoja(): Promise<void> {
  if (!document.querySelector('dialog[open]')) return;
  history.back();
  for (let i = 0; i < 20 && document.querySelector('dialog'); i++) await new Promise((seguir) => setTimeout(seguir, 50));
}

/**
 * Anota dónde se está al salir de la app. Al volver tras un buen rato llama a `irAHoy`, que ofrece seguir desde ahí.
 */
function vigilarAusencia(donde: () => Ruta, irAHoy: () => void): void {
  let salida: { hora: number; sitio: Sitio | undefined } | undefined;
  const alSalir = (): void => {
    // Al cerrarse, el sistema avisa otra vez: vale la hora en que se dejó de ver.
    if (salida) return;
    const ruta = donde();
    const descrito = describir(ruta);
    const hora = Date.now();
    salida = { hora, sitio: descrito && { ...descrito, hash: location.hash, y: Math.round(scrollY), hora } };
    anotarSalida(salida.sitio, ruta.seccion === 'hoy');
  };
  addEventListener('pagehide', alSalir);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return alSalir();
    const previa = salida;
    salida = undefined;
    if (!previa || Date.now() - previa.hora < AUSENCIA || donde().seccion === 'hoy') return;
    void cerrarHoja().then(() => { alRegresar(previa.sitio); irAHoy(); });
  });
}

/** Escucha la dirección y dibuja cada pantalla. `pintar` debe dejarla lista antes de terminar. */
export function iniciarNavegacion(pintar: (ruta: Ruta) => void): void {
  const posiciones = new Map<string, number>();
  if (alAbrir(location.hash, Date.now(), leerSitio())) history.replaceState(null, '', enlaces.hoy);
  let actual = leerRuta(location.hash);
  let turno = 0;

  const titular = (): HTMLElement | null => {
    const titulo = document.querySelector<HTMLElement>('main h1');
    document.title = actual.seccion === 'hoy' ? NOMBRE_APP : `${titulo?.textContent ?? ''} | ${NOMBRE_APP}`;
    return titulo;
  };

  const mostrar = (destino: Ruta): void => {
    const sentido = sentidoEntre(actual, destino);
    const cambia = sentido !== 'quieto';
    // Volver al sitio que ofrecía Hoy lleva a la misma altura. Empezar otra cosa lo deja atrás.
    const sitio = sitioPendiente();
    const sigue = sitio?.hash === location.hash ? sitio : undefined;
    if (sigue || profundidad(destino) >= 1) olvidarSitio();
    // De una parte a otra se empieza siempre arriba, también con Atrás.
    const entrePartes = leyendo(actual) && leyendo(destino);
    if (cambia) {
      posiciones.set(clave(actual), scrollY);
      scrollTo(0, 0);
    }
    actual = destino;
    pintar(destino);
    if (!cambia) return;
    // El lector de pantalla y el teclado empiezan en el título de la pantalla nueva.
    titular()?.focus({ preventScroll: true });
    if (sigue) return scrollTo(0, sigue.y);
    // Al llegar a un módulo, el foco va a su nombre: en computador puede quedar abajo.
    if (destino.seccion === 'temario' && sentido !== 'atras' && destino.modulo) return document.getElementById('modulo-abierto')?.focus();
    const previa = posiciones.get(clave(destino));
    // Al avanzar se empieza por el principio, o donde diga la propia lección.
    if (sentido !== 'adelante' && !entrePartes && previa !== undefined) scrollTo(0, previa);
  };

  // La posición la recupera esta función: el navegador lo haría antes de tener la pantalla.
  history.scrollRestoration = 'manual';
  pintar(actual);
  titular();
  // La entrada animada espera a que la primera pantalla tenga sus datos y esté dibujada.
  void preparar(actual).then(() => requestAnimationFrame(() => requestAnimationFrame(() => window.appLista?.())));
  vigilarAusencia(() => actual, () => {
    turno++; // Lo que estuviera abriéndose ya no cuenta.
    history.pushState(null, '', enlaces.hoy);
    const hoy = leerRuta(enlaces.hoy);
    void preparar(hoy).then(() => mostrar(hoy));
  });
  addEventListener('hashchange', () => {
    const destino = leerRuta(location.hash);
    const mio = ++turno;
    void preparar(destino).then(() => {
      // Si mientras tanto se eligió otra, gana la última.
      if (mio === turno) transicionar(sentidoEntre(actual, destino), () => mostrar(destino));
    });
  });
}

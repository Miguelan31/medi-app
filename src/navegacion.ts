import { NOMBRE_APP } from './config.ts';
import { cargarBancos, cargarLeccion } from './data/contenido.ts';
import { prepararRonda } from './data/ronda.ts';
import { prepararProgreso, sesionEnMemoria } from './data/progreso.ts';
import { leerRuta, type Ruta } from './rutas.ts';
import { precargarFiguras } from './ui/lectura/graficas/FiguraDiferida.tsx';
import { transicionar, type Sentido } from './ui/transicion.ts';

/** Orden de las secciones en el menú: decide hacia qué lado se mueven. */
const ORDEN: Ruta['seccion'][] = ['hoy', 'temario', 'practica', 'repasar', 'progreso', 'buscar', 'perdida'];
/** Tiempo que la pantalla anterior espera a que la nueva tenga sus datos. */
const ESPERA_MAXIMA = 600;

/** Identifica la pantalla: cambiar de nivel en el temario no cuenta como pantalla nueva. */
export const clave = (ruta: Ruta): string => ('leccion' in ruta ? `${ruta.seccion}-${ruta.leccion.id}` : ruta.seccion);

function profundidad(ruta: Ruta): number {
  if (ruta.seccion === 'sesion' || ruta.seccion === 'repaso') return 1;
  if (ruta.seccion === 'leccion') return ruta.parte ? 3 : 1;
  return 'leccion' in ruta ? 2 : 0;
}

export function sentidoEntre(antes: Ruta, despues: Ruta): Sentido {
  if (clave(antes) === clave(despues)) return 'quieto';
  const salto = profundidad(despues) - profundidad(antes);
  if (salto) return salto > 0 ? 'adelante' : 'atras';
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

/** Escucha la dirección y dibuja cada pantalla. `pintar` debe dejarla lista antes de terminar. */
export function iniciarNavegacion(pintar: (ruta: Ruta) => void): void {
  const posiciones = new Map<string, number>();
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
    if (cambia) {
      posiciones.set(clave(actual), scrollY);
      scrollTo(0, 0);
    }
    actual = destino;
    pintar(destino);
    if (!cambia) return;
    // El lector de pantalla y el teclado empiezan en el título de la pantalla nueva.
    titular()?.focus({ preventScroll: true });
    // Desde Buscar se llega a un módulo ya abierto, que puede quedar abajo.
    const modulo = destino.seccion === 'temario' && sentido !== 'atras' && destino.modulo && document.getElementById(`modulo-${destino.modulo}`);
    if (modulo) return modulo.focus();
    const previa = posiciones.get(clave(destino));
    // Al avanzar se empieza por el principio, o donde diga la propia lección.
    if (sentido !== 'adelante' && previa !== undefined) scrollTo(0, previa);
  };

  // La posición la recupera esta función: el navegador lo haría antes de tener la pantalla.
  history.scrollRestoration = 'manual';
  pintar(actual);
  titular();
  addEventListener('hashchange', () => {
    const destino = leerRuta(location.hash);
    const mio = ++turno;
    void preparar(destino).then(() => {
      // Si mientras tanto se eligió otra, gana la última.
      if (mio === turno) transicionar(sentidoEntre(actual, destino), () => mostrar(destino));
    });
  });
}

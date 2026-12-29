import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { abrirYa } from '../../ui/Desplegable.tsx';
import { porcentaje, seCompleta } from '../../data/avance.ts';
import { enBarra, faltanPorVer, porDebajo, recienVistos, vistosAlAbrir } from '../../data/vistos.ts';
import { completarLectura, guardarLectura, lecturaEnMemoria, prepararProgreso } from '../../data/progreso.ts';

/** `antes`: ya estaba completado al abrir. `ahora`: se completó en esta lectura, por primera vez. */
export type Completado = 'no' | 'antes' | 'ahora';

const ESPERA_GUARDAR = 400;

/** Lleva a un título. Si es el de una lista plegada, la abre antes para que quepa desde arriba. */
function llevar(titulo: Element): HTMLElement {
  const fila = titulo.closest('summary');
  if (fila?.parentElement instanceof HTMLDetailsElement) abrirYa(fila.parentElement);
  const destino = fila ?? (titulo as HTMLElement);
  destino.scrollIntoView();
  return destino;
}

/**
 * Sigue el apartado que se lee, escribe el porcentaje leído, guarda el punto y lo recupera al volver.
 * Al ver todos los apartados completa el tema; un salto desde el índice no cuenta los que quedan en medio. Con `parte` es una consulta desde Práctica: abre ahí y no guarda ni completa.
 */
export function usePuntoLectura(id: string, secciones: string[], texto: { current: HTMLElement | null }, leido: { current: HTMLElement | null }, parte?: string) {
  const [activo, setActivo] = useState<string>();
  const terminada = useRef(false);
  const [completado, setCompletado] = useState<Completado>('no');
  const [faltan, setFaltan] = useState(() => faltanPorVer(secciones, new Set(vistosAlAbrir(secciones, lecturaEnMemoria(id)?.lectura))));
  /** Se llegó al final del texto con apartados sin ver. */
  const [alFinal, setAlFinal] = useState(false);
  const saltar = useRef<(() => void) | undefined>(undefined);

  // Antes de mostrarse, para que la lección aparezca ya en su punto.
  useLayoutEffect(() => {
    const hoja = texto.current;
    if (!hoja) return;
    const apartados = [...hoja.querySelectorAll<HTMLElement>('[data-seccion]')];
    // Lo que hay que leer termina en el último apartado antes de las fuentes.
    const final = apartados[apartados.findIndex((a) => a.dataset.seccion === 'fuentes') - 1] ?? hoja;
    let punto: { seccion: string; dentro: number } | undefined;
    let cuadro = 0;
    let espera: ReturnType<typeof setTimeout> | undefined;
    let vivo = true;
    const vistos = new Set<string>();
    let debajo: ReadonlySet<string> = new Set();
    let altura = scrollY;
    // La línea de lectura está en el primer cuarto de la pantalla.
    const linea = (): number => innerHeight / 4;

    const medir = (): void => {
      cuadro = 0;
      const caja = hoja.getBoundingClientRect();
      const leidoYa = porcentaje(-caja.top, final.getBoundingClientRect().bottom - caja.top - innerHeight);
      const medidas = apartados.slice(0, secciones.length).map((a) => {
        const { top, bottom } = a.getBoundingClientRect();
        return { id: a.dataset.seccion ?? '', inicio: top, fin: bottom };
      });
      // Si de una vez se avanza más de una pantalla, lo de en medio no llegó a verse.
      const nuevos = recienVistos(medidas, innerHeight, Math.abs(scrollY - altura) > innerHeight ? new Set() : debajo).filter((s) => !vistos.has(s));
      debajo = porDebajo(medidas, innerHeight);
      altura = scrollY;
      for (const s of nuevos) vistos.add(s);
      const pendientes = faltanPorVer(secciones, vistos);
      if (nuevos.length > 0) setFaltan(pendientes);
      setAlFinal((ya) => ya || (medidas.at(-1)?.fin ?? 0) <= innerHeight + 1);
      if (leido.current && !terminada.current) leido.current.textContent = `${enBarra(leidoYa, parte === undefined ? pendientes.length : 0)}\u00a0%`;
      const actual = apartados.findLast((a) => a.getBoundingClientRect().top <= linea()) ?? apartados[0];
      if (!actual?.dataset.seccion) return;
      const { top, height } = actual.getBoundingClientRect();
      punto = { seccion: actual.dataset.seccion, dentro: Math.min(1, Math.max(0, (linea() - top) / height)) };
      setActivo(punto.seccion);
      if (!terminada.current && seCompleta(pendientes.length, parte !== undefined)) completar(punto);
    };
    const marcar = (cuando: Completado): void => {
      terminada.current = cuando !== 'no';
      setCompletado(cuando);
      if (leido.current && terminada.current) {
        leido.current.textContent = 'Completado';
        leido.current.dataset.completado = '';
      }
    };
    /** Se guarda en el momento, sin esperar a salir. Si falla, se intenta otra vez al seguir leyendo. */
    const completar = (lugar: { seccion: string; dentro: number }): void => {
      terminada.current = true;
      completarLectura({ leccion: id, ...lugar }).then(
        (primera) => vivo && marcar(primera ? 'ahora' : 'antes'),
        () => void (terminada.current = false),
      );
    };
    const guardar = (): void => {
      clearTimeout(espera);
      espera = undefined;
      if (punto && !parte) void guardarLectura({ leccion: id, ...punto, terminada: terminada.current, vistos: [...vistos] }).catch(() => undefined);
    };
    const alMover = (): void => {
      cuadro ||= requestAnimationFrame(medir);
      clearTimeout(espera);
      espera = setTimeout(guardar, ESPERA_GUARDAR);
    };
    const alOcultar = (): void => {
      if (espera !== undefined) guardar();
    };

    const empezar = (): void => {
      if (!vivo) return;
      const previa = lecturaEnMemoria(id)?.lectura;
      marcar(previa?.terminada ? 'antes' : 'no');
      for (const s of vistosAlAbrir(secciones, previa)) vistos.add(s);
      setFaltan(faltanPorVer(secciones, vistos));
      setAlFinal(false);
      const destino = apartados.find((a) => a.dataset.seccion === previa?.seccion);
      // Una lección terminada se abre desde el principio.
      const consulta = parte && hoja.querySelector(`[data-parte="${CSS.escape(parte)}"], [data-seccion="${CSS.escape(parte)}"] h2`);
      if (consulta) llevar(consulta);
      else if (previa && destino && !previa.terminada && scrollY === 0) {
        const { top, height } = destino.getBoundingClientRect();
        scrollTo(0, top + scrollY + height * previa.dentro - linea());
        // Vuelve a donde se leía: si el final de ese apartado ya está en pantalla, cuenta.
        debajo = new Set([previa.seccion]);
      }
      altura = scrollY;
      medir();
      saltar.current = () => {
        debajo = new Set();
        medir();
      };
      addEventListener('scroll', alMover, { passive: true });
      addEventListener('pagehide', alOcultar);
    };
    if (lecturaEnMemoria(id) && document.fonts.status === 'loaded') empezar();
    else void Promise.all([prepararProgreso(), document.fonts.ready]).then(empezar);
    return () => {
      vivo = false;
      saltar.current = undefined;
      alOcultar();
      cancelAnimationFrame(cuadro);
      removeEventListener('scroll', alMover);
      removeEventListener('pagehide', alOcultar);
    };
  }, [id, parte]);

  const ir = (seccion: string): void => {
    const titulo = texto.current?.querySelector<HTMLElement>(`[data-seccion="${seccion}"] h2`);
    if (!titulo) return;
    llevar(titulo).focus({ preventScroll: true });
    saltar.current?.();
  };
  return { activo, ir, completado, faltan, alFinal };
}

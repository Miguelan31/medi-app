import { useLayoutEffect } from 'preact/hooks';
import { parteCon, type Parte } from '../../data/partes.ts';
import { lecturaEnMemoria } from '../../data/progreso.ts';
import type { useAvance } from './useAvance.ts';

const ESPERA_GUARDAR = 400;

interface Props {
  id: string;
  partes: Parte[];
  parte: Parte;
  avance: ReturnType<typeof useAvance>;
  /** Abierta desde una pregunta: lleva a ese subtítulo y no guarda ni marca nada. */
  consulta: string | undefined;
  hoja: { current: HTMLElement | null };
  /** Marca del final del texto. Llegar a verla es haber leído la parte. */
  final: { current: HTMLElement | null };
}

/** Guarda por dónde se va, lo recupera al volver y anota la parte como leída al llegar a su final. */
export function usePuntoLectura({ id, partes, parte, avance, consulta, hoja, final }: Props): void {
  const { listo, anotar } = avance;
  useLayoutEffect(() => {
    const [texto, fin] = [hoja.current, final.current];
    if (!texto || !fin || !listo) return;
    let vivo = true;
    let leida = avance.leidas.has(parte.id);
    let cuadro = 0;
    let espera: ReturnType<typeof setTimeout> | undefined;
    // La línea de lectura está en el primer cuarto de la pantalla.
    const linea = (): number => innerHeight / 4;
    const punto = (): { seccion: string; dentro: number } => {
      const { top, height } = texto.getBoundingClientRect();
      return { seccion: parte.id, dentro: scrollY ? Math.min(1, Math.max(0, (linea() - top) / height)) : 0 };
    };
    const guardar = (): void => {
      clearTimeout(espera);
      espera = undefined;
      anotar(punto());
    };
    const medir = (): void => {
      cuadro = 0;
      const abajo = document.querySelector('[data-flota="abajo"]')?.getBoundingClientRect().top ?? innerHeight;
      if (leida || fin.getBoundingClientRect().top > abajo + 1) return;
      leida = true;
      anotar(punto(), parte);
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
      if (consulta) {
        if (consulta !== parte.id) texto.querySelector(`[data-parte="${CSS.escape(consulta)}"]`)?.scrollIntoView();
        return;
      }
      const previa = lecturaEnMemoria(id)?.lectura;
      if (previa && !leida && previa.dentro > 0 && scrollY === 0 && parteCon(partes, previa.seccion) === parte) {
        const { top, height } = texto.getBoundingClientRect();
        scrollTo(0, top + scrollY + height * previa.dentro - linea());
      }
      guardar();
      medir();
      addEventListener('scroll', alMover, { passive: true });
      addEventListener('resize', alMover);
      addEventListener('pagehide', alOcultar);
    };
    // Antes de mostrarse, para que aparezca ya en su punto.
    if (document.fonts.status === 'loaded') empezar();
    else void document.fonts.ready.then(empezar);
    return () => {
      vivo = false;
      alOcultar();
      cancelAnimationFrame(cuadro);
      removeEventListener('scroll', alMover);
      removeEventListener('resize', alMover);
      removeEventListener('pagehide', alOcultar);
    };
  }, [listo]);
}

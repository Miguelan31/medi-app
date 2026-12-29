import { useLayoutEffect, useRef } from 'preact/hooks';
import { AVISO_MEDICO, NOMBRE_APP } from '../config.ts';
import { enlaces } from './enlaces.ts';
import { useAlto, useTeclado } from './flotante.ts';
import { Icono } from './Icono.tsx';
import './navegacion.css';

/** Para añadir una sección basta con una línea aquí, su enlace y su icono: el menú se reparte solo. */
const SECCIONES = [
  { id: 'hoy', nombre: 'Hoy' },
  { id: 'temario', nombre: 'Temario' },
  { id: 'practica', nombre: 'Práctica' },
  { id: 'repasar', nombre: 'Repasar' },
  { id: 'progreso', nombre: 'Progreso' },
] as const;

/** Lleva el indicador hasta el enlace de la sección abierta, también cuando cambia el tamaño del menú. */
function useIndicador(menu: { current: HTMLElement | null }, actual: string) {
  const indicador = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const nav = menu.current;
    if (!nav) return;
    const colocar = (): void => {
      const marca = indicador.current;
      const enlace = nav.parentElement?.querySelector<HTMLElement>('[aria-current]');
      if (!marca) return;
      // En celular, Buscar y Ajustes están arriba, fuera del menú: el indicador solo se apaga.
      const alcanza = enlace && (nav.contains(enlace) || getComputedStyle(nav).position !== 'fixed');
      marca.style.opacity = alcanza ? '1' : '0';
      if (!alcanza) return;
      // Medidas sin transformaciones: el menú puede estar a medio esconder.
      const fuera = nav.contains(enlace) ? { x: 0, y: 0 } : { x: nav.offsetLeft, y: nav.offsetTop };
      marca.style.width = `${enlace.offsetWidth}px`;
      marca.style.height = `${enlace.offsetHeight}px`;
      marca.style.transform = `translate(${enlace.offsetLeft - fuera.x}px, ${enlace.offsetTop - fuera.y}px)`;
    };
    colocar();
    const observador = new ResizeObserver(colocar);
    observador.observe(nav);
    return () => observador.disconnect();
  }, [actual]);
  return indicador;
}

/** Celular: marca, Buscar y Ajustes arriba, y menú flotante abajo. Computador: todo en un panel lateral flotante. */
export function Navegacion({ actual }: { actual: string }) {
  const menu = useRef<HTMLElement>(null);
  useAlto(menu, '--alto-flotante');
  const indicador = useIndicador(menu, actual);
  const teclado = useTeclado();
  const marcar = (id: string) => (actual === id ? { 'aria-current': 'page' as const } : {});
  return (
    <header class="cabecera">
      <div class="cabecera-fila">
        <a class="marca" href={enlaces.hoy}>{NOMBRE_APP}</a>
        <div class="nav-extra">
          <a class="nav-enlace" href={enlaces.buscar} {...marcar('buscar')}><Icono nombre="buscar" /><span>Buscar</span></a>
          <a class="nav-enlace nav-ajustes" href={enlaces.ajustes} {...marcar('ajustes')}><Icono nombre="ajustes" /><span>Ajustes</span></a>
        </div>
      </div>
      <nav ref={menu} class={`secciones vidrio${teclado ? ' secciones-oculta' : ''}`} aria-label="Secciones">
        <span ref={indicador} class="indicador" />
        {SECCIONES.map(({ id, nombre }) => (
          <a key={id} class="nav-enlace" href={enlaces[id]} {...marcar(id)}>
            <Icono nombre={id} /><span>{nombre}</span>
          </a>
        ))}
      </nav>
      <p class="aviso-medico">{AVISO_MEDICO}.</p>
    </header>
  );
}

/** En celular el aviso cierra cada página; en computador ya está en el panel lateral. */
export const PieAviso = () => <footer class="pie-aviso">{AVISO_MEDICO}.</footer>;

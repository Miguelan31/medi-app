import { useRef } from 'preact/hooks';
import { AVISO_MEDICO, NOMBRE_APP } from '../config.ts';
import { enlaces } from './enlaces.ts';
import { useAlto, useBajando, useTeclado } from './flotante.ts';
import { Icono } from './Icono.tsx';
import './navegacion.css';

/** Para añadir una sección basta con una línea aquí, su enlace y su icono: el menú se reparte solo. */
const SECCIONES = [
  { id: 'hoy', nombre: 'Hoy' },
  { id: 'temario', nombre: 'Temario' },
  { id: 'repasar', nombre: 'Repasar' },
  { id: 'progreso', nombre: 'Progreso' },
] as const;

interface Props {
  actual: string;
  /** En la lectura, el menú se esconde al bajar. */
  leyendo: boolean;
}

/** Celular: marca arriba y menú flotante abajo. Computador: todo en un panel lateral flotante. */
export function Navegacion({ actual, leyendo }: Props) {
  const menu = useRef<HTMLElement>(null);
  useAlto(menu, '--alto-flotante');
  const bajando = useBajando(leyendo);
  const teclado = useTeclado();
  const marcar = (id: string) => (actual === id ? { 'aria-current': 'page' as const } : {});
  return (
    <header class="cabecera">
      <div class="cabecera-fila">
        <a class="marca" href={enlaces.hoy}>{NOMBRE_APP}</a>
        <a class="nav-enlace nav-buscar" href={enlaces.buscar} {...marcar('buscar')}>
          <Icono nombre="buscar" /><span>Buscar</span>
        </a>
      </div>
      <nav ref={menu} class={`secciones vidrio${bajando || teclado ? ' secciones-oculta' : ''}`} aria-label="Secciones">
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

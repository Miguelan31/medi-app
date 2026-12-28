import { AVISO_MEDICO, NOMBRE_APP } from '../config.ts';
import { enlaces } from './enlaces.ts';
import { Icono } from './Icono.tsx';
import './navegacion.css';

const SECCIONES = [
  { id: 'hoy', nombre: 'Hoy' },
  { id: 'temario', nombre: 'Temario' },
  { id: 'repasar', nombre: 'Repasar' },
  { id: 'progreso', nombre: 'Progreso' },
] as const;

/** Celular: marca arriba y secciones abajo. Computador: todo en el menú lateral. */
export function Navegacion({ actual }: { actual: string }) {
  const marcar = (id: string) => (actual === id ? { 'aria-current': 'page' as const } : {});
  return (
    <header class="cabecera">
      <div class="cabecera-fila">
        <a class="marca" href={enlaces.hoy}>
          <img src={`${import.meta.env.BASE_URL}icono.svg`} alt="" width="28" height="28" />
          {NOMBRE_APP}
        </a>
        <a class="nav-enlace nav-buscar" href={enlaces.buscar} {...marcar('buscar')}>
          <Icono nombre="buscar" /><span>Buscar</span>
        </a>
      </div>
      <nav class="secciones" aria-label="Secciones">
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

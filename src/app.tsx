import { useRef } from 'preact/hooks';
import { Ajustes } from './features/ajustes/Ajustes.tsx';
import { Buscar } from './features/buscar/Buscar.tsx';
import { Hoy } from './features/hoy/Hoy.tsx';
import { Leccion } from './features/leccion/Leccion.tsx';
import { Preguntas } from './features/leccion/Preguntas.tsx';
import { Practica } from './features/practica/Practica.tsx';
import { Sesion } from './features/practica/Sesion.tsx';
import { Progreso } from './features/progreso/Progreso.tsx';
import { Repasar } from './features/repasar/Repasar.tsx';
import { Repaso } from './features/repasar/Repaso.tsx';
import { Temario } from './features/temario/Temario.tsx';
import { clave } from './navegacion.ts';
import type { Ruta } from './rutas.ts';
import { AvisoActualizacion } from './ui/AvisoActualizacion.tsx';
import { Boton } from './ui/Boton.tsx';
import { enlaces } from './ui/enlaces.ts';
import { EstadoVacio } from './ui/EstadoVacio.tsx';
import { Navegacion, PieAviso } from './ui/Navegacion.tsx';
import { TituloPagina } from './ui/TituloPagina.tsx';
import './app.css';

const Perdida = () => (
  <div class="pila">
    <TituloPagina>Página no encontrada</TituloPagina>
    <EstadoVacio titulo="Esta dirección no existe" accion={<Boton href={enlaces.hoy}>Ir a Hoy</Boton>}>
      Puede que el enlace esté incompleto o sea antiguo.
    </EstadoVacio>
  </div>
);

function Pantalla({ ruta }: { ruta: Ruta }) {
  switch (ruta.seccion) {
    case 'hoy': return <Hoy />;
    case 'temario': return <Temario nivel={ruta.nivel} modulo={ruta.modulo} />;
    case 'leccion': return <Leccion ficha={ruta.leccion} lugar={ruta.lugar} />;
    case 'preguntas': return <Preguntas ficha={ruta.leccion} />;
    case 'practica': return <Practica />;
    case 'sesion': return <Sesion />;
    case 'repasar': return <Repasar />;
    case 'repaso': return <Repaso />;
    case 'progreso': return <Progreso />;
    case 'ajustes': return <Ajustes />;
    case 'buscar': return <Buscar />;
    case 'perdida': return <Perdida />;
  }
}

const EN_LECCION = ['leccion', 'preguntas'];
/** Pantallas de una sola pregunta, sin las otras columnas. */
const EN_PREGUNTAS = ['sesion', 'repaso'];

/** Sección del menú que se marca en cada pantalla. */
function seccionDe(ruta: Ruta): string {
  if (ruta.seccion === 'sesion') return 'practica';
  if (ruta.seccion === 'repaso') return 'repasar';
  if (ruta.seccion === 'leccion' && ruta.lugar.en === 'consulta') return { practica: 'practica', repaso: 'repasar', preguntas: 'temario' }[ruta.lugar.desde];
  return EN_LECCION.includes(ruta.seccion) ? 'temario' : ruta.seccion;
}

export function App({ ruta }: { ruta: Ruta }) {
  const principal = useRef<HTMLElement>(null);
  const enLeccion = EN_LECCION.includes(ruta.seccion);
  return (
    <div class={enLeccion || EN_PREGUNTAS.includes(ruta.seccion) ? 'marco marco-leccion' : 'marco'}>
      <div class="fondo" />
      <button type="button" class="saltar" onClick={() => principal.current?.focus()}>Saltar al contenido</button>
      <Navegacion actual={seccionDe(ruta)} />
      <main ref={principal} tabIndex={-1}><div key={clave(ruta)} class="pagina entra"><Pantalla ruta={ruta} /><PieAviso /></div></main>
      <AvisoActualizacion />
    </div>
  );
}

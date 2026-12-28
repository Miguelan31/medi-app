import { useEffect, useRef } from 'preact/hooks';
import { NOMBRE_APP } from './config.ts';
import { Buscar } from './features/buscar/Buscar.tsx';
import { Hoy } from './features/hoy/Hoy.tsx';
import { Leccion } from './features/leccion/Leccion.tsx';
import { Preguntas } from './features/leccion/Preguntas.tsx';
import { Progreso } from './features/progreso/Progreso.tsx';
import { Repasar } from './features/repasar/Repasar.tsx';
import { Temario } from './features/temario/Temario.tsx';
import { VistaMateria } from './features/temario/VistaMateria.tsx';
import { useRuta, type Ruta } from './rutas.ts';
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
    case 'temario': return <Temario />;
    case 'materia': return <VistaMateria materia={ruta.materia} nivel={ruta.nivel} />;
    case 'leccion': return <Leccion ficha={ruta.leccion} />;
    case 'preguntas': return <Preguntas key="todas" ficha={ruta.leccion} />;
    case 'pendientes': return <Preguntas key="pendientes" ficha={ruta.leccion} soloPendientes />;
    case 'repasar': return <Repasar />;
    case 'progreso': return <Progreso />;
    case 'buscar': return <Buscar />;
    case 'perdida': return <Perdida />;
  }
}

/** Identifica la pantalla: cambiar de nivel dentro de una materia no cuenta como pantalla nueva. */
function clave(ruta: Ruta): string {
  if (ruta.seccion === 'materia') return ruta.materia.id;
  return 'leccion' in ruta ? `${ruta.seccion}-${ruta.leccion.id}` : ruta.seccion;
}
const EN_LECCION = ['leccion', 'preguntas', 'pendientes'];
const EN_TEMARIO = ['materia', ...EN_LECCION];

export function App() {
  const ruta = useRuta();
  const principal = useRef<HTMLElement>(null);
  const primera = useRef(true);
  const pantalla = clave(ruta);

  // Al cambiar de pantalla, el lector de pantalla y el teclado empiezan en su título.
  useEffect(() => {
    const titulo = principal.current?.querySelector('h1');
    document.title = pantalla === 'hoy' ? NOMBRE_APP : `${titulo?.textContent ?? ''} | ${NOMBRE_APP}`;
    if (!primera.current) {
      scrollTo(0, 0);
      titulo?.focus({ preventScroll: true });
    }
    primera.current = false;
  }, [pantalla]);

  return (
    <div class={EN_LECCION.includes(ruta.seccion) ? 'marco marco-leccion' : 'marco'}>
      <div class="fondo" />
      <button type="button" class="saltar" onClick={() => principal.current?.focus()}>Saltar al contenido</button>
      <Navegacion actual={EN_TEMARIO.includes(ruta.seccion) ? 'temario' : ruta.seccion} leyendo={ruta.seccion === 'leccion'} />
      <main ref={principal} tabIndex={-1}><div key={pantalla} class="pagina entra"><Pantalla ruta={ruta} /><PieAviso /></div></main>
      <AvisoActualizacion />
    </div>
  );
}

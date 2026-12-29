import { useState } from 'preact/hooks';
import { buscarLeccion } from '../../data/contenido.ts';
import type { Sesion } from '../../data/esquema.ts';
import type { Banco, Clave } from '../../data/practica.ts';
import { buscarVersion } from '../../data/versiones.ts';
import { guardarIntento, guardarSesion } from '../../data/progreso.ts';
import { empezarSesion } from '../../data/sesion.ts';
import { AvancePreguntas } from '../../ui/pregunta/AvancePreguntas.tsx';
import { PreguntaDePractica } from '../../ui/pregunta/PreguntaPractica.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { suavizar } from '../../ui/transicion.ts';
import { Resultado } from './Resultado.tsx';

/** Recorre las preguntas. Cada paso se guarda antes de mostrarse, para poder continuar donde se dejó. */
export function Recorrido({ inicial, bancos }: { inicial: Sesion; bancos: Banco[] }) {
  const [sesion, setSesion] = useState(inicial);
  const [fallo, setFallo] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  /** Al abrir la pantalla el foco lo recibe su título; después sigue a lo que cambia. */
  const enfocar = sesion !== inicial;

  const avanzar = async (guardar: () => Promise<Sesion>): Promise<void> => {
    if (ocupado) return;
    setOcupado(true);
    try {
      const nueva = await guardar();
      suavizar(() => { setSesion(nueva); setFallo(false); setOcupado(false); });
    } catch {
      setFallo(true);
      setOcupado(false);
    }
  };
  const aviso = fallo && <p role="alert" class="practica-error">No pudimos guardar este paso en el dispositivo. Vuelve a intentarlo.</p>;

  const turno = sesion.preguntas[sesion.posicion];
  const banco = bancos.find((b) => b.leccion === turno?.leccion);
  const original = banco?.preguntas.find((p) => p.id === turno?.pregunta);
  const pregunta = original && buscarVersion(original, turno?.version);
  if (!turno || !banco || !pregunta) {
    const repetir = (claves: Clave[]): void => void avanzar(() => empezarSesion(claves));
    return <Resultado sesion={sesion} bancos={bancos} alRepetir={repetir} enfocar={enfocar} aviso={aviso} />;
  }

  const comprobar = (elegida: string): void => void avanzar(async () => {
    const nueva = { ...sesion, preguntas: sesion.preguntas.map((p) => (p === turno ? { ...p, elegida } : p)) };
    const acertada = pregunta.opciones.some((o) => o.id === elegida && o.correcta === true);
    await guardarIntento({ leccion: turno.leccion, pregunta: turno.pregunta, version: turno.version, acertada }, nueva);
    return nueva;
  });
  const seguir = (): void => void avanzar(async () => {
    const nueva = { ...sesion, posicion: sesion.posicion + 1 };
    await guardarSesion(nueva);
    return nueva;
  });
  return (
    <>
      <AvancePreguntas texto="Pregunta" numero={sesion.posicion + 1} total={sesion.preguntas.length} salir={enlaces.practica} />
      <PreguntaDePractica key={`${sesion.fecha}-${sesion.posicion}`} pregunta={pregunta} banco={banco} tema={buscarLeccion(turno.leccion)?.titulo ?? ''}
        orden={turno.opciones} elegida={turno.elegida} seguir={sesion.posicion + 1 === sesion.preguntas.length ? 'Ver el resultado' : 'Siguiente pregunta'}
        enlace={enlaces.parte(turno.leccion, pregunta.seccion)} alComprobar={comprobar} alSeguir={seguir} enfocar={enfocar} aviso={aviso} />
    </>
  );
}

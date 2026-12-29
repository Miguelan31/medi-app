import { useState } from 'preact/hooks';
import { leccionesDe, tienePractica } from '../../data/contenido.ts';
import { NIVELES, type NivelId } from '../../data/materias.ts';
import { ajustarCantidad, elegibles, TIPOS_ELEGIBLES, type Eleccion, type ResumenPractica, type TipoElegible } from '../../data/practica.ts';
import { recordarEleccion } from '../../data/progreso.ts';
import { empezarSesion } from '../../data/sesion.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Pestanas } from '../../ui/Pestanas.tsx';
import { suavizar } from '../../ui/transicion.ts';
import { Cantidad } from './Cantidad.tsx';
import { Temas } from './Temas.tsx';
import { Tipos } from './Tipos.tsx';

const conPreguntas = (nivel: NivelId) => leccionesDe(nivel).filter(tienePractica);
/** Solo se elige nivel cuando hay más de uno con preguntas. */
const LISTOS = NIVELES.filter((n) => conPreguntas(n.id).length > 0);

/** La primera vez se proponen todos los temas y 10 preguntas. */
function inicial(previa: Eleccion | undefined, nivel: NivelId): Eleccion & { tipo: TipoElegible } {
  const pedido = previa?.nivel ?? nivel;
  const suyo = LISTOS.find((n) => n.id === pedido)?.id ?? LISTOS[0]?.id ?? pedido;
  const ids = conPreguntas(suyo).map((l) => l.id);
  if (!previa || previa.nivel !== suyo) return { nivel: suyo, temas: ids, tipo: 'todas', cantidad: 10, personal: false };
  const temas = previa.temas.filter((t) => ids.includes(t));
  return { ...previa, temas: temas.length ? temas : ids, tipo: previa.tipo ?? 'todas' };
}

interface Props {
  eleccion: Eleccion | undefined;
  nivelInicial: NivelId;
  ultimas: ResumenPractica['ultimas'];
}

/** Temas, tipo de preguntas y cantidad. La última elección se recuerda al empezar. */
export function Elegir({ eleccion, nivelInicial, ultimas }: Props) {
  const [elegido, setElegido] = useState(() => inicial(eleccion, nivelInicial));
  const [aviso, setAviso] = useState<string>();
  const [ocupado, setOcupado] = useState(false);
  const { nivel, temas } = elegido;
  const listos = conPreguntas(nivel);
  const marcados = listos.filter((l) => temas.includes(l.id));
  const de = (t: TipoElegible) => elegibles(marcados, t, ultimas);
  const cuantas = Object.fromEntries((Object.keys(TIPOS_ELEGIBLES) as TipoElegible[]).map((t) => [t, de(t).length])) as Record<TipoElegible, number>;
  // Se ajusta solo lo que se muestra: al cambiar de temas vuelve lo que se había pedido.
  const tipo = cuantas[elegido.tipo] ? elegido.tipo : 'todas';
  const claves = de(tipo);
  const { cantidad, personal } = ajustarCantidad(elegido, claves.length);

  const cambiar = (parte: Partial<typeof elegido>): void => {
    setAviso(undefined);
    setElegido((e) => ({ ...e, ...parte }));
  };
  const empezar = async (): Promise<void> => {
    if (!claves.length) return setAviso('Elige al menos un tema.');
    setAviso(undefined);
    setOcupado(true);
    try {
      await empezarSesion(claves, cantidad, tipo === 'caso' || tipo === 'concepto' ? tipo : undefined);
      await recordarEleccion({ nivel, temas, tipo, cantidad, personal }).catch(() => undefined);
      location.hash = enlaces.sesion;
    } catch {
      setAviso('No pudimos abrir las preguntas. Necesitas internet la primera vez que practicas cada tema.');
      setOcupado(false);
    }
  };

  if (!listos.length) return <p class="secundario">Las preguntas están en preparación. Aparecerán aquí cuando estén revisadas.</p>;
  return (
    <>
      {LISTOS.length > 1 && (
        <Pestanas id="practica-nivel" etiqueta="Nivel" opciones={LISTOS} activa={nivel}
          alElegir={(id) => suavizar(() => cambiar({ nivel: id, temas: conPreguntas(id).map((l) => l.id) }))} />
      )}
      <div id="practica-nivel-panel" class="practica-panel" {...(LISTOS.length > 1 && { role: 'tabpanel', 'aria-labelledby': `practica-nivel-${nivel}` })}>
        <Temas temas={listos} elegidos={temas} alElegir={(t) => cambiar({ temas: t })} />
        <Tipos elegido={tipo} cuantas={cuantas} alElegir={(t) => cambiar({ tipo: t })} />
      </div>
      <div class="practica-empezar">
        <Cantidad cantidad={cantidad} personal={personal} disponibles={claves.length} alElegir={cambiar} />
        {aviso && <p role="alert" class="practica-error">{aviso}</p>}
        <Boton ocupado={ocupado} onClick={() => void empezar()}>
          {!claves.length ? 'Elige un tema' : cantidad === 1 ? 'Empezar 1 pregunta' : `Empezar ${cantidad} preguntas`}
        </Boton>
      </div>
    </>
  );
}

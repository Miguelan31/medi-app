import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import type { FichaPublicada } from '../../data/contenido.ts';
import type { Leccion } from '../../data/leccion.ts';
import { Boton } from '../../ui/Boton.tsx';
import { Dialogo } from '../../ui/Dialogo.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Bloques } from '../../ui/lectura/Bloques.tsx';
import { Indice } from '../../ui/lectura/Indice.tsx';
import { FuentesPlegables } from '../../ui/lectura/FuentesPlegables.tsx';
import { ListaFuentes } from '../../ui/lectura/ListaFuentes.tsx';
import { Apartado, PlantillaLectura } from '../../ui/lectura/PlantillaLectura.tsx';
import { SiguienteLeccion } from './SiguienteLeccion.tsx';
import { TemaCompletado } from './TemaCompletado.tsx';
import { usePuntoLectura } from './usePuntoLectura.ts';

interface Props {
  ficha: FichaPublicada;
  leccion: Leccion;
  /** Apartado o subtítulo en el que se abre, en lugar del punto guardado. */
  parte: string | undefined;
  volver: { href: string; texto: string };
  encabezado: ComponentChildren;
}

/** Lecciones con las fuentes abiertas: se conservan así al volver, mientras la app siga abierta. */
const abiertas = new Set<string>();

const FINALES = [
  { id: 'fuentes', titulo: 'Fuentes' },
  { id: 'preguntas', titulo: 'Comprueba lo que recuerdas' },
];

export function TextoLeccion({ ficha, leccion, parte, volver, encabezado }: Props) {
  const texto = useRef<HTMLElement>(null);
  const leido = useRef<HTMLSpanElement>(null);
  const [cita, setCita] = useState<string[]>();
  const { secciones, fuentes, preguntas } = leccion;
  const { activo, ir, completado, faltan, alFinal } = usePuntoLectura(ficha.id, secciones.map((s) => s.id), texto, leido, parte);
  return (
    <>
      <PlantillaLectura volver={volver} titulo={ficha.titulo}
        encabezado={encabezado} texto={texto} leido={leido}
        indice={<Indice apartados={[...secciones, ...FINALES]} activo={activo} alElegir={ir} />}>
        {secciones.map((s) => (
          <Apartado key={s.id} id={s.id} titulo={s.titulo}>
            <Bloques bloques={s.bloques} fuentes={fuentes} alCitar={setCita} />
          </Apartado>
        ))}
        <TemaCompletado ficha={ficha} completado={completado} consulta={parte !== undefined}
          faltan={secciones.filter((s) => faltan.includes(s.id))} alFinal={alFinal} alElegir={ir} />
        <section class="apartado" data-seccion="fuentes">
          <FuentesPlegables cantidad={fuentes.length} titulo="h2" abierto={abiertas.has(ficha.id)}
            alCambiar={(abierto) => void (abierto ? abiertas.add(ficha.id) : abiertas.delete(ficha.id))}>
            <ListaFuentes fuentes={fuentes} />
          </FuentesPlegables>
        </section>
        <Apartado id="preguntas" titulo="Comprueba lo que recuerdas">
          <p>Son {preguntas.length} preguntas para responder de memoria. Sirven de repaso: hazlas cuando quieras. El tema queda completado al leerlo hasta el 100 %.</p>
          <div><Boton href={enlaces.preguntas(ficha.id)}>Responder las preguntas</Boton></div>
        </Apartado>
        <SiguienteLeccion ficha={ficha} />
      </PlantillaLectura>
      {cita && (
        <Dialogo titulo={cita.length > 1 ? 'Fuentes de este dato' : 'Fuente de este dato'} variante="hoja"
          onCerrar={() => setCita(undefined)}>
          {(cerrar) => (
            <>
              <ListaFuentes fuentes={fuentes} ids={cita} />
              <Boton variante="secundario" onClick={cerrar}>Seguir leyendo</Boton>
            </>
          )}
        </Dialogo>
      )}
    </>
  );
}

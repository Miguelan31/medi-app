import { useMemo, useRef, useState } from 'preact/hooks';
import type { FichaPublicada } from '../../data/contenido.ts';
import type { Leccion } from '../../data/leccion.ts';
import { citadas, type Parte } from '../../data/partes.ts';
import { Boton } from '../../ui/Boton.tsx';
import { Dialogo } from '../../ui/Dialogo.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Icono } from '../../ui/Icono.tsx';
import { FuentesPlegables } from '../../ui/lectura/FuentesPlegables.tsx';
import { ListaFuentes } from '../../ui/lectura/ListaFuentes.tsx';
import { ListaPartes, Tramos } from '../../ui/lectura/ListaPartes.tsx';
import { PlantillaLectura } from '../../ui/lectura/PlantillaLectura.tsx';
import { Trozos } from '../../ui/lectura/Trozos.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import type { Origen } from '../../rutas.ts';
import { filasDe } from './filas.ts';
import { useAvance } from './useAvance.ts';
import { usePuntoLectura } from './usePuntoLectura.ts';

interface Props {
  ficha: FichaPublicada;
  leccion: Leccion;
  partes: Parte[];
  parte: Parte;
  /** Apartado o subtítulo que se vino a consultar desde una pregunta, y a dónde se vuelve. */
  consulta: { lugar: string; desde: Origen; volver: { href: string; texto: string } } | undefined;
}

/** Partes con las fuentes abiertas: se conservan así al volver, mientras la app siga abierta. */
const abiertas = new Set<string>();

export function ParteTema({ ficha, leccion: { fuentes }, partes, parte, consulta }: Props) {
  const hoja = useRef<HTMLElement>(null);
  const final = useRef<HTMLSpanElement>(null);
  const [cita, setCita] = useState<string[]>();
  const [indice, setIndice] = useState(false);
  const elegida = useRef<string | undefined>(undefined);
  const avance = useAvance(ficha.id, partes, consulta !== undefined);
  usePuntoLectura({ id: ficha.id, partes, parte, avance, consulta: consulta?.lugar, hoja, final });
  const filas = filasDe(ficha.id, partes, avance.leidas, consulta?.desde);
  const usadas = useMemo(() => citadas(parte.bloques), [parte]);
  const orden = partes.indexOf(parte);
  const [anterior, siguiente] = [partes[orden - 1], partes[orden + 1]];
  const clave = `${ficha.id}/${parte.id}`;
  const pie = consulta ? <Boton href={consulta.volver.href}>{consulta.volver.texto}</Boton> : (
    <>
      {anterior && <Boton variante="secundario" href={enlaces.leer(ficha.id, anterior.id)}><Icono nombre="atras" /><span class="solo-lector">Anterior: {anterior.titulo}</span></Boton>}
      <Boton href={siguiente ? enlaces.leer(ficha.id, siguiente.id) : enlaces.fin(ficha.id)}>{siguiente ? `Siguiente: ${siguiente.titulo}` : 'Terminar el tema'}</Boton>
    </>
  );
  return (
    <>
      <PlantillaLectura texto={hoja} pie={pie}
        volver={{ href: enlaces.leccion(ficha.id), texto: 'Tema' }}
        arriba={<><span class="lectura-lugar">Parte {orden + 1} de {partes.length}</span><button type="button" class="lectura-ver-indice" onClick={() => setIndice(true)}>Índice</button></>}
        tramos={<Tramos partes={filas} actual={parte.id} />}
        indice={<nav aria-label="Partes del tema"><p>{ficha.titulo}</p><ListaPartes partes={filas} actual={parte.id} /></nav>}>
        <TituloPagina>{parte.titulo}</TituloPagina>
        <Trozos bloques={parte.bloques} fuentes={fuentes} alCitar={setCita} />
        <span ref={final} class="lectura-final" aria-hidden="true" />
        {usadas.length > 0 && (
          <FuentesPlegables cantidad={usadas.length} titulo="h2" rotulo="Fuentes de esta parte" abierto={abiertas.has(clave)}
            alCambiar={(abierto) => void (abierto ? abiertas.add(clave) : abiertas.delete(clave))}>
            <ListaFuentes fuentes={fuentes} ids={usadas} />
          </FuentesPlegables>
        )}
      </PlantillaLectura>
      {cita && (
        <Dialogo titulo={cita.length > 1 ? 'Fuentes de este dato' : 'Fuente de este dato'} variante="hoja" onCerrar={() => setCita(undefined)}>
          {(cerrar) => <><ListaFuentes fuentes={fuentes} ids={cita} /><Boton variante="secundario" onClick={cerrar}>Seguir leyendo</Boton></>}
        </Dialogo>
      )}
      {indice && (
        // Primero se cierra y después se va: así Atrás vuelve a esta parte y no a la hoja.
        <Dialogo titulo="Partes del tema" variante="hoja" onCerrar={() => { setIndice(false); if (elegida.current) location.hash = elegida.current; }}>
          {(cerrar) => <><ListaPartes partes={filas} actual={parte.id} alElegir={(href) => { elegida.current = href; cerrar(); }} /><Boton variante="secundario" onClick={cerrar}>Seguir leyendo</Boton></>}
        </Dialogo>
      )}
    </>
  );
}

import { useMemo } from 'preact/hooks';
import type { FichaPublicada } from '../../data/contenido.ts';
import type { Leccion as Contenido } from '../../data/leccion.ts';
import { dividir, parteCon } from '../../data/partes.ts';
import { nombreNivel } from '../../data/materias.ts';
import type { Lugar, Origen } from '../../rutas.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { FinTema } from './FinTema.tsx';
import { ParteTema } from './ParteTema.tsx';
import { PortadaTema } from './PortadaTema.tsx';
import { SinRevisar } from './SinRevisar.tsx';
import { SinLeccion } from './SinLeccion.tsx';
import { useLeccion } from './useLeccion.ts';
import { usePapel } from './usePapel.tsx';

interface Props {
  ficha: FichaPublicada;
  lugar: Lugar;
}

const volverA = (desde: Origen, id: string): { href: string; texto: string } => ({
  practica: { href: enlaces.sesion, texto: 'Volver a la práctica' },
  repaso: { href: enlaces.repaso, texto: 'Volver al repaso' },
  preguntas: { href: enlaces.preguntas(id), texto: 'Volver a las preguntas' },
})[desde];

function Abierta({ ficha, leccion, lugar }: Props & { leccion: Contenido }) {
  const partes = useMemo(() => dividir(leccion.secciones), [leccion]);
  const papel = usePapel(ficha, leccion, partes);
  const parte = 'parte' in lugar ? parteCon(partes, lugar.parte) : undefined;
  const encabezado = (
    <>
      <TituloPagina>{ficha.titulo}</TituloPagina>
      <p class="secundario">{nombreNivel(ficha.nivel)} · {ficha.publicada.minutos} min · {partes.length} partes</p>
      {ficha.publicada.borrador && <p class="etiqueta-borrador">Borrador sin revisar</p>}
      <SinRevisar ficha={ficha} />
    </>
  );
  return (
    <>
      {parte
        ? <ParteTema ficha={ficha} leccion={leccion} partes={partes} parte={parte}
            consulta={lugar.en === 'consulta' ? { lugar: lugar.parte, desde: lugar.desde, volver: volverA(lugar.desde, ficha.id) } : undefined} />
        : lugar.en === 'fin'
          ? <FinTema ficha={ficha} leccion={leccion} partes={partes} />
          : <PortadaTema ficha={ficha} partes={partes} encabezado={encabezado} />}
      {papel}
    </>
  );
}

export function Leccion({ ficha, lugar }: Props) {
  const estado = useLeccion(ficha);
  if (estado.fase === 'lista') return <Abierta ficha={ficha} leccion={estado.leccion} lugar={lugar} />;
  const volver = lugar.en === 'consulta' ? volverA(lugar.desde, ficha.id) : { href: enlaces.nivel(ficha.nivel), texto: 'Volver al temario' };
  return <div class="pila"><a class="volver" href={volver.href}>{volver.texto}</a><TituloPagina>{ficha.titulo}</TituloPagina><SinLeccion error={estado.fase === 'error'} reintentar={estado.reintentar} /></div>;
}

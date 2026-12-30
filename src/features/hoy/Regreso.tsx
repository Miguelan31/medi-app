import type { Estudio } from '../../data/progreso.ts';
import type { Sitio } from '../../data/regreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';

/** Lo que tocaba hoy, en una línea, si no es lo mismo que se ofrece seguir. */
function otra(hoy: Estudio['hoy'], sitio: Sitio): { href: string; texto: string } | undefined {
  if (hoy.estado === 'repasar' && sitio.hash !== enlaces.repaso) return { href: enlaces.repaso, texto: hoy.repasos === 1 ? 'Hacer 1 repaso' : `Hacer ${hoy.repasos} repasos` };
  if ('leccion' in hoy && !sitio.hash.startsWith(enlaces.leccion(hoy.leccion.id))) return { href: enlaces.leccion(hoy.leccion.id), texto: `${hoy.estado === 'empezar' ? 'Empezar' : 'Continuar'}: ${hoy.leccion.titulo}` };
  return undefined;
}

/** Al volver después de un rato: primero, seguir donde se estaba; debajo, lo que tocaba hoy. */
export function Regreso({ sitio, hoy }: { sitio: Sitio; hoy: Estudio['hoy'] }) {
  const tambien = otra(hoy, sitio);
  return (
    <>
      <p class="hoy-regreso">Sigue donde estabas</p>
      <h2>{sitio.titulo}</h2>
      <p class="secundario">{sitio.detalle}</p>
      <Boton href={sitio.hash}>Seguir</Boton>
      {tambien && <Boton variante="secundario" href={tambien.href}>{tambien.texto}</Boton>}
    </>
  );
}

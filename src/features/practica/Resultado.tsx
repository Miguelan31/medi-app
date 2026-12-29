import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { buscarLeccion } from '../../data/contenido.ts';
import type { Sesion } from '../../data/esquema.ts';
import type { Banco, Clave } from '../../data/practica.ts';
import { buscarVersion } from '../../data/versiones.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { Medidor } from '../../ui/Medidor.tsx';

interface Props {
  sesion: Sesion;
  bancos: Banco[];
  alRepetir: (falladas: Clave[]) => void;
  enfocar: boolean;
  aviso: ComponentChildren;
}

export function Resultado({ sesion, bancos, alRepetir, enfocar, aviso }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!enfocar) return;
    titulo.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
  }, []);
  const respuestas = sesion.preguntas.flatMap(({ leccion, pregunta: id, elegida, version }) => {
    const original = bancos.find((b) => b.leccion === leccion)?.preguntas.find((p) => p.id === id);
    const pregunta = original && buscarVersion(original, version);
    const mia = pregunta?.opciones.find((o) => o.id === elegida);
    const correcta = pregunta?.opciones.find((o) => o.correcta);
    return pregunta && correcta ? [{ leccion, pregunta, mia, correcta }] : [];
  });
  const falladas = respuestas.filter((r) => r.mia !== r.correcta);
  const temas = [...new Set(respuestas.map((r) => r.leccion))].map((leccion) => {
    const suyas = respuestas.filter((r) => r.leccion === leccion);
    return { leccion, cuenta: { hechas: suyas.filter((r) => r.mia === r.correcta).length, total: suyas.length } };
  });
  const repetir = falladas.length === 1 ? 'Repetir la fallada' : 'Repetir las falladas';
  return (
    <>
      <div class="panel-solido sesion-tarjeta">
        <h2 ref={titulo} class="resultado-titulo" tabIndex={-1}>Acertaste {respuestas.length - falladas.length} de {respuestas.length}</h2>
        {falladas.length > 0
          ? <p class="secundario">Las que fallaste vuelven mañana en Repasar.</p>
          : <p class="secundario">Respondiste bien todas las preguntas.</p>}
        <div class="resultado-temas">
          <h3>Por tema</h3>
          {temas.map((t) => <Medidor key={t.leccion} nombre={buscarLeccion(t.leccion)?.titulo ?? ''} cuenta={t.cuenta} />)}
        </div>
        <div class="acciones practica-acciones">
          {falladas.length > 0 && <Boton onClick={() => alRepetir(falladas.map((f) => ({ leccion: f.leccion, pregunta: f.pregunta.id })))}>{repetir}</Boton>}
          <Boton variante={falladas.length ? 'secundario' : 'principal'} href={enlaces.practica}>Nueva práctica</Boton>
        </div>
        {aviso}
      </div>
      {falladas.length > 0 && (
        <section class="panel-solido sesion-tarjeta" aria-labelledby="falladas-titulo">
          <h2 id="falladas-titulo">Para revisar</h2>
          <ul class="lista resultado-falladas">
            {falladas.map((f) => (
              <li key={`${f.leccion}/${f.pregunta.id}`}>
                <h3>{f.pregunta.enunciado}</h3>
                {f.mia && <p><strong>Tu respuesta:</strong> {f.mia.texto}. {f.mia.porque}</p>}
                <p><strong>Correcta:</strong> {f.correcta.texto}. {f.correcta.porque}</p>
                <a class="correccion-leccion" href={enlaces.parte(f.leccion, f.pregunta.seccion)}>Ver esta parte en la lección</a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

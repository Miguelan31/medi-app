import { useState } from 'preact/hooks';
import { enumerar, type GraficaDecidir } from '../../../../data/explorar.ts';
import { MarcoExplorar, type PropsExplorar } from './MarcoExplorar.tsx';
import { Objeto } from './Objeto.tsx';

const Lamina = ({ grafica: { muestras, signos, normal, estudia } }: { grafica: GraficaDecidir }) => (
  <div class="lamina-decidir">
    {[false, true].map((si) => (
      <section key={String(si)} data-estudia={si || undefined}>
        <h4>{si ? estudia.titulo : normal.titulo}</h4>
        <ul class="lamina-muestras">{muestras.filter((m) => Boolean(m.estudia) === si).map((m) => <li key={m.nombre}><Objeto nombre={m.objeto} />{m.nombre}</li>)}</ul>
        <dl>{signos.map((s) => <div key={s.nombre}><dt>{s.nombre}</dt><dd>{si ? s.estudia : s.normal}</dd></div>)}</dl>
      </section>
    ))}
  </div>
);

/** Se arma un caso, muestra y síntomas, y la respuesta dice por qué. */
export function Decidir(props: PropsExplorar<GraficaDecidir>) {
  const { muestras, signos, motivo, normal, estudia } = props.grafica;
  const [en, setEn] = useState(0);
  const [marcados, setMarcados] = useState<boolean[]>(signos.map(() => false));
  const muestra = muestras[en]!;
  const motivos = [...(muestra.estudia ? [motivo] : []), ...signos.filter((_, i) => marcados[i]).map((s) => s.motivo)];
  const si = motivos.length > 0;
  return (
    <MarcoExplorar {...props} lamina={<Lamina grafica={props.grafica} />}
      datos={[
        ...muestras.map((m) => ({ nombre: m.nombre, texto: `${m.estudia ? estudia.titulo : normal.titulo}.`, respaldo: m.respaldo })),
        ...signos.map((s) => ({ nombre: s.nombre, texto: `${normal.titulo}: ${s.normal.toLowerCase()}. ${estudia.titulo}: ${s.estudia.toLowerCase()}.`, respaldo: s.respaldo })),
      ]}>
      <div class="caso">
        <div class="caso-muestra">
          <p>{muestra.nombre}</p>
          <Objeto key={muestra.objeto} nombre={muestra.objeto} />
          <div class="caso-muestras" role="group" aria-label="Cambia la muestra">
            {muestras.map((m, i) => <button key={m.nombre} type="button" aria-pressed={i === en} aria-label={m.nombre} onClick={() => setEn(i)}><Objeto nombre={m.objeto} /></button>)}
          </div>
        </div>
        <p class="caso-respuesta" data-estudia={si || undefined} aria-live="polite">
          <strong>{si ? `Sí, ${estudia.titulo.toLowerCase()}` : normal.titulo}</strong>
          <span>{si ? `Por ${enumerar(motivos)}. ${estudia.texto}` : normal.texto}</span>
        </p>
        <div class="caso-signos">
          {signos.map((s, i) => (
            <div key={s.nombre} role="group" aria-label={s.nombre}>
              <p aria-hidden="true">{s.nombre}</p>
              {[s.normal, s.estudia].map((texto, j) => (
                <button key={texto} type="button" data-estudia={j === 1 || undefined} aria-pressed={marcados[i] === Boolean(j)}
                  onClick={() => setMarcados(marcados.map((v, k) => (k === i ? Boolean(j) : v)))}>{texto}</button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </MarcoExplorar>
  );
}

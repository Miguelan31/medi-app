import type { Caso } from '../../../data/grafica.ts';

/** Dos ciclos en una misma escala, con la parte que cambia resaltada. */
export function Comparacion({ caso, resaltar = true }: { caso: Caso; resaltar?: boolean }) {
  const [largo] = caso.bandas;
  const filas = [caso.bandas.find((b) => b.referencia), largo].filter((b) => b !== undefined);
  return (
    <div class="comparacion">
      {filas.map((b) => (
        <div key={b.titulo}>
          <strong>{b.titulo}</strong>
          <div class="comparacion-barra">
            {b.tramos.map((t) => (
              <span key={t.nombre} class={resaltar && t.resalta ? 'comparacion-resalta' : undefined} style={{ width: `${((t.hasta - t.desde) / caso.fin) * 100}%` }}>
                {t.nombre}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

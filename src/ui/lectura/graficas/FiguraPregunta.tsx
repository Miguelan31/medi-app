import type { Grafica } from '../../../data/grafica.ts';
import type { GraficaPregunta } from '../../../data/practica.ts';
import { Barras } from './Barras.tsx';
import { Comparacion } from './Comparacion.tsx';
import { LienzoCurvas } from './LienzoCurvas.tsx';

/** Gráfica de una lección dentro de una pregunta: quieta y sin nada que dé la respuesta. */
export function FiguraPregunta({ grafica, vista }: { grafica: Grafica; vista: GraficaPregunta }) {
  const dibujo = () => {
    if (grafica.tipo === 'parametros') return null;
    if (grafica.tipo === 'rangos') return <Barras grafica={grafica} valor={vista.valor} />;
    const caso = grafica.casos.find((c) => c.id === vista.caso);
    if (!caso) return null;
    if (caso.comparar) return <Comparacion caso={caso} resaltar={false} />;
    const visibles = vista.visibles ?? grafica.visibles;
    const series = grafica.series
      .filter((s) => visibles.includes(s.id) && caso.curvas[s.id])
      .map((s) => ({ ...s, nombre: vista.rotulos?.[s.id] ?? s.nombre }));
    return <LienzoCurvas caso={caso} series={series} visibles={visibles} paso={Math.max(0, caso.momentos.findIndex((m) => m.nombre === vista.momento))} />;
  };
  return <div class="figura-pregunta" role="img" aria-label={vista.descripcion}>{dibujo()}</div>;
}

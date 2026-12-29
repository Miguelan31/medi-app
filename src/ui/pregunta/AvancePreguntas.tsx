import './pregunta.css';

/** Por cuál pregunta se va y cómo salir. */
export const AvancePreguntas = ({ texto, numero, total, salir }: { texto: string; numero: number; total: number; salir: string }) => (
  <div class="sesion-avance">
    <div class="sesion-cabecera">
      <p>{texto} {numero} de {total}</p>
      <a href={salir}>Salir</a>
    </div>
    <span class="sesion-barra" aria-hidden="true"><span style={{ transform: `scaleX(${numero / total})` }} /></span>
  </div>
);

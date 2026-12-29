interface Props {
  faltan: { id: string; titulo: string }[];
  alElegir: (id: string) => void;
}

/** Apartados por los que no se ha pasado, en el sitio de "Tema completado". */
export const TeFaltaLeer = ({ faltan, alElegir }: Props) => (
  <nav class="falta-leer" aria-labelledby="falta-leer">
    <p id="falta-leer" class="tema-completado-linea">Te falta leer:</p>
    <ul>{faltan.map((s) => <li key={s.id}><button type="button" onClick={() => alElegir(s.id)}>{s.titulo}</button></li>)}</ul>
  </nav>
);

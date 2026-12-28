import { useState } from 'preact/hooks';
import { temario, type FichaLeccion } from '../../data/contenido.ts';
import { buscarMateria, MATERIAS, nombreNivel } from '../../data/materias.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { FilaLeccion } from '../../ui/FilaLeccion.tsx';
import { Portada } from '../../ui/Portada.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { coincide } from './coincide.ts';
import './buscar.css';

const describir = (l: FichaLeccion): string =>
  [
    buscarMateria(l.materia)?.corto,
    nombreNivel(l.nivel),
    l.publicada ? `${l.publicada.minutos} min` : 'En preparación',
  ].join(' · ');

export function Buscar() {
  const [texto, setTexto] = useState('');
  const materias = MATERIAS.filter((m) => coincide(m.nombre, texto));
  const halladas = texto.trim() ? temario.filter((l) => coincide(l.titulo, texto)) : [];
  const total = materias.length + halladas.length;
  return (
    <div class="pila buscar">
      <TituloPagina>Buscar</TituloPagina>
      <label class="pila-corta">
        <span class="buscar-etiqueta">Materia o lección</span>
        <input type="search" value={texto} autocomplete="off" enterkeyhint="search"
          onInput={(e) => setTexto(e.currentTarget.value)} />
      </label>
      <p role="status" class="secundario">
        {!texto.trim() ? 'Escribe para filtrar o entra directo a una materia.'
          : total ? `${total} ${total === 1 ? 'resultado' : 'resultados'}`
          : `Nada coincide con "${texto.trim()}". Prueba con otra palabra o con menos letras.`}
      </p>
      {total > 0 && (
        <ul class="panel lista">
          {materias.map((m) => (
            <li key={m.id}>
              <a class="buscar-materia" href={enlaces.materia(m.id)}>
                <Portada materia={m} tamano="mini" /><strong>{m.nombre}</strong>
              </a>
            </li>
          ))}
          {halladas.map((l) => (
            <FilaLeccion key={l.id} leccion={l} detalle={describir(l)}
              href={l.publicada && enlaces.leccion(l.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}

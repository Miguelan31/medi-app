import { useState } from 'preact/hooks';
import { temario, type FichaLeccion } from '../../data/contenido.ts';
import { nombreNivel } from '../../data/materias.ts';
import { enlaces } from '../../ui/enlaces.ts';
import { FilaLeccion } from '../../ui/FilaLeccion.tsx';
import { TituloPagina } from '../../ui/TituloPagina.tsx';
import { Modulos, modulosQueCoinciden } from './Modulos.tsx';
import { coincide } from './coincide.ts';
import './buscar.css';

const describir = (l: FichaLeccion): string =>
  [
    nombreNivel(l.nivel),
    l.publicada ? `${l.publicada.minutos} min` : 'En preparación',
  ].join(' · ');

export function Buscar() {
  const [texto, setTexto] = useState('');
  const halladas = texto.trim() ? temario.filter((l) => coincide(l.titulo, texto)) : [];
  const modulos = texto.trim() ? modulosQueCoinciden(texto) : [];
  const total = halladas.length + modulos.length;
  return (
    <div class="pila buscar">
      <TituloPagina>Buscar</TituloPagina>
      <label class="pila-corta">
        <span class="buscar-etiqueta">Título de la lección o del módulo</span>
        <input type="search" value={texto} autocomplete="off" enterkeyhint="search"
          onInput={(e) => setTexto(e.currentTarget.value)} />
      </label>
      <p role="status" class="secundario">
        {!texto.trim() ? 'Escribe una o varias palabras del título.'
          : total ? `${total} ${total === 1 ? 'resultado' : 'resultados'}`
          : `Nada coincide con "${texto.trim()}". Prueba con otra palabra o con menos letras.`}
      </p>
      {modulos.length > 0 && <Modulos modulos={modulos} />}
      {halladas.length > 0 && (
        <ul class="panel lista">
          {halladas.map((l) => (
            <FilaLeccion key={l.id} leccion={l} detalle={describir(l)}
              href={l.publicada && enlaces.leccion(l.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}

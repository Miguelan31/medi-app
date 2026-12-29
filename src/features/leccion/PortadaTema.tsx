import type { ComponentChildren } from 'preact';
import type { FichaPublicada } from '../../data/contenido.ts';
import { porSeguir, type Parte } from '../../data/partes.ts';
import { Boton } from '../../ui/Boton.tsx';
import { enlaces } from '../../ui/enlaces.ts';
import { ListaPartes, Tramos } from '../../ui/lectura/ListaPartes.tsx';
import { PlantillaLectura } from '../../ui/lectura/PlantillaLectura.tsx';
import { filasDe } from './filas.ts';
import { useAvance } from './useAvance.ts';

interface Props {
  ficha: FichaPublicada;
  partes: Parte[];
  encabezado: ComponentChildren;
}

/** Entrada del tema: cuánto se lleva y por dónde seguir. */
export function PortadaTema({ ficha, partes, encabezado }: Props) {
  const { listo, leidas, lectura, completado } = useAvance(ficha.id, partes);
  const filas = filasDe(ficha.id, partes, leidas);
  const sigue = porSeguir(partes, leidas, lectura?.seccion) ?? partes[0];
  const texto = completado ? 'Leer otra vez' : lectura ? `Seguir: ${sigue?.titulo}` : 'Empezar a leer';
  const estado = completado ? 'Tema completado' : leidas.size ? `${leidas.size} de ${partes.length} partes leídas` : 'Sin partes leídas todavía';
  const actual = lectura && !completado ? sigue?.id : undefined;
  return (
    <PlantillaLectura volver={{ href: enlaces.modulo(ficha.nivel, ficha.modulo), texto: 'Temario' }}
      indice={<nav aria-label="Índice"><p>{ficha.titulo}</p><ListaPartes partes={filas} actual={actual} /></nav>}
      pie={sigue && <Boton href={enlaces.leer(ficha.id, sigue.id)}>{texto}</Boton>}>
      <header class="hoja-encabezado">{encabezado}</header>
      <div class="portada-avance" data-listo={listo || undefined}><Tramos partes={filas} actual={actual} /><p class="secundario">{estado}</p></div>
      <nav aria-label="Partes del tema"><ListaPartes partes={filas} actual={actual} /></nav>
      {completado && <a class="volver" href={enlaces.fin(ficha.id)}>Preguntas y tema siguiente</a>}
    </PlantillaLectura>
  );
}

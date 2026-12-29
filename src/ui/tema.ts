import { esOscuro, guardarApariencia, leerApariencia, leerRapida, type Apariencia } from '../data/apariencia.ts';
import { fundirTema } from './transicion.ts';

const sistema = matchMedia('(prefers-color-scheme: dark)');
/** La elección en uso. Vive aquí para que el cambio valga aunque no se pueda guardar. */
let elegida = leerRapida();

/** Pone el modo que toca y el color de la barra del sistema. Si ya estaba puesto, no hace nada. */
function mostrar(): void {
  const { dataset } = document.documentElement;
  const tema = esOscuro(elegida, sistema.matches) ? 'oscuro' : 'claro';
  if (dataset.tema === tema) return;
  fundirTema(() => {
    dataset.tema = tema;
    const barra = document.querySelector('meta[name="theme-color"]');
    barra?.setAttribute('content', barra.getAttribute(`data-${tema}`) ?? '');
  });
}

/** Aplica lo guardado en IndexedDB: al abrir coincide con lo ya dibujado, salvo tras importar una copia. */
export async function aplicarApariencia(): Promise<Apariencia> {
  elegida = await leerApariencia();
  mostrar();
  return elegida;
}

export function elegirApariencia(nueva: Apariencia): Promise<void> {
  elegida = nueva;
  mostrar();
  return guardarApariencia(nueva);
}

/** En Automático, sigue al celular sin recargar. */
export function vigilarSistema(): void {
  sistema.addEventListener('change', mostrar);
}

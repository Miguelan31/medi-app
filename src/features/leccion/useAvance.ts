import { useEffect, useState } from 'preact/hooks';
import type { Lectura } from '../../data/esquema.ts';
import { leidasAlAbrir, type Parte } from '../../data/partes.ts';
import { guardarLectura, lecturaEnMemoria, prepararProgreso } from '../../data/progreso.ts';

export interface Avance {
  /** Falso mientras se leen los datos guardados. */
  listo: boolean;
  leidas: ReadonlySet<string>;
  completado: boolean;
  lectura: Lectura | undefined;
}

/** Temas completados en esta visita y aún sin celebrar: "Tema completado" dibuja su tramo dorado una vez. */
const recientes = new Set<string>();
export const porCelebrar = (id: string): boolean => recientes.delete(id);

/** Lo leído de un tema. `anotar` guarda el punto y, si se da, una parte leída; con todas leídas, el tema queda completado. */
export function useAvance(id: string, partes: Parte[], consulta = false) {
  const mirar = (): Avance => {
    const guardado = lecturaEnMemoria(id);
    const lectura = guardado?.lectura;
    return { listo: guardado !== undefined, leidas: leidasAlAbrir(partes, lectura), completado: lectura?.terminada ?? false, lectura };
  };
  const [avance, setAvance] = useState(mirar);

  const anotar = (punto: { seccion: string; dentro: number }, leida?: Parte): void => {
    const antes = mirar();
    const leidas = new Set([...antes.leidas, ...(leida ? [leida.id] : [])]);
    const terminada = leidas.size === partes.length;
    if (terminada && !antes.completado) recientes.add(id);
    const vistos = partes.filter((p) => leidas.has(p.id)).flatMap((p) => p.secciones);
    void guardarLectura({ leccion: id, ...punto, terminada, vistos }).catch(() => undefined);
    if (leida || !antes.lectura) setAvance(mirar());
  };

  useEffect(() => {
    let vivo = true;
    const empezar = (): void => {
      if (!vivo) return;
      const { leidas, lectura, completado } = mirar();
      // Al unir dos apartados puede que ya no faltara nada.
      if (lectura && !consulta && !completado && leidas.size === partes.length) anotar({ seccion: lectura.seccion, dentro: lectura.dentro });
      setAvance(mirar());
    };
    if (avance.listo) empezar();
    else void prepararProgreso().then(empezar);
    return () => void (vivo = false);
  }, []);

  return { ...avance, anotar };
}

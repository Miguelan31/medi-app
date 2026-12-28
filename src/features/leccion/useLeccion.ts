import { useCallback, useEffect, useState } from 'preact/hooks';
import { cargarLeccion, leccionAbierta, type FichaPublicada } from '../../data/contenido.ts';
import type { Leccion } from '../../data/leccion.ts';

type Estado = { fase: 'cargando' } | { fase: 'error' } | { fase: 'lista'; leccion: Leccion };

export function useLeccion(ficha: FichaPublicada): Estado & { reintentar: () => void } {
  const [estado, setEstado] = useState<Estado>(() => {
    const leccion = leccionAbierta(ficha);
    return leccion ? { fase: 'lista', leccion } : { fase: 'cargando' };
  });
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    if (leccionAbierta(ficha)) return;
    let activo = true;
    setEstado({ fase: 'cargando' });
    cargarLeccion(ficha)
      .then((leccion): Estado => ({ fase: 'lista', leccion }))
      .catch((): Estado => ({ fase: 'error' }))
      .then((e) => activo && setEstado(e));
    return () => void (activo = false);
  }, [ficha, intento]);
  return { ...estado, reintentar: useCallback(() => setIntento((n) => n + 1), []) };
}

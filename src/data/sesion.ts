import { useCallback, useEffect, useState } from 'preact/hooks';
import { bancosAbiertos, cargarBancos } from './contenido.ts';
import type { Sesion } from './esquema.ts';
import { crearSesion, depurarSesion, type Banco, type Clave } from './practica.ts';
import { guardarSesion, prepararProgreso, sesionEnMemoria, versionesVistas } from './progreso.ts';
import type { Clase } from './versiones.ts';

const temasDe = (claves: Clave[]): string[] => claves.map((c) => c.leccion);

/** Crea una práctica, sustituye a la anterior y la deja guardada. Falla si no se pueden descargar sus preguntas. */
export async function empezarSesion(claves: Clave[], cantidad = claves.length, clase?: Clase): Promise<Sesion> {
  const sesion = crearSesion(await cargarBancos(temasDe(claves)), claves, cantidad, { vistas: versionesVistas, clase });
  await guardarSesion(sesion);
  return sesion;
}

export type EstadoSesion = { fase: 'cargando' | 'error' | 'ninguna' } | { fase: 'lista'; sesion: Sesion; bancos: Banco[] };

function abrir(sesion: Sesion | undefined, bancos: Banco[] | undefined): EstadoSesion {
  if (!sesion) return { fase: 'ninguna' };
  if (!bancos) return { fase: 'cargando' };
  const vigente = depurarSesion(sesion, bancos);
  return vigente.preguntas.length ? { fase: 'lista', sesion: vigente, bancos } : { fase: 'ninguna' };
}

/** La práctica guardada con sus preguntas. Está completa desde el primer momento si ya se descargaron. */
export function useSesion(): EstadoSesion & { reintentar: () => void } {
  const [estado, setEstado] = useState<EstadoSesion>(() => {
    const sesion = sesionEnMemoria();
    return sesion ? abrir(sesion, bancosAbiertos(temasDe(sesion.preguntas))) : { fase: 'cargando' };
  });
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    if (estado.fase === 'lista') return;
    let activo = true;
    setEstado({ fase: 'cargando' });
    prepararProgreso()
      .then(async (): Promise<EstadoSesion> => {
        const sesion = sesionEnMemoria();
        return abrir(sesion, sesion && (await cargarBancos(temasDe(sesion.preguntas))));
      })
      .catch((): EstadoSesion => ({ fase: 'error' }))
      .then((e) => activo && setEstado(e));
    return () => void (activo = false);
  }, [intento]);
  return { ...estado, reintentar: useCallback(() => setIntento((n) => n + 1), []) };
}

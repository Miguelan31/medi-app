import { useEffect, useRef, useState } from 'preact/hooks';
import { registerSW } from 'virtual:pwa-register';
import { Boton } from './Boton.tsx';
import { suavizar } from './transicion.ts';
import './aviso-actualizacion.css';

const UNA_HORA = 3_600_000;

/** Avisa de una versión nueva. Solo recarga la pestaña donde se pulsa "Actualizar". */
export function AvisoActualizacion() {
  const [hayNueva, setHayNueva] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const pidioActualizar = useRef(false);
  const yaActiva = useRef(false);
  const actualizar = useRef<() => Promise<void>>(async () => undefined);

  useEffect(() => {
    let registro: ServiceWorkerRegistration | undefined;
    let ultima = Date.now();
    actualizar.current = registerSW({
      immediate: true,
      onNeedRefresh: () => suavizar(() => setHayNueva(true)),
      // Otra pestaña pudo activar la versión nueva: aquí se espera a que el usuario lo pida.
      onNeedReload: () => {
        if (pidioActualizar.current) location.reload();
        else yaActiva.current = true;
      },
      onRegisteredSW: (_url, r) => (registro = r),
    });
    // La app instalada puede pasar días abierta: se busca una versión al volver a ella.
    const alVolver = (): void => {
      if (document.visibilityState !== 'visible' || Date.now() - ultima < UNA_HORA) return;
      ultima = Date.now();
      registro?.update().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => document.removeEventListener('visibilitychange', alVolver);
  }, []);

  const alPulsar = (): void => {
    if (yaActiva.current) return location.reload();
    pidioActualizar.current = true;
    setOcupado(true);
    void actualizar.current();
  };

  return (
    <div role="status" class="zona-aviso">
      {hayNueva && (
        <div class="aviso-actualizacion entra">
          <p>Hay una versión nueva.</p>
          <div class="acciones">
            <Boton ocupado={ocupado} onClick={alPulsar}>{ocupado ? 'Actualizando…' : 'Actualizar'}</Boton>
            <Boton variante="texto" onClick={() => suavizar(() => setHayNueva(false))}>Después</Boton>
          </div>
        </div>
      )}
    </div>
  );
}

import { useRef, useState } from 'preact/hooks';
import { leerTodo } from '../../data/bd.ts';
import { crearCopia, leerCopia, nombreArchivo, type Copia } from '../../data/copia.ts';
import { importarProgreso } from '../../data/progreso.ts';
import { Boton } from '../../ui/Boton.tsx';
import { ConfirmarImportar } from './ConfirmarImportar.tsx';
import { descargar } from './descargar.ts';

interface Mensaje {
  texto: string;
  error?: boolean;
}

/** Exportar e importar el progreso como archivo. */
export function CopiaProgreso({ alImportar }: { alImportar: () => void }) {
  const archivo = useRef<HTMLInputElement>(null);
  const [pendiente, setPendiente] = useState<{ copia: Copia; actuales: number }>();
  const [mensaje, setMensaje] = useState<Mensaje>();

  const exportar = async (): Promise<boolean> => {
    try {
      const copia = crearCopia(await leerTodo());
      descargar(nombreArchivo(copia), JSON.stringify(copia, null, 2));
      setMensaje({ texto: 'Copia descargada. Guárdala en un lugar seguro.' });
      return true;
    } catch {
      setMensaje({ texto: 'No pudimos leer tu progreso para crear la copia. Vuelve a intentarlo.', error: true });
      return false;
    }
  };

  const elegir = async (): Promise<void> => {
    const elegido = archivo.current?.files?.[0];
    if (!elegido) return;
    setMensaje(undefined);
    try {
      const copia = leerCopia(await elegido.text());
      setPendiente({ copia, actuales: (await leerTodo()).recuerdos.length });
    } catch (error) {
      const texto = error instanceof Error ? error.message : 'No pudimos leer el archivo.';
      setMensaje({ texto: `${texto} Tu progreso no cambió.`, error: true });
    }
    // Permite volver a elegir el mismo archivo.
    if (archivo.current) archivo.current.value = '';
  };

  const importar = async (): Promise<void> => {
    if (!pendiente) return;
    try {
      await importarProgreso(pendiente.copia);
      setMensaje({ texto: 'Progreso importado.' });
      alImportar();
    } catch {
      setMensaje({ texto: 'No pudimos importar la copia. Tu progreso anterior sigue igual.', error: true });
    }
    setPendiente(undefined);
  };

  return (
    <section class="panel copia" aria-labelledby="copia-titulo">
      <h2 id="copia-titulo">Copia de tu progreso</h2>
      <p class="secundario lectura">
        Tu progreso vive solo en este dispositivo. Exporta una copia para guardarlo o llevarlo a otro.
      </p>
      <div class="acciones">
        <Boton variante="secundario" onClick={() => void exportar()}>Exportar copia</Boton>
        <Boton variante="secundario" onClick={() => archivo.current?.click()}>Importar copia</Boton>
      </div>
      <input ref={archivo} type="file" accept="application/json,.json" hidden onChange={() => void elegir()} />
      <p role="status" class={`copia-estado${mensaje?.error ? ' copia-error' : ''}`}>{mensaje?.texto}</p>
      {pendiente && (
        <ConfirmarImportar {...pendiente} alDescargar={exportar} alReemplazar={importar}
          alCancelar={() => setPendiente(undefined)} />
      )}
    </section>
  );
}

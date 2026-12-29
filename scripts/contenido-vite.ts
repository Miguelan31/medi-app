import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { compilar, type Salida } from './compilar.ts';
import { leerFuentes, leerLecciones, leerTemarios } from './lecciones.ts';

const ID = 'virtual:temario';

/**
 * Entrega el temario como módulo y cada lección como archivo aparte.
 * Los borradores solo existen con `npm run dev` o si se piden para probar una compilación local.
 */
export function contenido(carpeta = 'content', forzarBorradores = false): Plugin {
  let local = forzarBorradores;
  const leer = (): Salida =>
    compilar(leerTemarios(carpeta), leerLecciones(carpeta), leerFuentes(readFileSync('docs/fuentes.md', 'utf8')), local);

  return {
    name: 'contenido',
    configResolved: ({ command }) => void (local ||= command === 'serve'),
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load: (id) => (id === `\0${ID}` ? `export const temario = ${JSON.stringify(leer().temario)};` : undefined),
    generateBundle() {
      const { archivos, imagenes } = leer();
      for (const [fileName, source] of Object.entries(archivos)) this.emitFile({ type: 'asset', fileName, source });
      for (const [fileName, origen] of Object.entries(imagenes)) this.emitFile({ type: 'asset', fileName, source: readFileSync(origen) });
    },
    configureServer(servidor) {
      servidor.watcher.on('change', (archivo) => {
        if (!archivo.includes(`/${carpeta}/`)) return;
        const modulo = servidor.moduleGraph.getModuleById(`\0${ID}`);
        if (modulo) servidor.moduleGraph.invalidateModule(modulo);
        servidor.ws.send({ type: 'full-reload' });
      });
      servidor.middlewares.use((peticion, respuesta, seguir) => {
        const imagen = leer().imagenes[/ilustraciones\/[^/?]+\.webp/.exec(peticion.url ?? '')?.[0] ?? ''];
        if (imagen) {
          respuesta.setHeader('Content-Type', 'image/webp');
          return void respuesta.end(readFileSync(imagen));
        }
        const ruta = /(?:lecciones|practica)\/[^/?]+\.json/.exec(peticion.url ?? '')?.[0];
        const texto = ruta && leer().archivos[ruta];
        if (!texto) return seguir();
        respuesta.setHeader('Content-Type', 'application/json');
        respuesta.end(texto);
      });
    },
  };
}

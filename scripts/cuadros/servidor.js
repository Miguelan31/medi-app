import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const BASE = '/medi-app/';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };

/** Sirve una versión compilada para probarla en el navegador, solo en este equipo. Sin la entrada animada, salvo que se pida. */
export async function servir(carpeta, { conEntrada = false } = {}) {
  const servidor = createServer((pide, da) => {
    const ruta = new URL(pide.url, 'http://x').pathname.replace(BASE, '/');
    const archivo = join(carpeta, ruta === '/' ? 'index.html' : ruta);
    if (!existsSync(archivo)) return void da.writeHead(404).end();
    da.setHeader('content-type', TIPOS[extname(archivo)] ?? 'application/octet-stream').end(
      extname(archivo) === '.html' && !conEntrada ? readFileSync(archivo, 'utf8').replace(/<!-- entrada -->[^]*?<!-- \/entrada -->/, '') : readFileSync(archivo),
    );
  });
  await new Promise((listo) => servidor.listen(0, 'localhost', listo));
  return { servidor, direccion: `http://localhost:${servidor.address().port}${BASE}` };
}

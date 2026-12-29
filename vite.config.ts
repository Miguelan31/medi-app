import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { arranque, entrada, leerColores } from './scripts/colores.ts';
import { contenido } from './scripts/contenido-vite.ts';
import { DESCRIPCION, NOMBRE_APP } from './src/config.ts';

/** Debe ser igual al nombre del repositorio, porque así es la dirección en GitHub Pages. */
const BASE = '/medi-app/';
const COLORES = leerColores();

export default defineConfig({
  base: BASE,
  plugins: [
    // VER_BORRADORES sirve para probar en local; la publicación no la usa.
    contenido('content', process.env.VER_BORRADORES === '1'),
    {
      name: 'nombre-app',
      transformIndexHtml: (html) =>
        html
          .replace('%ENTRADA%', () => entrada(COLORES))
          .replaceAll('%MARCA%', COLORES.claro.marca)
          .replaceAll('%NOMBRE_APP%', NOMBRE_APP)
          .replaceAll('%DESCRIPCION%', DESCRIPCION)
          .replaceAll('%NAVEGACION_CLARO%', COLORES.claro.navegacion)
          .replaceAll('%NAVEGACION_OSCURO%', COLORES.oscuro.navegacion)
          .replace('%ARRANQUE%', () => arranque(COLORES)),
    },
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,svg,png,webp}'] },
      manifest: {
        name: NOMBRE_APP,
        short_name: NOMBRE_APP,
        description: DESCRIPCION,
        lang: 'es',
        display: 'standalone',
        // Pantalla de arranque: ciruela, el mismo fondo de la entrada animada, para que no haya salto entre las dos.
        background_color: COLORES.claro.marca,
        theme_color: COLORES.claro.marca,
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-adaptable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icono-un-color.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'monochrome' },
        ],
      },
    }),
  ],
});

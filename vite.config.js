import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import getPageContext from './src/data/index.js';

const raiz = import.meta.dirname;

// Cada .html de la raiz es una pagina del sitio: no hay que registrarlas a mano.
const paginas = Object.fromEntries(
  readdirSync(raiz)
    .filter((archivo) => archivo.endsWith('.html'))
    .map((archivo) => [archivo.replace('.html', ''), resolve(raiz, archivo)])
);

export default defineConfig({
  appType: 'mpa',
  // En GitHub Pages el sitio vive en /nombre-del-repo/; el flujo de publicacion lo informa.
  base: process.env.DEPLOY_BASE_URL || '/',
  build: {
    rolldownOptions: { input: paginas },
    // MapLibre (mapa 3D del Inicio) es grande, pero se descarga aparte y solo al llegar al mapa.
    chunkSizeWarningLimit: 1300,
  },
  // El worker de MapLibre es un modulo ES.
  worker: { format: 'es' },
  plugins: [
    handlebars({
      partialDirectory: resolve(raiz, 'src/components'),
      context: getPageContext,
      // {{#if (igual tipo "mapa")}}: elegir que mostrar segun un dato.
      helpers: { igual: (a, b) => a === b },
    }),
  ],
});

// Genera public/data/noticias.json, que lee la seccion "Noticias ambientales" del blog.
// Junta las noticias de medios ambientales en espanol, mundiales y de Honduras, por sus canales RSS
// publicos (existen para que otros sitios los lean). De cada noticia se guarda solo el titular, un
// resumen corto, la fecha, la imagen y el enlace: la nota completa se lee en el sitio del medio.
//
// Uso: npm run noticias
// Corre solo antes de "npm run dev" y "npm run build", y cada hora en GitHub Actions (al publicar).
// Si una fuente no responde, se avisa y se sigue con las demas: nunca detiene la compilacion.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parsearRss, prepararNoticias } from '../src/js/noticias-logica.js';

const raiz = resolve(import.meta.dirname, '..');
const ARCHIVO_SALIDA = resolve(raiz, 'public/data/noticias.json');
const TIEMPO_LIMITE = 15000;
const AGENTE = 'Mozilla/5.0 (compatible; lector-noticias-ambientales/1.0)';

// ambito: de donde se esperan las notas (solo informativo en la consola).
// filtrar: el medio es general y solo se toman sus notas ambientales.
// local: medio hondureno de noticias locales; todas sus notas cuentan como de Honduras.
// Las demas notas se marcan de Honduras si mencionan al pais o a un lugar o pueblo hondureno.
export const FUENTES = [
  { nombre: 'Mongabay Latam', ambito: 'honduras', url: 'https://es.mongabay.com/location/honduras/feed/' },
  { nombre: 'Contracorriente', ambito: 'honduras', filtrar: true, url: 'https://contracorriente.red/feed/' },
  { nombre: 'Proceso Digital', ambito: 'honduras', filtrar: true, local: true, url: 'https://proceso.hn/feed/' },
  { nombre: 'Noticias ONU', ambito: 'mundial', url: 'https://news.un.org/feed/subscribe/es/news/topic/climate-change/feed/rss.xml' },
  { nombre: 'EFEverde', ambito: 'mundial', url: 'https://efeverde.com/feed/' },
  { nombre: 'El País', ambito: 'mundial', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/clima-y-medio-ambiente/portada' },
  { nombre: 'Mongabay Latam', ambito: 'mundial', url: 'https://es.mongabay.com/feed/' },
];

async function descargar(url, aceptar = 'application/rss+xml, application/xml') {
  const respuesta = await fetch(url, {
    headers: { 'User-Agent': AGENTE, Accept: aceptar },
    signal: AbortSignal.timeout(TIEMPO_LIMITE),
  });
  if (!respuesta.ok) throw new Error(`respondió ${respuesta.status}`);
  return respuesta.text();
}

// Algunas fuentes no traen imagen en el RSS: se toma la imagen para compartir (og:image) de la nota.
async function imagenDeLaNota(enlace) {
  try {
    const html = await descargar(enlace, 'text/html');
    const url = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/i)?.[1]
      ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1];
    return url?.startsWith('https://') ? url.replace(/&amp;/g, '&') : null;
  } catch {
    return null;
  }
}

const porFuente = await Promise.all(FUENTES.map(async (fuente) => {
  try {
    const publicaciones = parsearRss(await descargar(fuente.url));
    console.log(`${fuente.nombre} (${fuente.ambito}): ${publicaciones.length} publicaciones.`);
    return { fuente, publicaciones };
  } catch (error) {
    console.warn(`${fuente.nombre}: no se pudo leer (${error.message}). Se sigue sin esta fuente.`);
    return { fuente, publicaciones: [] };
  }
}));

const noticias = prepararNoticias(porFuente);
await Promise.all(noticias.filter((noticia) => !noticia.imagen).map(async (noticia) => {
  noticia.imagen = await imagenDeLaNota(noticia.enlace);
}));

await mkdir(dirname(ARCHIVO_SALIDA), { recursive: true });
await writeFile(ARCHIVO_SALIDA, `${JSON.stringify({ actualizado: new Date().toISOString(), noticias }, null, 2)}\n`);
const deHonduras = noticias.filter((noticia) => noticia.ambito === 'honduras').length;
console.log(`Listo: ${noticias.length} noticias (${deHonduras} de Honduras) en public/data/noticias.json`);

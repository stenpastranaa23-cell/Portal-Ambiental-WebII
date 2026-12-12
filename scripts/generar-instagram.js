// Genera public/data/instagram.json con las ultimas publicaciones de la cuenta de la carrera,
// y descarga sus imagenes a public/data/instagram/ (los enlaces de imagen de Instagram caducan).
//
// Usa la API oficial "Instagram API with Instagram Login". Necesita la variable INSTAGRAM_TOKEN:
// un token de larga duracion de la cuenta profesional (lo genera quien administra la cuenta en el
// panel de desarrolladores de Meta). En GitHub se guarda como secreto del repositorio; en local:
//   $env:INSTAGRAM_TOKEN = "..." ; npm run instagram
// Sin token, o si Instagram no responde, deja la lista vacia y la pagina muestra el enlace al perfil.

import { mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ordenarPublicaciones, resumir } from '../src/js/instagram-logica.js';

const raiz = resolve(import.meta.dirname, '..');
const CARPETA_IMAGENES = resolve(raiz, 'public/data/instagram');
const ARCHIVO_SALIDA = resolve(raiz, 'public/data/instagram.json');
const API = 'https://graph.instagram.com/v26.0/me/media';
const CAMPOS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const CANTIDAD = 7;
const TIEMPO_LIMITE = 20000;

async function pedir(url) {
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(TIEMPO_LIMITE) });
  if (!respuesta.ok) throw new Error(`respondió ${respuesta.status}`);
  return respuesta;
}

async function descargarImagen(url, id) {
  const respuesta = await pedir(url);
  const archivo = `${id}.jpg`;
  await writeFile(resolve(CARPETA_IMAGENES, archivo), Buffer.from(await respuesta.arrayBuffer()));
  return `data/instagram/${archivo}`;
}

async function leerInstagram(token) {
  const url = `${API}?fields=${CAMPOS}&limit=${CANTIDAD}&access_token=${encodeURIComponent(token)}`;
  const { data = [] } = await (await pedir(url)).json();

  const publicaciones = [];
  for (const medio of data) {
    // Los videos traen una miniatura; las fotos y carruseles, la imagen principal.
    const imagenOriginal = medio.media_type === 'VIDEO' ? medio.thumbnail_url : medio.media_url;
    if (!imagenOriginal) continue;
    try {
      publicaciones.push({
        id: medio.id,
        texto: resumir(medio.caption),
        fecha: medio.timestamp,
        enlace: medio.permalink,
        tipo: medio.media_type === 'VIDEO' ? 'video' : 'imagen',
        imagen: await descargarImagen(imagenOriginal, medio.id),
      });
    } catch (error) {
      console.warn(`Instagram: no se pudo descargar la imagen de ${medio.id} (${error.message}).`);
    }
  }
  return publicaciones;
}

let publicaciones = [];
const token = process.env.INSTAGRAM_TOKEN?.trim();

await rm(CARPETA_IMAGENES, { recursive: true, force: true });
await mkdir(CARPETA_IMAGENES, { recursive: true });

if (!token) {
  console.warn('Instagram: falta INSTAGRAM_TOKEN; la sección mostrará solo el enlace al perfil.');
} else {
  try {
    publicaciones = await leerInstagram(token);
  } catch (error) {
    // Nunca se imprime el token: solo el motivo del error.
    console.warn(`Instagram: no se pudo leer la cuenta (${error.message}). Se sigue sin publicaciones.`);
  }
}

const ordenadas = ordenarPublicaciones({ publicaciones });
await writeFile(
  ARCHIVO_SALIDA,
  `${JSON.stringify({ actualizado: new Date().toISOString(), publicaciones: ordenadas }, null, 2)}\n`
);
console.log(`Instagram: ${ordenadas.length} publicaciones en public/data/instagram.json`);

// Genera public/data/oportunidades.json, que lee la pagina de oportunidades.
// Junta las oportunidades cargadas a mano (src/data/oportunidades-manuales.json) con las de las fuentes
// automaticas, descarta las invalidas, vencidas y repetidas, y ordena por fecha de cierre.
//
// Uso: npm run oportunidades
// Corre solo antes de "npm run dev" y "npm run build", y cada dia en GitHub Actions.
// Si una fuente no responde, se avisa y se sigue con lo demas: nunca detiene la compilacion.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import * as empleosHn from './fuentes/empleos-hn.js';
import { fechaComoTexto, prepararOportunidades } from '../src/js/oportunidades-logica.js';

const raiz = resolve(import.meta.dirname, '..');
const ARCHIVO_MANUAL = resolve(raiz, 'src/data/oportunidades-manuales.json');
const ARCHIVO_SALIDA = resolve(raiz, 'public/data/oportunidades.json');
const TIEMPO_LIMITE = 15000;
const AGENTE = 'Mozilla/5.0 (compatible; lector-oportunidades/1.0)';

async function descargar(url) {
  const respuesta = await fetch(url, {
    headers: { 'User-Agent': AGENTE, Accept: 'application/rss+xml, application/xml' },
    signal: AbortSignal.timeout(TIEMPO_LIMITE),
  });
  if (!respuesta.ok) throw new Error(`respondió ${respuesta.status}`);
  return respuesta.text();
}

async function leerManuales() {
  try {
    const datos = JSON.parse(await readFile(ARCHIVO_MANUAL, 'utf8'));
    return Array.isArray(datos.oportunidades) ? datos.oportunidades : [];
  } catch (error) {
    console.warn(`No se pudo leer ${ARCHIVO_MANUAL}: ${error.message}`);
    return [];
  }
}

async function leerEmpleosHn() {
  const oportunidades = [];
  for (const canal of empleosHn.CANALES) {
    try {
      const publicaciones = empleosHn.parsearRss(await descargar(canal));
      const ambientales = publicaciones.map(empleosHn.convertir).filter(Boolean);
      console.log(`${canal}: ${publicaciones.length} publicaciones, ${ambientales.length} ambientales.`);
      oportunidades.push(...ambientales);
    } catch (error) {
      console.warn(`${canal}: no se pudo leer (${error.message}). Se sigue sin esta fuente.`);
    }
  }
  return oportunidades;
}

// La misma oferta puede venir de dos canales: se queda la primera de cada enlace.
function sinRepetidas(lista) {
  const enlaces = new Set();
  return lista.filter(({ enlace }) => {
    if (enlaces.has(enlace)) return false;
    enlaces.add(enlace);
    return true;
  });
}

const manuales = await leerManuales();
const automaticas = await leerEmpleosHn();
const hoy = fechaComoTexto();

const { vigentes, descartadas } = prepararOportunidades(
  { oportunidades: sinRepetidas([...manuales, ...automaticas]) },
  hoy
);
for (const { id, problemas } of descartadas) console.warn(`Omitida "${id}": ${problemas.join('; ')}`);

await mkdir(dirname(ARCHIVO_SALIDA), { recursive: true });
await writeFile(
  ARCHIVO_SALIDA,
  `${JSON.stringify({ actualizado: new Date().toISOString(), oportunidades: vigentes }, null, 2)}\n`
);
console.log(`Listo: ${vigentes.length} abiertas en public/data/oportunidades.json`);

// Fuente: cursos, talleres y webinars de ReliefWeb (ONU/OCHA), en espanol y gratis la mayoria:
// NASA ARSET (teledeteccion y SIG), la ONU (cambio climatico), el Banco Mundial, etc.
// Se leen sus canales RSS publicos y se dejan solo los del perfil ambiental escritos en espanol.

import { decodificar, etiqueta, leerCierre, textoPlano } from './reliefweb.js';
import { deducirArea, esDelPerfil } from './perfil-ambiental.js';
import { sinTildes } from '../../src/js/oportunidades-logica.js';

export const FUENTE = 'ReliefWeb (ONU)';

export const CANALES = [
  'cambio climático',
  'medio ambiente',
  'ambiental',
  'gestión de riesgos',
  'teledetección',
  'agua',
  'biodiversidad',
  'energía renovable',
].map((busqueda) => `https://reliefweb.int/training/rss.xml?search=${encodeURIComponent(busqueda)}`);

// Los cursos sin fecha (siempre abiertos) solo entran si se publicaron hace poco: los viejos pueden
// ya no existir. Mientras sigan en el canal, se muestran con "inscripcion abierta".
const ANIOS_CURSO_CONTINUO = 2;
const DIAS_VISIBLE_CONTINUO = 30;

// Titulo en espanol: tildes, enie o palabras muy comunes del idioma.
const ES_ESPANOL = /[áéíóúñ¿¡]|\b(de|del|la|las|los|para|el|en|y)\b/i;
const PALABRAS_INGLES = /\b(the|and|for|of|with)\b/i;

const sumarDias = (fecha, dias) => {
  const nueva = new Date(fecha);
  nueva.setUTCDate(nueva.getUTCDate() + dias);
  return nueva.toISOString().slice(0, 10);
};

export function parsearRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const html = decodificar(etiqueta(item, 'description'));
    const fecha = (clase) => leerCierre(html.match(new RegExp(`class="date ${clase}">[^:]*:\\s*([^<]+)`))?.[1]);
    return {
      titulo: textoPlano(etiqueta(item, 'title')),
      enlace: decodificar(etiqueta(item, 'link')).trim(),
      publicado: decodificar(etiqueta(item, 'pubDate')).trim(),
      organizacion: textoPlano(html.match(/Organizations?:\s*([^<]+)/)?.[1] ?? ''),
      pais: html.match(/Country:\s*([^<]+)/)?.[1].trim() ?? '',
      inscripcion: fecha('registration'),
      inicio: fecha('start'),
      fin: fecha('end'),
      texto: textoPlano(html),
    };
  });
}

function deducirTipo(titulo, texto) {
  const limpio = sinTildes(`${titulo} ${texto.slice(0, 400)}`);
  if (/webinar|seminario web|charla|conversatorio/.test(limpio)) return 'charla';
  if (/congreso|conferencia|foro|simposio|encuentro/.test(sinTildes(titulo))) return 'evento';
  return 'curso';
}

// Convierte una publicacion al formato de las tarjetas, o null si no sirve.
export function convertir(curso, hoy = new Date()) {
  const { titulo, enlace, publicado, organizacion, pais, inscripcion, inicio, fin, texto } = curso;
  if (!ES_ESPANOL.test(titulo) || PALABRAS_INGLES.test(titulo)) return null;
  if (!esDelPerfil(titulo, texto)) return null;
  // Presenciales fuera de Honduras no sirven; en linea (o sin pais) si.
  if (pais && !/online|honduras/i.test(pais)) return null;
  const numero = enlace.match(/\/training\/(\d+)/)?.[1];
  if (!numero) return null;

  const conFecha = inscripcion ?? inicio ?? fin;
  let fechaLimite = conFecha;
  let continuo = false;
  if (!conFecha) {
    const publicadoEn = new Date(publicado);
    const limite = new Date(hoy);
    limite.setUTCFullYear(limite.getUTCFullYear() - ANIOS_CURSO_CONTINUO);
    if (Number.isNaN(publicadoEn.getTime()) || publicadoEn < limite) return null;
    fechaLimite = sumarDias(hoy, DIAS_VISIBLE_CONTINUO);
    continuo = true;
  }

  return {
    id: `reliefweb-curso-${numero}`,
    titulo: titulo.replace(/^ARSET\s*-\s*/i, ''),
    organizacion: organizacion.replace(/\s*\(ARSET\)$/, '') || 'Curso en ReliefWeb',
    tipo: deducirTipo(titulo, texto),
    area: deducirArea(titulo, texto),
    modalidad: pais && /honduras/i.test(pais) ? 'presencial' : 'remota',
    lugar: pais && /honduras/i.test(pais) ? 'Honduras' : 'En línea',
    gratis: !/\b(costo|precio|tarifa|usd|us\$|\$\s?\d)/i.test(sinTildes(texto)),
    fechaLimite,
    ...(continuo && { continuo: true }),
    enlace,
    tipoEnlace: 'web',
    fuente: FUENTE,
  };
}

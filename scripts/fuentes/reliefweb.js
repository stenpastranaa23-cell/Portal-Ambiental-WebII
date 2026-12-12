// Fuente: ReliefWeb, el portal de empleos de la ONU (OCHA) para cooperacion, desarrollo y ayuda humanitaria.
// Se lee su canal RSS publico de empleos y se dejan solo los puestos en Honduras que son del perfil
// ambiental (perfil-ambiental.js). Las busquedas por tema en espanol encuentran plazas hondurenas que
// no siempre traen el pais marcado en la busqueda por pais.

import { sinTildes } from '../../src/js/oportunidades-logica.js';
import { deducirArea, deducirTipo, esDelPerfil } from './perfil-ambiental.js';

export const FUENTE = 'ReliefWeb (ONU)';

// Cada busqueda trae hasta 20 publicaciones recientes. Las busquedas compuestas (con OR) el canal las
// ignora, por eso va una por tema.
export const CANALES = [
  'country:Honduras',
  'cambio climático',
  'medio ambiente',
  'biodiversidad',
  'forestal',
  'gestión de riesgos',
  'agua y saneamiento',
].map((busqueda) => `https://reliefweb.int/jobs/rss.xml?search=${encodeURIComponent(busqueda)}`);

const PAIS = 'Honduras';

const MESES = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decodificar(texto) {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entidad, codigo) => {
    if (codigo[0] === '#') {
      const numero = codigo[1].toLowerCase() === 'x' ? parseInt(codigo.slice(2), 16) : Number(codigo.slice(1));
      return String.fromCodePoint(numero);
    }
    return ENTIDADES[codigo.toLowerCase()] ?? entidad;
  });
}

export const etiqueta = (xml, nombre) => xml.match(new RegExp(`<${nombre}[^>]*>([\\s\\S]*?)</${nombre}>`))?.[1] ?? '';
export const textoPlano = (html) => decodificar(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

// "20 Dec 2026" -> "2026-12-20"
export function leerCierre(texto = '') {
  const partes = texto.match(/(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})/);
  const mes = partes && MESES[partes[2].toLowerCase()];
  return mes ? `${partes[3]}-${mes}-${partes[1].padStart(2, '0')}` : null;
}

export function parsearRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const html = decodificar(etiqueta(item, 'description'));
    return {
      titulo: textoPlano(etiqueta(item, 'title')),
      enlace: decodificar(etiqueta(item, 'link')).trim(),
      pais: html.match(/Country:\s*([^<]+)/)?.[1].trim() ?? '',
      organizacion: textoPlano(html.match(/Organization:\s*([^<]+)/)?.[1] ?? ''),
      cierre: leerCierre(html.match(/Closing date:\s*([^<]+)/)?.[1]),
      texto: textoPlano(html),
    };
  });
}

// Convierte una publicacion al formato de las tarjetas, o null si no es de Honduras o del perfil.
export function convertir({ titulo, enlace, pais, organizacion, cierre, texto }) {
  if (pais !== PAIS || !cierre || !esDelPerfil(titulo, texto)) return null;
  const numero = enlace.match(/\/job\/(\d+)/)?.[1];
  if (!numero) return null;
  const limpio = sinTildes(texto);
  return {
    id: `reliefweb-${numero}`,
    titulo,
    organizacion: organizacion || 'Convocatoria en ReliefWeb',
    tipo: deducirTipo(titulo),
    area: deducirArea(titulo, texto),
    modalidad: /home.based|remot|teletrabajo/.test(limpio) ? 'remota' : 'presencial',
    lugar: PAIS,
    gratis: true,
    fechaLimite: cierre,
    enlace,
    tipoEnlace: 'web',
    fuente: FUENTE,
  };
}

// Fuente: Empleos.hn, portal de empleo de la Red de Desarrollo Sostenible de Honduras (RDS-HN).
// Se lee su canal RSS publico, que existe para que otros sitios lo consulten.
// De cada publicacion se toman solo datos basicos (titulo, lugar, fechas); el detalle se lee en su sitio.

import { sinTildes } from '../../src/js/oportunidades-logica.js';
import { deducirArea, deducirTipo, esDelPerfil } from './perfil-ambiental.js';

export const FUENTE = 'Empleos.hn (RDS-HN)';

// Cada canal trae sus 10 publicaciones mas recientes. Se leen las categorias donde aparecen los
// puestos del perfil (no solo "ambiental": forestal, agro, riesgos, salud y seguridad, ingenieria...).
export const CANALES = [
  'https://empleos.hn/taxonomy/term/48/feed', // Agronomia y Ciencias Ambientales
  'https://empleos.hn/taxonomy/term/26/feed', // Ciencias ambientales
  'https://empleos.hn/taxonomy/term/29/feed', // Ciencias forestales
  'https://empleos.hn/taxonomy/term/27/feed', // Agronomia
  'https://empleos.hn/taxonomy/term/22/feed', // Consultorias
  'https://empleos.hn/taxonomy/term/54/feed', // Consultorias (categoria nueva)
  'https://empleos.hn/taxonomy/term/56/feed', // Ingenieria y Tecnico
  'https://empleos.hn/taxonomy/term/52/feed', // Investigacion y Desarrollo cientifico
  'https://empleos.hn/taxonomy/term/35/feed', // Produccion y Control de Calidad
  'https://empleos.hn/taxonomy/term/38/feed', // Arquitectura, Construccion y Bienes Raices
  'https://empleos.hn/taxonomy/term/51/feed', // Desarrollo Social y Comunitario
  'https://empleos.hn/rss.xml', // Canal general
];

const DIAS_SI_NO_HAY_FECHA_LIMITE = 30;

// Etiquetas de la ficha de cada empleo; el valor de una etiqueta va hasta la siguiente.
const ETIQUETAS = [
  'Nivel de experiencia',
  'Número de Vacantes',
  'Modalidad',
  'Género',
  'Tipo de Vehículo o Licencia',
  'Vehículo o Licencia',
  'Categoría',
  'Departamento',
  'Tipo de Contrato',
  'Rango Salarial',
  'Fecha max. de Postulación',
  'Correo para aplicar:',
  'Compartir esta publicación',
  'Descripción',
];

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decodificar(texto) {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entidad, codigo) => {
    if (codigo[0] === '#') {
      const numero = codigo[1].toLowerCase() === 'x' ? parseInt(codigo.slice(2), 16) : Number(codigo.slice(1));
      return String.fromCodePoint(numero);
    }
    return ENTIDADES[codigo.toLowerCase()] ?? entidad;
  });
}

const etiqueta = (xml, nombre) => xml.match(new RegExp(`<${nombre}[^>]*>([\\s\\S]*?)</${nombre}>`))?.[1] ?? '';

// HTML a lineas de texto limpias, una por linea con contenido.
function comoLineas(html) {
  const texto = html.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '\n');
  return decodificar(texto)
    .split('\n')
    .map((linea) => linea.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function leerCampos(lineas) {
  const campos = {};
  let actual = null;
  for (const linea of lineas) {
    if (ETIQUETAS.includes(linea)) {
      actual = linea;
      campos[actual] = [];
    } else if (actual) {
      campos[actual].push(linea);
    }
  }
  return campos;
}

// Una publicacion del RSS, con sus campos ya separados.
export function parsearRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const lineas = comoLineas(etiqueta(item, 'description'));
    return {
      titulo: decodificar(etiqueta(item, 'title')).replace(/\s+/g, ' ').trim(),
      enlace: decodificar(etiqueta(item, 'link')).trim(),
      publicado: decodificar(etiqueta(item, 'pubDate')).trim(),
      campos: leerCampos(lineas),
      texto: lineas.join(' '),
    };
  });
}

export const esAmbiental = ({ titulo, texto }) => esDelPerfil(titulo, texto);

function deducirModalidad(valor = '') {
  const texto = sinTildes(valor);
  if (/remot|teletrabajo|virtual|en linea/.test(texto)) return 'remota';
  if (/hibrid/.test(texto)) return 'hibrida';
  return 'presencial';
}

// "Mar, 08/12/2026 - 12:00" -> "2026-12-08"
export function leerFechaLimite(valor = '') {
  const partes = valor.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  return partes ? `${partes[3]}-${partes[2]}-${partes[1]}` : null;
}

function sumarDias(fecha, dias) {
  const nueva = new Date(fecha);
  nueva.setUTCDate(nueva.getUTCDate() + dias);
  return nueva.toISOString().slice(0, 10);
}

// Las licitaciones empiezan con un codigo y una formula larga:
// "HND-2026-2336-39671-CI. Contratación de consultor individual para la posición de Coordinador General."
// -> "Consultoría: Coordinador General".
export function acortarTitulo(titulo) {
  const sinCodigo = titulo.replace(/^[A-Z]{2,4}(-[\w]+)+\.\s*/, '');
  const puesto = sinCodigo.match(/^contrataci[oó]n de (?:un |una )?consultor(?:a|ía)? individual para (?:la posici[oó]n|el puesto|el cargo) de (.+?)\.?$/i);
  return puesto ? `Consultoría: ${puesto[1]}` : sinCodigo;
}

// "ESPECIALISTA EN AGUA" -> "Especialista en agua"; los titulos normales se dejan igual.
function suavizarMayusculas(titulo) {
  if (titulo !== titulo.toUpperCase()) return titulo;
  const minusculas = titulo.toLowerCase();
  return minusculas.charAt(0).toUpperCase() + minusculas.slice(1);
}

function organizacionDe(texto) {
  const empresa = texto.match(/Empresa:\s*(.+?)(?=\s+(?:Ubicaci[oó]n|Objetivo|Lugar|Descripci[oó]n|$))/);
  return empresa ? empresa[1].trim().slice(0, 80) : 'Convocatoria en Empleos.hn';
}

// Convierte una publicacion al formato de las tarjetas, o null si no es del perfil.
export function convertir(publicacion) {
  if (!esAmbiental(publicacion)) return null;

  const { titulo, enlace, publicado, campos, texto } = publicacion;
  const fechaPublicacion = new Date(publicado);
  const fechaLimite =
    leerFechaLimite(campos['Fecha max. de Postulación']?.[0]) ??
    (Number.isNaN(fechaPublicacion.getTime()) ? null : sumarDias(fechaPublicacion, DIAS_SI_NO_HAY_FECHA_LIMITE));

  const detalles = [
    campos['Tipo de Contrato']?.[0] && `Contrato: ${campos['Tipo de Contrato'][0]}`,
    campos['Nivel de experiencia']?.[0] && `Experiencia: ${campos['Nivel de experiencia'][0]}`,
    campos['Número de Vacantes']?.[0] && `Vacantes: ${campos['Número de Vacantes'][0]}`,
  ].filter(Boolean);

  return {
    id: `empleos-hn-${sinTildes(enlace.split('/').pop()).replace(/[^a-z0-9-]/g, '')}`,
    titulo: acortarTitulo(suavizarMayusculas(titulo)),
    organizacion: organizacionDe(texto),
    tipo: deducirTipo(titulo),
    area: deducirArea(titulo, texto),
    modalidad: deducirModalidad(campos.Modalidad?.[0]),
    lugar: campos.Departamento?.join(', ') || 'Honduras',
    gratis: true,
    fechaLimite,
    enlace,
    tipoEnlace: 'web',
    fuente: FUENTE,
    ...(detalles.length > 0 && { descripcion: detalles.join(' · ') }),
  };
}

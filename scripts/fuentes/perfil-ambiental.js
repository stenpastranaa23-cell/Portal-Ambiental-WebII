// Que puestos son del perfil ambiental y a que area pertenecen. Lo usan todas las fuentes de empleo.
// No es solo "ingeniero ambiental": tambien cuentan SIG y cartografia, gestion de riesgos, salud y
// seguridad ocupacional, forestal y agro, agua y saneamiento, energia, etc. Todo va sin tildes.

import { sinTildes } from '../../src/js/oportunidades-logica.js';

// Palabras del titulo que bastan para considerar el puesto del perfil (se buscan al inicio de palabra).
const TERMINOS_TITULO = [
  'ambient', 'medio ambiente', 'environment', 'conservacion', 'forestal', 'forest', 'bosque', 'cuenca',
  'hidric', 'hidrolog', 'hidraul', 'agua', 'water', 'wash', 'saneamiento', 'sanitation', 'residuo',
  'desecho', 'reciclaj', 'clima', 'climat', 'carbono', 'emision', 'biodiversidad', 'vida silvestre',
  'area protegida', 'areas protegidas', 'parque nacional', 'renovable', 'solar', 'eolic', 'ecolog',
  'ecosistema', 'manglar', 'arrecife', 'marino', 'costero', 'hse', 'sig', 'gis', 'cartograf',
  'geograf', 'topograf', 'geomat', 'teledetec', 'geolog', 'geotecn', 'gestion de riesgo',
  'riesgo de desastre', 'reduccion de riesgo', 'resilien', 'incendio', 'salud ocupacional',
  'seguridad ocupacional', 'seguridad industrial', 'seguridad y salud', 'higiene', 'sostenib',
  'agronom', 'agricol', 'agroforest', 'agroecolog', 'suelo', 'salvaguarda', 'impacto ambiental',
  'energia', 'electrific', 'satelit', 'teledetec', 'percepcion remota', 'observacion de la tierra',
  'teledeteccion', 'inundacion', 'peligros naturales',
];

// Frases tecnicas que, si aparecen al menos dos en la descripcion, tambien lo hacen del perfil.
const TERMINOS_DESCRIPCION = [
  'impacto ambiental', 'gestion ambiental', 'ingenieria ambiental', 'ingeniero ambiental',
  'ingeniera ambiental', 'cambio climatico', 'areas protegidas', 'vida silvestre', 'cuencas',
  'recursos hidricos', 'calidad del agua', 'aguas residuales', 'residuos solidos', 'energia renovable',
  'energias renovables', 'biodiversidad', 'conservacion', 'reforestacion', 'licencia ambiental',
  'monitoreo ambiental', 'saneamiento', 'sistemas de informacion geografica', 'cartografia',
  'gestion de riesgos', 'salud ocupacional',
];

// Puestos que no son del perfil aunque mencionen alguna palabra de arriba (se revisan primero).
const TITULOS_EXCLUIDOS = [
  'contador', 'adquisicion', 'especificaciones', 'administrador', 'comercial', 'ventas', 'vendedor',
  'licitacion', 'cajer', 'conductor', 'motorista', 'audiovisual', 'comunicacion', 'diseno grafico',
  'periodis', 'financier', 'finanzas', 'contab', 'auditor', 'recursos humanos', 'juridic', 'legal',
  'credit', 'cartera', 'seguros', 'mercadeo', 'marketing', 'aguacate', 'veterinar', 'medico', 'medical',
  'riesgos de seguridad', 'para las ong', 'epidemia',
];

// Area de cada puesto: gana la que mas palabras tiene; el titulo manda (cada palabra suya vale 5).
const AREAS_POR_PALABRA = {
  sig: ['sig', 'gis', 'cartograf', 'geograf', 'topograf', 'geomat', 'teledetec', 'mapeo', 'poligono', 'geoespacial', 'satelit', 'percepcion remota', 'lidar', 'sar'],
  seguridad: ['hse', 'salud ocupacional', 'seguridad ocupacional', 'seguridad industrial', 'seguridad y salud', 'higiene'],
  clima: ['clima', 'climat', 'carbono', 'emision', 'riesgo', 'resilien', 'desastre', 'emergencia', 'incendio'],
  agua: ['agua', 'water', 'wash', 'hidric', 'cuenca', 'saneamiento', 'residual', 'hidrolog', 'hidraul'],
  bosques: ['forestal', 'forest', 'bosque', 'reforest', 'suelo', 'agricol', 'agronom', 'agroforest', 'agroecolog', 'cafe', 'finca'],
  biodiversidad: ['biodiversidad', 'vida silvestre', 'area protegida', 'parque nacional', 'ecosistema', 'manglar', 'arrecife', 'marino', 'costero'],
  energia: ['energia', 'solar', 'eolic', 'renovable', 'hidroelectric', 'electrific'],
  residuos: ['residuo', 'desecho', 'reciclaj', 'relleno sanitario'],
};

const alInicio = (termino) => new RegExp(`(^|[^a-z])${termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
const PATRONES = new Map();
const patron = (termino) => {
  if (!PATRONES.has(termino)) PATRONES.set(termino, alInicio(termino));
  return PATRONES.get(termino);
};
const cuenta = (texto, terminos) => terminos.filter((termino) => patron(termino).test(texto)).length;

export function esDelPerfil(titulo, descripcion = '') {
  const tituloLimpio = sinTildes(titulo);
  if (cuenta(tituloLimpio, TITULOS_EXCLUIDOS) > 0) return false;
  if (cuenta(tituloLimpio, TERMINOS_TITULO) > 0) return true;
  return cuenta(sinTildes(descripcion), TERMINOS_DESCRIPCION) >= 2;
}

export function deducirArea(titulo, descripcion = '') {
  const tituloLimpio = sinTildes(titulo);
  const texto = sinTildes(descripcion);
  let mejor = 'general';
  let puntos = 0;
  for (const [area, palabras] of Object.entries(AREAS_POR_PALABRA)) {
    const encontradas = cuenta(tituloLimpio, palabras) * 5 + cuenta(texto, palabras);
    if (encontradas > puntos) {
      mejor = area;
      puntos = encontradas;
    }
  }
  return mejor;
}

export function deducirTipo(titulo) {
  const texto = sinTildes(titulo);
  if (/consultor|servicios profesionales|terminos de referencia|consultancy|consultant/.test(texto)) return 'consultoria';
  if (/pasant|practica|practicante|intern/.test(texto)) return 'practica';
  if (/voluntari|volunteer/.test(texto)) return 'voluntariado';
  if (/\bbeca/.test(texto)) return 'beca';
  if (/congreso|seminario|taller|foro/.test(texto)) return 'evento';
  return 'empleo';
}

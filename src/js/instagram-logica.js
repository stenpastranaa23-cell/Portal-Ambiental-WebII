// Reglas de las publicaciones de Instagram: que es valido y en que orden se muestran.
// La usan scripts/generar-instagram.js (al compilar), instagram.js (en la pagina) y las pruebas.

export const LARGO_RESUMEN = 140;

// Primera parte del texto de la publicacion, sin cortar palabras ni dejar saltos de linea.
export function resumir(texto = '', largo = LARGO_RESUMEN) {
  const limpio = String(texto).replace(/\s+/g, ' ').trim();
  if (limpio.length <= largo) return limpio;
  const corte = limpio.slice(0, largo);
  return `${corte.slice(0, corte.lastIndexOf(' ') > 0 ? corte.lastIndexOf(' ') : largo)}…`;
}

function esEnlaceInstagram(texto) {
  try {
    const url = new URL(texto);
    return url.protocol === 'https:' && /(^|\.)instagram\.com$/.test(url.hostname);
  } catch {
    return false;
  }
}

export function esPublicacionValida(publicacion) {
  return (
    Boolean(publicacion) &&
    typeof publicacion.id === 'string' &&
    esEnlaceInstagram(publicacion.enlace) &&
    !Number.isNaN(Date.parse(publicacion.fecha)) &&
    typeof publicacion.imagen === 'string' &&
    publicacion.imagen !== ''
  );
}

// Deja solo las validas y pone la mas reciente primero.
export function ordenarPublicaciones(datos) {
  if (!datos || !Array.isArray(datos.publicaciones)) {
    throw new Error('El archivo de Instagram no tiene la lista "publicaciones".');
  }
  return datos.publicaciones
    .filter(esPublicacionValida)
    .sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha));
}

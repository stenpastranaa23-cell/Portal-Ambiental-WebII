// Logica de las noticias ambientales (sin red ni DOM, para poder probarla): lee los canales RSS,
// filtra lo ambiental de los medios generales, decide si es de Honduras o del mundo y arma la lista.
import { sinTildes } from './oportunidades-logica.js';

const ENTIDADES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', laquo: '«', raquo: '»',
  ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', ndash: '–', mdash: '—', iexcl: '¡', iquest: '¿',
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', uuml: 'ü',
  Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', Uuml: 'Ü',
};

export function decodificar(texto = '') {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entidad, codigo) => {
    if (codigo[0] === '#') {
      const numero = codigo[1].toLowerCase() === 'x' ? parseInt(codigo.slice(2), 16) : Number(codigo.slice(1));
      return String.fromCodePoint(numero);
    }
    return ENTIDADES[codigo] ?? ENTIDADES[codigo.toLowerCase()] ?? entidad;
  });
}

const sinCdata = (texto) => texto.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
const etiqueta = (xml, nombre) => sinCdata(xml.match(new RegExp(`<${nombre}(?:\\s[^>]*)?>([\\s\\S]*?)</${nombre}>`))?.[1] ?? '');
const atributo = (xml, nombre, attr) => xml.match(new RegExp(`<${nombre}\\s[^>]*${attr}="([^"]+)"`))?.[1];

// HTML a texto plano de una linea.
export function textoPlano(html = '') {
  return decodificar(sinCdata(html).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

// Primera imagen de la noticia: media:content, media:thumbnail, enclosure o la primera <img>.
function imagenDe(item) {
  const media = [...item.matchAll(/<media:content\s[^>]*>/g)].map(([tag]) => tag)
    .find((tag) => !/medium="(video|audio)"/.test(tag) && !/type="(video|audio)/.test(tag));
  const deMedia = media?.match(/url="([^"]+)"/)?.[1];
  const enclosure = /<enclosure\s[^>]*type="image/.test(item) ? atributo(item, 'enclosure', 'url') : undefined;
  const html = sinCdata(item);
  const img = html.match(/<img\s[^>]*src="(https?:[^"]+)"/)?.[1];
  const url = deMedia ?? atributo(item, 'media:thumbnail', 'url') ?? enclosure ?? img;
  return url ? decodificar(url) : null;
}

export function parsearRss(xml) {
  return [...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)].map(([, item]) => ({
    titulo: textoPlano(etiqueta(item, 'title')),
    enlace: textoPlano(etiqueta(item, 'link')),
    publicado: textoPlano(etiqueta(item, 'pubDate') || etiqueta(item, 'dc:date')),
    descripcion: textoPlano(etiqueta(item, 'description') || etiqueta(item, 'content:encoded')),
    imagen: imagenDe(item),
  }));
}

// Fecha del RSS como Date. Algunos medios (Mongabay) escriben los meses en espanol: "07 Dic 2026".
const MESES = { ene: 'Jan', abr: 'Apr', ago: 'Aug', dic: 'Dec', sept: 'Sep' };
export function leerFecha(texto = '') {
  const normal = texto.replace(/\b(ene|abr|ago|dic|sept)\b/i, (mes) => MESES[mes.toLowerCase()]);
  return new Date(normal);
}

// Palabras que hacen ambiental una noticia de un medio general (sin tildes). Se miran solo en el
// titular: en el resumen aparecen de paso y cuelan notas que no son ambientales.
const TERMINOS = [
  'ambient', 'clima', 'calentamiento', 'bosque', 'deforest', 'reforest', 'forestal', 'incendio forestal',
  'sequia', 'cuenca', 'rio ', 'rios ', 'agua potable', 'recurso hidric', 'humedal', 'manglar', 'arrecife',
  'oceano', 'biodiversidad', 'especies', 'fauna', 'flora silvestre', 'vida silvestre', 'area protegida', 'areas protegidas',
  'parque nacional', 'reserva natural', 'reserva biologica', 'contamina', 'residuo', 'basura', 'relleno sanitario', 'reciclaj', 'plastico',
  'miner', 'extractiv', 'energia renovable', 'energias renovables', 'solar', 'eolic', 'hidroelectric',
  'emision', 'carbono', 'huracan', 'inundacion', 'deslizamiento', 'icf', 'miambiente', 'serna', 'cop3',
  'golfo de fonseca', 'muskitia', 'mosquitia', 'rio platano', 'defensor ambiental', 'defensora ambiental',
];
const EXCLUIDOS = ['clima de negocios', 'clima de inversion', 'clima politico', 'clima laboral', 'futbol'];

// Cada termino se busca al inicio de una palabra ("rio " no debe encontrarse dentro de "salario ").
const alInicio = (termino) => new RegExp(`(^|[^a-z0-9])${termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
const PATRONES = TERMINOS.map(alInicio);
const PATRONES_EXCLUIDOS = EXCLUIDOS.map(alInicio);

export function esAmbiental({ titulo }) {
  const enTitulo = sinTildes(` ${titulo} `.toLowerCase());
  if (PATRONES_EXCLUIDOS.some((patron) => patron.test(enTitulo))) return false;
  return PATRONES.some((patron) => patron.test(enTitulo));
}

// Si la nota habla de Honduras: el pais, sus departamentos, ciudades, pueblos o lugares conocidos.
const HONDURAS = new RegExp(`\\b(${[
  'hondur', 'catracho', 'tegucigalpa', 'comayaguela', 'san pedro sula', 'la ceiba', 'choluteca', 'golfo de fonseca',
  'atlantida', 'comayagua', 'copan', 'cortes', 'el paraiso', 'francisco morazan', 'gracias a dios', 'intibuca',
  'islas de la bahia', 'roatan', 'lempira', 'ocotepeque', 'olancho', 'santa barbara', 'yoro', 'moskitia',
  'mosquitia', 'rio platano', 'lenca', 'tolupan', 'garifuna', 'misquito', 'miskito', 'pech', 'tawahka', 'la tigra',
  'pico bonito', 'celaque', 'cusuco', 'guanaja', 'utila',
].join('|')})`);
const mencionaHonduras = ({ titulo, descripcion }) => HONDURAS.test(sinTildes(`${titulo} ${descripcion}`).toLowerCase());

// Resumen corto, cortado en una palabra; sin las colas tipo "La entrada ... aparecio primero en ...".
export function resumir(texto, maximo = 220) {
  const limpio = texto
    .replace(/\s*(La entrada|The post|El artículo|Leer más|Continue reading|Seguir leyendo)\b[\s\S]*$/i, '')
    .replace(/\[(…|\.\.\.)\]\s*$/, '')
    .trim();
  if (limpio.length <= maximo) return limpio;
  return `${limpio.slice(0, maximo).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '')}…`;
}

// Arma la lista final a partir de las noticias de cada fuente:
// [{ fuente: { nombre, ambito, filtrar }, publicaciones: [...] }]
// Se guarda la mitad para Honduras y la mitad para el mundo (si una no llena su parte, la otra completa).
export function prepararNoticias(porFuente, ahora = new Date(), { total = 24, porFuenteMax = 6, diasMax = 60 } = {}) {
  const limite = ahora.getTime() - diasMax * 24 * 60 * 60 * 1000;
  const vistas = new Set();
  const noticias = [];
  for (const { fuente, publicaciones } of porFuente) {
    let deEstaFuente = 0;
    for (const publicacion of publicaciones) {
      const fecha = leerFecha(publicacion.publicado);
      if (!publicacion.titulo || !/^https?:\/\//.test(publicacion.enlace)) continue;
      if (Number.isNaN(fecha.getTime()) || fecha.getTime() < limite || fecha.getTime() > ahora.getTime() + 864e5) continue;
      if (fuente.filtrar && !esAmbiental(publicacion)) continue;
      const clave = publicacion.enlace.replace(/[?#].*$/, '').replace(/\/$/, '');
      if (vistas.has(clave)) continue;
      if (deEstaFuente >= porFuenteMax) break;
      vistas.add(clave);
      deEstaFuente += 1;
      noticias.push({
        titulo: publicacion.titulo,
        resumen: resumir(publicacion.descripcion),
        enlace: publicacion.enlace,
        fuente: fuente.nombre,
        // De Honduras: si el medio es local (todo lo que publica es del pais) o si la nota lo menciona.
        ambito: fuente.local || mencionaHonduras(publicacion) ? 'honduras' : 'mundial',
        fecha: fecha.toISOString(),
        imagen: publicacion.imagen && /^https:\/\//.test(publicacion.imagen) ? publicacion.imagen : null,
      });
    }
  }
  const recientes = (lista) => lista.sort((a, b) => b.fecha.localeCompare(a.fecha));
  const honduras = recientes(noticias.filter((noticia) => noticia.ambito === 'honduras'));
  const mundo = recientes(noticias.filter((noticia) => noticia.ambito === 'mundial'));
  const mitad = Math.ceil(total / 2);
  const deHonduras = honduras.slice(0, Math.max(mitad, total - mundo.length));
  const delMundo = mundo.slice(0, total - deHonduras.length);
  return recientes([...deHonduras, ...delMundo]);
}

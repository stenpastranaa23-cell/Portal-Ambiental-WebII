// Datos de la pagina del blog (pagina-06-blog.html).
// Las oportunidades viven en public/data/oportunidades.json y las noticias en public/data/noticias.json:
// los generan "npm run oportunidades" y "npm run noticias", y la pagina los lee al abrirse.

import { BIOINDICADORES } from '../js/laboratorio/modelos.js';

// Fotos reales de giras y actividades de la carrera que pasan en el fondo de la portada.
// Se preparan con "npm run fotos" (recorte, color de los videos y WebP en 1920 y 960 px).
// Solo las que se ven nitidas a pantalla completa; si agregan otra, que sea de buena resolucion.
export const fotosPortada = ['laguna', 'zoologia'];

// Tarjetas del carrusel de la portada: cada una lleva a una seccion de la pagina (destino = su id).
// Las imagenes estan en public/img/blog/secciones/ (sacadas de los videos y fotos que ya hay).
export const seccionesPortada = [
  { destino: 'laboratorio', imagen: 'estaciones', nombre: 'Recorre las estaciones', texto: 'Mide como un ingeniero ambiental' },
  { destino: 'vivencias', imagen: 'vivencias', nombre: 'Nuestras vivencias', texto: 'Giras, eventos y el día a día' },
  { destino: 'calendario-ambiental', imagen: 'calendario', nombre: 'Calendario ambiental', texto: 'Las fechas ambientales del año' },
  { destino: 'noticias', imagen: 'noticias', nombre: 'Noticias ambientales', texto: 'Honduras y el mundo' },
  { destino: 'oportunidades', imagen: 'oportunidades', nombre: 'Oportunidades', texto: 'Cursos, charlas y plazas' },
];

// Portada: las ultimas publicaciones de Instagram, insertadas con el codigo oficial de Instagram
// (blockquote + embed.js). La mas reciente primero. No se actualizan solas: al publicar algo nuevo,
// se agrega su enlace arriba y se quita el ultimo. Enlaces sin "?..." (ahi va quien lo compartio).
// Se salto el reel del Ing. Erazo (reel/DfVoHUpo-uw): Instagram no deja reproducirlo fuera de su app.
export const instagramPortada = [
  'https://www.instagram.com/reel/DgazE53IH6W/',
  'https://www.instagram.com/p/De28VcFjFGE/',
  'https://www.instagram.com/reel/Dezeeh_IH32/',
  'https://www.instagram.com/reel/DexXEccDOHP/',
  'https://www.instagram.com/reel/DewrjvGCK3g/',
];

// Franjas del laboratorio, en el orden en que se apilan. `id` une la franja con su simulador
// (src/js/laboratorio/), su <template id="sim-..."> y su video (public/video/lab/{id}.mp4).
// `respaldo` es el degradado que se ve mientras el video carga o si falta.
// icono: trazo SVG (24x24, solo linea) que identifica cada estacion en su tarjeta.
export const areas = [
  {
    id: 'agua',
    icono: 'M12 3c-3.5 4.6-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.4-6-11z',
    nombre: 'Calidad del agua',
    pregunta: '¿Pueden vivir peces en este río?',
    texto:
      'Dato: con más de 5 mg/L de oxígeno disuelto la mayoría de peces vive bien; bajo 2 mg/L el río se ahoga. Mueve los controles y mira cuánto oxígeno le queda.',
    respaldo: 'linear-gradient(120deg, #0d3b4a, #06202a)',
  },
  {
    id: 'energia',
    icono: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
    nombre: 'Energías renovables',
    pregunta: '¿Cuánta energía limpia puede generar un proyecto?',
    texto:
      'Dato: no todas las fuentes rinden igual en cada lugar. Elige una fuente y el tamaño del proyecto, y mira a cuántos hogares abastece y cuánto CO₂ evita.',
    respaldo: 'linear-gradient(120deg, #5a4318, #1d2a2c)',
  },
  {
    id: 'suelos',
    icono: 'M3 8l9-4 9 4-9 4-9-4zM3 12l9 4 9-4M3 16l9 4 9-4',
    nombre: 'Suelos',
    pregunta: '¿A dónde va el agua cuando llueve?',
    texto:
      'Dato: la cobertura del suelo decide si la lluvia se infiltra o corre arrastrando tierra. Compara un bosque con un suelo desnudo.',
    respaldo: 'linear-gradient(120deg, #2f3a1c, #3d2a18)',
  },
  {
    id: 'sig',
    icono: 'M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    nombre: 'Cartografía y SIG',
    pregunta: '¿Dónde conviene actuar primero?',
    texto:
      'Dato: una cuenca se diagnostica superponiendo capas de información en un mapa. Enciende y apaga capas y toca un punto de muestreo.',
    respaldo: 'linear-gradient(120deg, #1c2f3a, #2b3a24)',
  },
  {
    id: 'biodiversidad',
    icono: 'M5 20c0-9 6-15 15-15 0 9-6 15-15 15zM5 20l8-8',
    nombre: 'Zoología y biodiversidad',
    pregunta: '¿Qué nos dicen los insectos de un río?',
    texto:
      'Dato: algunos insectos solo viven en agua limpia; por eso se les llama bioindicadores. Marca los que encontraste y mira qué dice del río.',
    respaldo: 'linear-gradient(120deg, #1f3a22, #3a3418)',
  },
];

export const bioindicadores = Object.entries(BIOINDICADORES).map(([clave, { nombre }]) => ({ clave, nombre }));

// Zonas clicables del visor SIG (esquema educativo de una cuenca, no un mapa real).
export const puntosMuestreo = [
  { id: 'p1', numero: 1, x: 120, y: 90, nombre: 'Punto 1 · Parte alta', detalle: 'Bosque nublado. Agua fría y bien oxigenada: zona de recarga que conviene proteger.' },
  { id: 'p2', numero: 2, x: 250, y: 170, nombre: 'Punto 2 · Zona agrícola', detalle: 'Escorrentía con sedimentos y agroquímicos. Se recomiendan barreras vivas y franjas de vegetación en la orilla.' },
  { id: 'p3', numero: 3, x: 380, y: 250, nombre: 'Punto 3 · Salida de la ciudad', detalle: 'Descargas de aguas residuales: baja el oxígeno. Prioridad para una planta de tratamiento.' },
];

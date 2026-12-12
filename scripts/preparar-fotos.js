// Prepara las fotos de la portada del blog para la web (necesita ffmpeg instalado).
// Lee fotos-originales/portada/ (.jpg, .jpeg, .png o .webp) y escribe en public/img/blog/portada/
// dos .webp por foto: {nombre}-1920.webp (compu) y {nombre}-960.webp (celular).
//
// A cada foto:
//   1. Le quita las franjas blancas de arriba/abajo que deja Instagram al guardar en cuadrado.
//   2. Le quita los cuadritos de la compresion de Instagram (deblock) y el ruido, y la amplia con
//      lanczos a pantalla completa (las de Instagram miden unos 1080 px).
//   3. Le da la colorimetria de los videos del laboratorio: luces doradas, sombras cafe-oliva,
//      el cielo y los azules menos intensos, curva en S y una vineta suave.
//   4. Le pone un grano fino de pelicula, que disimula lo suave de la ampliacion. No se enfoca:
//      enfocar una foto de Instagram ampliada resalta los cuadritos y se ve pixeleada.
//   5. La comprime en WebP: cada una queda en unos 100-600 KB.
//
// En la pagina NO se les pone velo encima: la foto se ve tal cual sale de aqui.
// Solo van en portada las fotos que aguantan pantalla completa; las que se ven blandas al ampliarlas
// se dejan fuera de fotos-originales/portada/ (y de fotosPortada en src/data/blog.js).
// El orden de la portada sigue el nombre del archivo (1-bosque.jpg, 2-planta-agua.jpg, ...).
// Uso: npm run fotos

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { extname, basename, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const ENTRADA = resolve(raiz, 'fotos-originales/portada');
const SALIDA = resolve(raiz, 'public/img/blog/portada');
const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp'];
const ANCHOS = [1920, 960];
const CALIDAD = 74;

// Quita los cuadritos y el ruido de la compresion antes de ampliar.
const LIMPIEZA = 'deblock=filter=strong:block=8,hqdn3d=2.5:2:0:0';

// Colorimetria de los videos del laboratorio.
const COLOR = [
  // cielo y azules (pintura, barandas) menos intensos, sin cambiarles el tono
  'huesaturation=saturation=-0.45:intensity=-0.06:colors=b:strength=2',
  'huesaturation=saturation=-0.4:colors=c:strength=2',
  // verdes hacia oliva y rojos (chalecos) mas contenidos
  'huesaturation=hue=-6:saturation=-0.1:colors=g+y',
  'huesaturation=saturation=-0.22:colors=r',
  // sombras cafe, medios y luces doradas
  'colorbalance=rs=0.04:gs=0.01:bs=-0.05:rm=0.06:gm=0.02:bm=-0.08:rh=0.11:gh=0.05:bh=-0.13',
  "curves=all='0/0.02 0.22/0.16 0.5/0.46 0.78/0.80 1/0.97'",
  'eq=saturation=1.04',
  'vignette=angle=PI/7',
].join(',');

// Grano fino solo en la luz (no en el color), como el de una foto de camara.
const GRANO = 'noise=c0s=7:allf=t+u';

function ejecutar(argumentos) {
  const resultado = spawnSync('ffmpeg', ['-hide_banner', ...argumentos], { encoding: 'utf8' });
  if (resultado.error) throw new Error('No se encontró ffmpeg. Instálalo con: winget install Gyan.FFmpeg');
  if (resultado.status !== 0) throw new Error(resultado.stderr.split('\n').slice(-6).join('\n'));
  return resultado.stderr;
}

// Recorte que quita las franjas blancas (se invierte la imagen para que cropdetect las vea negras).
function recorteSinFranjas(archivo) {
  const salida = ejecutar(['-i', archivo, '-vf', 'negate,cropdetect=limit=0.15:round=2:skip=0', '-f', 'null', '-']);
  const recortes = salida.match(/crop=\d+:\d+:\d+:\d+/g);
  return recortes ? recortes.at(-1) : 'null';
}

if (!existsSync(ENTRADA)) {
  console.warn('No existe fotos-originales/portada/. Guarda ahí las fotos (1-bosque.jpg, ...).');
  process.exit(0);
}
mkdirSync(SALIDA, { recursive: true });

const fotos = readdirSync(ENTRADA)
  .filter((archivo) => EXTENSIONES.includes(extname(archivo).toLowerCase()))
  .sort();

for (const archivo of fotos) {
  const origen = resolve(ENTRADA, archivo);
  const nombre = basename(archivo, extname(archivo)).replace(/^\d+-/, '');
  const recorte = recorteSinFranjas(origen);
  for (const ancho of ANCHOS) {
    const destino = resolve(SALIDA, `${nombre}-${ancho}.webp`);
    const filtros = `${recorte},${LIMPIEZA},scale=${ancho}:-2:flags=lanczos,${COLOR},${GRANO}`;
    ejecutar(['-y', '-i', origen, '-vf', filtros, '-c:v', 'libwebp', '-quality', String(CALIDAD), '-compression_level', '6', destino]);
    console.log(`${basename(destino)}  ${Math.round(statSync(destino).size / 1024)} KB`);
  }
}

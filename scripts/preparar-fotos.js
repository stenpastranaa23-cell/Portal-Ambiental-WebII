// Prepara las fotos de la portada del blog para la web (necesita ffmpeg instalado).
// Lee fotos-originales/portada/ (.jpg, .jpeg, .png o .webp) y escribe en public/img/blog/portada/
// dos .webp por foto: {nombre}-1280.webp (compu) y {nombre}-640.webp (celular).
//
// A cada foto:
//   1. Le quita las franjas blancas de arriba/abajo que deja Instagram al guardar en cuadrado.
//   2. Le da la colorimetria de los videos del laboratorio: luces calidas (doradas), sombras
//      verde azuladas, menos saturacion y algo mas de contraste, con una vineta suave.
//   3. La reduce (nunca la agranda) y la comprime en WebP: cada una queda en unos 50-200 KB.
//
// El orden de la portada sigue el nombre del archivo (1-bosque.jpg, 2-planta-agua.jpg, ...).
// Uso: npm run fotos

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { extname, basename, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const ENTRADA = resolve(raiz, 'fotos-originales/portada');
const SALIDA = resolve(raiz, 'public/img/blog/portada');
const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp'];
const ANCHOS = [1280, 640];
const CALIDAD = 70;

// Colorimetria de los videos: calidez en luces, verde azulado en sombras, saturacion contenida.
const COLOR = [
  // los azules intensos (cielo, pintura) se calman hacia tonos mas calidos, como en los videos
  "selectivecolor=cyans='-0.2 0 0.25 0':blues='-0.15 0.05 0.3 0'",
  'eq=contrast=1.08:saturation=0.8:gamma=0.97',
  'colorbalance=rs=-0.05:gs=0.01:bs=0.04:rm=0.04:gm=0.01:bm=-0.04:rh=0.09:gh=0.04:bh=-0.08',
  "curves=all='0/0.03 0.25/0.21 0.75/0.75 1/0.96'",
  'vignette=angle=PI/5',
].join(',');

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
    const filtros = `${recorte},scale='min(${ancho},iw)':-2:flags=lanczos,${COLOR}`;
    ejecutar(['-y', '-i', origen, '-vf', filtros, '-c:v', 'libwebp', '-quality', String(CALIDAD), '-compression_level', '6', destino]);
    console.log(`${basename(destino)}  ${Math.round(statSync(destino).size / 1024)} KB`);
  }
}

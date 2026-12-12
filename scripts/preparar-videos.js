// Prepara los videos de fondo del laboratorio para la web (necesita ffmpeg instalado).
// Lee todos los videos de videos-originales/lab/ (.mp4, .mov o .webm) y escribe en public/video/lab/
// un .mp4 liviano sin audio y una imagen .jpg (portada) con el mismo nombre.
//
// Nombres: {area}.mp4 es el video de la franja (agua, energia, suelos, sig, biodiversidad).
// {area}-{variante}.mp4 es opcional: el laboratorio lo funde cuando los controles lo piden
// (agua-estres, agua-critico, energia-eolica, energia-biogas, suelos-agricola, suelos-desnudo,
// biodiversidad-contaminada).
//
// Cada video se convierte en un bucle sin salto: su primer segundo se funde sobre el final.
// Uso: npm run videos            (1280 px de ancho)
//      npm run videos -- 1920    (otro ancho)

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { extname, basename, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const ENTRADA = resolve(raiz, 'videos-originales/lab');
const SALIDA = resolve(raiz, 'public/video/lab');
const EXTENSIONES = ['.mp4', '.mov', '.webm'];
const AREAS = ['agua', 'energia', 'suelos', 'sig', 'biodiversidad'];
const FUNDIDO = 1; // segundos que se funden para cerrar el bucle
const ancho = Number(process.argv[2]) || 1280;

function ejecutar(programa, argumentos) {
  const resultado = spawnSync(programa, argumentos, { encoding: 'utf8' });
  if (resultado.error) throw new Error(`No se encontró ${programa}. Instálalo con: winget install Gyan.FFmpeg`);
  if (resultado.status !== 0) throw new Error(resultado.stderr.split('\n').slice(-6).join('\n'));
  return resultado.stdout;
}

function duracion(archivo) {
  return Number(ejecutar('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', archivo]));
}

if (!existsSync(ENTRADA)) {
  console.warn('No existe videos-originales/lab/. Guarda ahí los videos (agua.mp4, energia.mp4, ...).');
  process.exit(0);
}
mkdirSync(SALIDA, { recursive: true });

const originales = readdirSync(ENTRADA).filter((archivo) => EXTENSIONES.includes(extname(archivo).toLowerCase()));
for (const archivo of originales) {
  const nombre = basename(archivo, extname(archivo)).toLowerCase();
  const original = resolve(ENTRADA, archivo);
  const total = duracion(original);
  if (!(total > FUNDIDO * 3)) {
    console.warn(`${nombre}: el video dura ${total.toFixed(1)} s; se necesitan al menos ${FUNDIDO * 3} s.`);
    continue;
  }

  const video = resolve(SALIDA, `${nombre}.mp4`);
  const filtro = [
    `[0:v]scale=${ancho}:-2,fps=30,split[cuerpo][inicio]`,
    `[inicio]trim=0:${FUNDIDO},setpts=PTS-STARTPTS,format=yuva420p,fade=t=in:st=0:d=${FUNDIDO}:alpha=1,setpts=PTS+${total - 2 * FUNDIDO}/TB[union]`,
    `[cuerpo]trim=${FUNDIDO}:${total},setpts=PTS-STARTPTS[resto]`,
    '[resto][union]overlay=eof_action=pass,format=yuv420p[v]',
  ].join(';');

  ejecutar('ffmpeg', ['-y', '-v', 'error', '-i', original, '-filter_complex', filtro, '-map', '[v]', '-an',
    '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-movflags', '+faststart', video]);
  ejecutar('ffmpeg', ['-y', '-v', 'error', '-ss', '0.5', '-i', video, '-frames:v', '1', '-q:v', '4', resolve(SALIDA, `${nombre}.jpg`)]);

  const megas = (statSync(video).size / 1024 / 1024).toFixed(1);
  console.log(`${nombre}: listo (${(total - FUNDIDO).toFixed(1)} s, ${megas} MB)`);
}

const faltan = AREAS.filter((area) => !existsSync(resolve(SALIDA, `${area}.mp4`)));
if (faltan.length) console.log(`Faltan videos de: ${faltan.join(', ')}. Esas franjas muestran su degradado de respaldo.`);
else console.log('Las cinco franjas tienen video.');

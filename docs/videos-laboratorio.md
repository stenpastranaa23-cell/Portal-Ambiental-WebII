# Videos de fondo del laboratorio (página 06)

El laboratorio son cinco franjas de cine apiladas, una por área. Cada franja tiene un video en bucle, como un GIF. Al tocarla se despliega y su simulador aparece sobre el video. Los controles cambian el video poco a poco: luz, color, turbidez, velocidad y partículas (burbujas, lluvia, destellos, luciérnagas). Las fórmulas están en `src/js/laboratorio/escenas.js`.

| Franja | Archivo | Variantes opcionales (se funden según los controles) |
|---|---|---|
| Calidad del agua | `agua` | `agua-estres`, `agua-critico` |
| Energías renovables | `energia` (solar) | `energia-eolica`, `energia-biogas` |
| Suelos | `suelos` (bosque) | `suelos-agricola`, `suelos-desnudo` |
| Cartografía y SIG | `sig` | — |
| Zoología y biodiversidad | `biodiversidad` | `biodiversidad-contaminada` |

Si falta un video, la franja muestra un degradado. Si falta una variante, se usa el video base con filtros.

## Estilo (para que las cinco se vean como una sola serie)

Paisaje cinematográfico fotorrealista, luz dorada y neblina, gradación de color de película, cámara fija o con un movimiento lento, sin personas en primer plano, sin texto. Lo importante va en la **franja central horizontal** del cuadro, porque la página recorta el video en una franja ancha. 16:9, entre 5 y 10 segundos, pensado para repetirse en bucle.

## Prompts

- **agua**: Photorealistic underwater shot of a clear tropical river, a school of silver fish swimming calmly, sun rays and caustics through the surface, gentle current, static camera.
- **energia**: Cinematic golden-hour landscape of a solar farm on green Central American hills, light mist in the valley, a few wind turbines turning slowly on the ridge, slow lateral camera move.
- **suelos**: Cinematic misty tropical forest slope after rain, red soil path, ferns and roots, drops falling from leaves, god rays through the canopy, static camera.
- **sig**: Cinematic aerial drone shot slowly gliding over a Central American river valley at golden hour: forest, farmland patches and a small town by the river, mist in the hills.
- **biodiversidad**: Photorealistic underwater macro of a clear mountain stream bed: rounded stones with green algae, mayfly nymphs and caddisfly larvae in pebble cases clinging to the stones, warm caustic sunlight, static camera.

## Prepararlos para la web

1. Guarda los videos en `videos-originales/lab/` con los nombres de la tabla (`.mp4`, `.mov` o `.webm`).
2. Ejecuta `npm run videos` (necesita FFmpeg: `winget install Gyan.FFmpeg`).

El script quita el audio, los comprime a 1280 px, funde el final con el inicio para que el bucle no salte y crea la portada `.jpg`. El resultado queda en `public/video/lab/`, que sí se sube. `videos-originales/` no se sube.

## Créditos

Los cinco videos se generaron con IA en Canva (modelo H3 Max, 16:9, 8 s) con los prompts de arriba. Para `biodiversidad` se usó un fondo de río bajo el agua con larvas de insectos (efímeras y tricópteros) sobre las piedras, que es lo que se cuenta en el simulador de bioindicadores.

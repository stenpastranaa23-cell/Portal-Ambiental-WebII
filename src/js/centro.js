// Centro de modelacion ambiental: mapa 3D de Tegucigalpa con relieve real, imagen
// satelital, calles, edificios 3D y nombres (OpenStreetMap via OpenFreeMap), red de rios
// y areas protegidas. Tres modos:
//   - Capas SIG: encender y apagar capas y recorrer lugares (vuelo sobre el Choluteca).
//   - Derrame en el rio: modelo de adveccion-dispersion (src/js/modelo-derrame.js) con
//     linea de tiempo, grafica y estaciones de monitoreo.
//   - Calidad del aire: la estacion PurpleAir del campus como columna 3D y mancha de calor;
//     los valores llegan desde aire.js con el evento "aire:ica".
// Se carga aparte (import dinamico desde main.js) porque MapLibre pesa.

import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre busca su worker junto a su propio archivo, pero Vite lo mueve al empaquetar:
// se lo entregamos ya empaquetado.
import urlWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import geo from '../data/geo/tegucigalpa.json';
import { centro as datos } from '../data/inicio.js';
import { crearModelo } from './modelo-derrame.js';

const EXAGERACION = 1.6;
const CAMPUS = [-87.247828, 14.054234];
const INICIO_DERRAME = 187; // punto del Choluteca frente al centro historico
const FUENTE = ['Noto Sans Regular'];
const FUENTE_NEGRITA = ['Noto Sans Bold'];
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const VISTAS = {
  sig: { center: datos.centro, zoom: 12.2, pitch: 62, bearing: -28 },
  derrame: { center: [-87.212, 14.155], zoom: 11.2, pitch: 60, bearing: -12 },
  aire: { center: CAMPUS, zoom: 15.6, pitch: 64, bearing: -35 },
};

// ---------- utilidades geograficas ----------

const RADIO_TIERRA = 6371;
const aRad = (g) => (g * Math.PI) / 180;

function distanciaKm([lon1, lat1], [lon2, lat2]) {
  const dLat = aRad(lat2 - lat1);
  const dLon = aRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(aRad(lat1)) * Math.cos(aRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA * Math.asin(Math.sqrt(a));
}

function rumbo([lon1, lat1], [lon2, lat2]) {
  const y = Math.sin(aRad(lon2 - lon1)) * Math.cos(aRad(lat2));
  const x = Math.cos(aRad(lat1)) * Math.sin(aRad(lat2)) - Math.sin(aRad(lat1)) * Math.cos(aRad(lat2)) * Math.cos(aRad(lon2 - lon1));
  return (Math.atan2(y, x) * 180) / Math.PI;
}

// Linea con distancias acumuladas para ubicar un punto a cierta distancia del inicio.
function medirLinea(coords) {
  const acumulado = [0];
  for (let i = 1; i < coords.length; i++) acumulado.push(acumulado[i - 1] + distanciaKm(coords[i - 1], coords[i]));
  const total = acumulado.at(-1);
  const puntoA = (km) => {
    const d = Math.max(0, Math.min(km, total));
    const i = acumulado.findIndex((valor) => valor >= d);
    if (i <= 0) return coords[0];
    const t = (d - acumulado[i - 1]) / (acumulado[i] - acumulado[i - 1] || 1);
    return [coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t, coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t];
  };
  return { coords, total, puntoA };
}

// Camino suave para la camara: remuestrea el rio cada 100 m y promedia ±1.5 km,
// asi la camara no sigue cada curva del cauce (eso era lo que la hacia "trabarse").
function caminoSuave(linea) {
  const paso = 0.1;
  const puntos = [];
  for (let km = 0; km <= linea.total; km += paso) puntos.push(linea.puntoA(km));
  const ventana = 15;
  const suave = puntos.map((_, i) => {
    let lon = 0;
    let lat = 0;
    let n = 0;
    for (let j = Math.max(0, i - ventana); j <= Math.min(puntos.length - 1, i + ventana); j++) {
      lon += puntos[j][0];
      lat += puntos[j][1];
      n++;
    }
    return [lon / n, lat / n];
  });
  return medirLinea(suave);
}

// Circulo (poligono) de cierto radio en metros, para la columna de la estacion.
function circulo([lon, lat], metros, lados = 48) {
  const anillo = [];
  for (let i = 0; i <= lados; i++) {
    const a = (i / lados) * Math.PI * 2;
    anillo.push([lon + ((metros / 111320) * Math.cos(a)) / Math.cos(aRad(lat)), lat + (metros / 110540) * Math.sin(a)]);
  }
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [anillo] } };
}

const hexARgba = (hex, alfa) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
};

const suavizar = (actual, objetivo, dt, tau) => actual + (objetivo - actual) * (1 - Math.exp(-dt / tau));

// ---------- estilo del mapa ----------

function crearEstilo() {
  const dem = {
    type: 'raster-dem',
    tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
    encoding: 'terrarium',
    tileSize: 256,
    maxzoom: 14,
    attribution: 'Elevación: Mapzen / AWS Terrain Tiles',
  };
  const nombre = ['coalesce', ['get', 'name:es'], ['get', 'name']];
  const halo = { 'text-color': '#ffffff', 'text-halo-color': 'rgba(10, 22, 16, 0.85)', 'text-halo-width': 1.6, 'text-halo-blur': 0.5 };
  const vias = (clases) => ['match', ['get', 'class'], clases, true, false];
  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      satelite: {
        type: 'raster',
        tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        maxzoom: 19,
        attribution: 'Imágenes © Esri, Maxar, Earthstar Geographics',
      },
      osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenStreetMap · OpenFreeMap' },
      dem,
      'dem-sombras': { ...dem },
    },
    terrain: { source: 'dem', exaggeration: EXAGERACION },
    sky: {
      'sky-color': '#5b8aa6',
      'horizon-color': '#d6e2dc',
      'fog-color': '#c3d1cb',
      'sky-horizon-blend': 0.7,
      'horizon-fog-blend': 0.45,
      'fog-ground-blend': 0.8,
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 10, 0.9, 16, 0.3],
    },
    layers: [
      { id: 'fondo', type: 'background', paint: { 'background-color': '#1d2a22' } },
      {
        id: 'satelite',
        type: 'raster',
        source: 'satelite',
        paint: { 'raster-saturation': -0.12, 'raster-contrast': 0.08, 'raster-brightness-max': 0.95, 'raster-fade-duration': 200 },
      },
      {
        id: 'sombras',
        type: 'hillshade',
        source: 'dem-sombras',
        paint: { 'hillshade-exaggeration': 0.3, 'hillshade-shadow-color': '#0b140f', 'hillshade-highlight-color': 'rgba(255, 245, 220, 0.18)' },
      },
      // Calles y carreteras
      {
        id: 'calles-menores',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        minzoom: 13.5,
        filter: vias(['minor', 'service', 'track']),
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#fff4d6', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13.5, 0, 15, 0.45], 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 0.5, 18, 4] },
      },
      {
        id: 'calles-secundarias',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        minzoom: 11,
        filter: vias(['secondary', 'tertiary']),
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#fde7a8', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.35, 14, 0.7], 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.6, 18, 7] },
      },
      {
        id: 'calles-principales-brillo',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        filter: vias(['motorway', 'trunk', 'primary']),
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#f6b94a', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.12, 15, 0.3], 'line-blur': 3, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 18, 18] },
      },
      {
        id: 'calles-principales',
        type: 'line',
        source: 'osm',
        'source-layer': 'transportation',
        filter: vias(['motorway', 'trunk', 'primary']),
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#ffd479', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.55, 14, 0.9], 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.8, 18, 8] },
      },
      // Edificios 3D
      {
        id: 'edificios',
        type: 'fill-extrusion',
        source: 'osm',
        'source-layer': 'building',
        minzoom: 14,
        paint: {
          'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, '#e7dfcc', 30, '#f4efe4', 80, '#ffffff'],
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, 0.9],
          'fill-extrusion-vertical-gradient': true,
        },
      },
      // Nombres
      {
        id: 'nombres-calles',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'transportation_name',
        minzoom: 14.5,
        layout: { 'symbol-placement': 'line', 'text-field': nombre, 'text-font': FUENTE, 'text-size': 11, 'text-max-angle': 30 },
        paint: halo,
      },
      {
        id: 'nombres-agua',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'water_name',
        layout: { 'text-field': nombre, 'text-font': FUENTE, 'text-size': 12 },
        paint: { ...halo, 'text-color': '#bde9ff' },
      },
      {
        id: 'nombres-barrios',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'place',
        minzoom: 12.5,
        filter: ['match', ['get', 'class'], ['suburb', 'neighbourhood', 'quarter', 'village', 'hamlet'], true, false],
        layout: { 'text-field': nombre, 'text-font': FUENTE, 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 10, 16, 13], 'text-transform': 'uppercase', 'text-letter-spacing': 0.08 },
        paint: { ...halo, 'text-color': '#f1f5ef' },
      },
      {
        id: 'nombres-ciudades',
        type: 'symbol',
        source: 'osm',
        'source-layer': 'place',
        filter: ['match', ['get', 'class'], ['city', 'town'], true, false],
        layout: { 'text-field': nombre, 'text-font': FUENTE_NEGRITA, 'text-size': ['interpolate', ['linear'], ['zoom'], 9, 13, 14, 20] },
        paint: halo,
      },
    ],
  };
}

function agregarCapas(map, rioDerrame) {
  map.addSource('rios', { type: 'geojson', data: geo.rios });
  map.addSource('choluteca', { type: 'geojson', data: geo.choluteca });
  map.addSource('areas', { type: 'geojson', data: geo.areas });
  map.addSource('derrame', {
    type: 'geojson',
    lineMetrics: true,
    data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: rioDerrame.coords } },
  });
  const antes = 'calles-menores'; // agua y areas debajo de calles y edificios

  map.addLayer({ id: 'areas-relleno', type: 'fill', source: 'areas', paint: { 'fill-color': '#8bc34a', 'fill-opacity': 0.12 } }, antes);
  map.addLayer(
    { id: 'areas-borde', type: 'line', source: 'areas', paint: { 'line-color': '#b5e07a', 'line-width': 1.6, 'line-dasharray': [2, 1.5], 'line-opacity': 0.9 } },
    antes
  );

  const anchoRio = (base) => ['interpolate', ['linear'], ['zoom'], 10, ['case', ['get', 'principal'], base * 1.6, base * 0.6], 16, ['case', ['get', 'principal'], base * 4, base * 2]];
  map.addLayer(
    { id: 'rios-brillo', type: 'line', source: 'rios', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#38bdf8', 'line-width': anchoRio(3), 'line-blur': 4, 'line-opacity': 0.3 } },
    antes
  );
  map.addLayer(
    { id: 'rios-linea', type: 'line', source: 'rios', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#9ddcfb', 'line-width': anchoRio(0.8), 'line-opacity': 0.85 } },
    antes
  );
  map.addLayer(
    {
      id: 'choluteca-brillo',
      type: 'line',
      source: 'choluteca',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#38bdf8', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 8, 16, 26], 'line-blur': 7, 'line-opacity': 0.4 },
    },
    antes
  );
  map.addLayer(
    {
      id: 'choluteca-linea',
      type: 'line',
      source: 'choluteca',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#c7efff', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.6, 16, 5] },
    },
    antes
  );

  // Mancha del derrame: el degradado se recalcula en cada cuadro.
  map.addLayer({
    id: 'derrame-brillo',
    type: 'line',
    source: 'derrame',
    layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'none' },
    paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 26, 15, 54], 'line-blur': 14, 'line-gradient': 'rgba(0,0,0,0)' },
  });
  map.addLayer({
    id: 'derrame-linea',
    type: 'line',
    source: 'derrame',
    layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'none' },
    paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 7, 15, 14], 'line-gradient': 'rgba(0,0,0,0)' },
  });

  // Estacion de calidad del aire: mancha de calor y columna.
  const puntosCalor = [];
  for (let anillo = 0; anillo < 6; anillo++) {
    const n = 6 + anillo * 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + anillo * 0.4;
      const r = anillo * 90; // metros
      puntosCalor.push({
        type: 'Feature',
        properties: { peso: 1 - anillo / 6 },
        geometry: { type: 'Point', coordinates: [CAMPUS[0] + ((r / 111320) * Math.cos(a)) / Math.cos(aRad(CAMPUS[1])), CAMPUS[1] + (r / 110540) * Math.sin(a)] },
      });
    }
  }
  map.addSource('aire-calor', { type: 'geojson', data: { type: 'FeatureCollection', features: puntosCalor } });
  map.addSource('aire-columna', { type: 'geojson', data: circulo(CAMPUS, 38) });
  map.addSource('aire-base', { type: 'geojson', data: circulo(CAMPUS, 70) });
  map.addLayer(
    {
      id: 'aire-calor',
      type: 'heatmap',
      source: 'aire-calor',
      layout: { visibility: 'none' },
      paint: { 'heatmap-weight': ['get', 'peso'], 'heatmap-radius': 60, 'heatmap-intensity': 0.6, 'heatmap-opacity': 0.75 },
    },
    'edificios'
  );
  map.addLayer({
    id: 'aire-base',
    type: 'line',
    source: 'aire-base',
    layout: { visibility: 'none' },
    paint: { 'line-color': '#ffffff', 'line-width': 1.5, 'line-dasharray': [1, 1.5], 'line-opacity': 0.8 },
  });
  map.addLayer({
    id: 'aire-columna',
    type: 'fill-extrusion',
    source: 'aire-columna',
    layout: { visibility: 'none' },
    paint: { 'fill-extrusion-color': '#3fbf5a', 'fill-extrusion-height': 120, 'fill-extrusion-opacity': 0.85, 'fill-extrusion-vertical-gradient': true },
  });
}

const CAPAS_POR_CLAVE = {
  satelite: ['satelite'],
  calles: ['calles-menores', 'calles-secundarias', 'calles-principales-brillo', 'calles-principales'],
  edificios: ['edificios'],
  nombres: ['nombres-calles', 'nombres-agua', 'nombres-barrios', 'nombres-ciudades'],
  rios: ['rios-brillo', 'rios-linea', 'choluteca-brillo', 'choluteca-linea'],
  areas: ['areas-relleno', 'areas-borde'],
};
const CAPAS_POR_MODO = {
  derrame: ['derrame-brillo', 'derrame-linea'],
  aire: ['aire-calor', 'aire-base', 'aire-columna'],
};

// Etiqueta HTML sobre el mapa.
function etiqueta(map, lngLat, texto, tipo = '') {
  const el = document.createElement('div');
  el.className = `centro-etiqueta ${tipo ? `centro-etiqueta--${tipo}` : ''}`;
  el.innerHTML = `<span class="centro-etiqueta__punto"></span><span class="centro-etiqueta__texto">${texto}</span>`;
  return new maplibregl.Marker({ element: el, anchor: 'bottom-left' }).setLngLat(lngLat).addTo(map);
}

// Color de la mancha segun la concentracion relativa a la norma.
function colorMancha(c, norma) {
  const r = c / norma;
  if (r < 0.03) return 'rgba(56, 189, 248, 0)';
  if (r < 0.5) return `rgba(56, 189, 248, ${(0.25 + r).toFixed(2)})`;
  if (r < 1) return `rgba(250, 204, 21, ${(0.7 + r * 0.3).toFixed(2)})`;
  if (r < 3) return 'rgba(249, 115, 22, 1)';
  return 'rgba(239, 68, 68, 1)';
}

const formatoHoras = (horas) => {
  const h = Math.floor(horas);
  const m = Math.floor((horas - h) * 60);
  return `${h} h ${String(m).padStart(2, '0')} min`;
};

// ---------- grafica de concentracion ----------

const G = { ancho: 320, alto: 150, izq: 34, der: 10, arr: 12, aba: 24 };

function dibujarGrafica(svg, rio, modelo, contaminante, t, yMax) {
  const anchoUtil = G.ancho - G.izq - G.der;
  const altoUtil = G.alto - G.arr - G.aba;
  const x = (km) => G.izq + (km / rio.total) * anchoUtil;
  const y = (c) => G.arr + altoUtil - (Math.min(c, yMax) / yMax) * altoUtil;

  const muestras = 160;
  const puntos = [];
  for (let i = 0; i <= muestras; i++) {
    const km = (i / muestras) * rio.total;
    puntos.push([x(km), y(t > 0 ? modelo.concentracion(km, t) : 0)]);
  }
  const linea = puntos.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join('');
  const area = `${linea}L${x(rio.total)} ${y(0)}L${x(0)} ${y(0)}Z`;

  const marcasX = [0, 0.25, 0.5, 0.75, 1].map((f) => f * rio.total);
  const marcasY = [0, yMax / 2, yMax];
  const yNorma = y(contaminante.norma);
  const estaciones = datos.estaciones.filter((km) => km <= rio.total);

  svg.innerHTML = `
    <defs>
      <linearGradient id="grafica-relleno" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f97316" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#38bdf8" stop-opacity="0.04"/>
      </linearGradient>
    </defs>
    ${marcasY.map((c) => `<line class="grafica__rejilla" x1="${G.izq}" x2="${G.ancho - G.der}" y1="${y(c)}" y2="${y(c)}"/><text class="grafica__eje" x="${G.izq - 6}" y="${y(c) + 3}" text-anchor="end">${c < 10 ? c.toFixed(1) : Math.round(c)}</text>`).join('')}
    ${marcasX.map((km) => `<text class="grafica__eje" x="${x(km)}" y="${G.alto - 8}" text-anchor="middle">${km.toFixed(0)}</text>`).join('')}
    ${estaciones.map((km, i) => `<line class="grafica__estacion" x1="${x(km)}" x2="${x(km)}" y1="${G.arr}" y2="${G.arr + altoUtil}"/><text class="grafica__estacion-texto" x="${x(km) + 3}" y="${G.arr + 8}">E${i + 1}</text>`).join('')}
    <text class="grafica__eje" x="${G.ancho - G.der}" y="${G.alto - 0.5}" text-anchor="end">km río abajo</text>
    <line class="grafica__norma" x1="${G.izq}" x2="${G.ancho - G.der}" y1="${yNorma}" y2="${yNorma}"/>
    <text class="grafica__norma-texto" x="${G.ancho - G.der}" y="${yNorma - 4}" text-anchor="end">Límite ${contaminante.norma} mg/L</text>
    <path class="grafica__area" d="${area}" fill="url(#grafica-relleno)"/>
    <path class="grafica__linea" d="${linea}"/>
    <line class="grafica__cursor" id="grafica-cursor" x1="0" x2="0" y1="${G.arr}" y2="${G.arr + altoUtil}" visibility="hidden"/>
    <circle class="grafica__punto" id="grafica-punto" r="4" visibility="hidden"/>
    <rect class="grafica__zona" x="${G.izq}" y="${G.arr}" width="${anchoUtil}" height="${altoUtil}"/>`;

  return { x, y, anchoUtil };
}

// ---------- inicio ----------

export function iniciarCentro() {
  const contenedor = document.getElementById('centro-mapa');
  const consola = document.getElementById('consola');
  if (!contenedor || !consola || contenedor.dataset.listo) return;
  contenedor.dataset.listo = 'si';
  maplibregl.setWorkerUrl(urlWorker);

  const $ = (id) => document.getElementById(id);
  const cargando = $('centro-cargando');
  const choluteca = geo.choluteca.geometry.coordinates;
  const rioCompleto = medirLinea(choluteca);
  const caminoVuelo = caminoSuave(rioCompleto);
  const rio = medirLinea(choluteca.slice(INICIO_DERRAME));

  let map;
  try {
    map = new maplibregl.Map({
      container: contenedor,
      style: crearEstilo(),
      ...VISTAS.sig,
      maxPitch: 80,
      minZoom: 9,
      maxBounds: [
        [-87.75, 13.65],
        [-86.7, 14.55],
      ],
      attributionControl: false,
      cooperativeGestures: true,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + rueda del mouse para acercar el mapa',
        'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + rueda del mouse para acercar el mapa',
        'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
        'NavigationControl.ZoomIn': 'Acercar',
        'NavigationControl.ZoomOut': 'Alejar',
        'NavigationControl.ResetBearing': 'Orientar al norte',
      },
    });
  } catch {
    cargando.textContent = 'Tu navegador no puede mostrar el mapa 3D (WebGL desactivado).';
    return;
  }
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-left');
  map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

  // Lecturas de la barra: coordenadas, altitud y hora de Tegucigalpa.
  const hora = new Intl.DateTimeFormat('es-HN', { timeZone: 'America/Tegucigalpa', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tic = () => ($('centro-hora').textContent = hora.format(new Date()));
  tic();
  window.setInterval(tic, 1000);

  const leerPunto = (lngLat) => {
    $('centro-lat').textContent = lngLat.lat.toFixed(4);
    $('centro-lon').textContent = lngLat.lng.toFixed(4);
    const alt = map.getTerrain() ? map.queryTerrainElevation(lngLat) : null;
    $('centro-alt').textContent = alt === null ? '— m' : `${Math.round(alt / EXAGERACION).toLocaleString('es-HN')} m`;
  };
  map.on('mousemove', (e) => leerPunto(e.lngLat));
  map.on('moveend', () => leerPunto(map.getCenter()));

  // ---------- giro lento cuando nadie lo toca ----------
  let girando = false;
  let ultimoToque = performance.now();
  let modo = 'sig';
  let enPantalla = true;
  let vuelo = null;
  const tocar = () => {
    ultimoToque = performance.now();
    girando = false;
  };
  const girar = () => {
    const quieto = performance.now() - ultimoToque > 6000;
    if (!reducirMovimiento && enPantalla && quieto && !vuelo && modo !== 'derrame' && !map.isMoving()) girando = true;
    if (girando && enPantalla && !vuelo) map.setBearing(map.getBearing() + 0.04);
    window.requestAnimationFrame(girar);
  };
  new IntersectionObserver(([entrada]) => (enPantalla = entrada.isIntersecting)).observe(contenedor);

  // ---------- recorridos y vuelo sobre el Choluteca ----------
  const botonesRecorrido = consola.querySelectorAll('[data-recorrido]');
  const marcarRecorrido = (indice) => botonesRecorrido.forEach((b) => b.classList.toggle('recorridos__boton--activo', Number(b.dataset.recorrido) === indice));

  const detenerVuelo = () => {
    if (!vuelo) return;
    window.cancelAnimationFrame(vuelo);
    vuelo = null;
    consola.classList.remove('consola--volando');
    marcarRecorrido(-1);
  };

  // Camara que sigue el camino suave del rio a velocidad constante, mirando hacia adelante.
  const volarRio = (indice) => {
    girando = false;
    consola.classList.add('consola--volando');
    marcarRecorrido(indice);
    const velocidad = 0.75; // km por segundo de pantalla
    const adelante = 1.8; // km que mira por delante
    let km = 0;
    let rumboCamara = rumbo(caminoVuelo.puntoA(0), caminoVuelo.puntoA(adelante));
    vuelo = -1; // preparando: la camara va al inicio del rio
    map.flyTo({ center: caminoVuelo.puntoA(0), zoom: 13, pitch: 66, bearing: rumboCamara, duration: 2500, essential: true });
    map.once('moveend', () => {
      if (vuelo !== -1) return;
      let antes = performance.now();
      const paso = (ahora) => {
        const dt = Math.min(0.05, (ahora - antes) / 1000);
        antes = ahora;
        km += velocidad * dt;
        const aqui = caminoVuelo.puntoA(km);
        const objetivo = rumbo(aqui, caminoVuelo.puntoA(km + adelante));
        const diferencia = ((objetivo - rumboCamara + 540) % 360) - 180;
        rumboCamara = suavizar(rumboCamara, rumboCamara + diferencia, dt, 1.2);
        map.jumpTo({ center: aqui, bearing: rumboCamara });
        if (km < caminoVuelo.total) vuelo = window.requestAnimationFrame(paso);
        else {
          detenerVuelo();
          map.flyTo({ ...VISTAS.sig, duration: 4000 });
        }
      };
      vuelo = window.requestAnimationFrame(paso);
    });
  };

  const irA = (indice) => {
    const recorrido = datos.recorridos[indice];
    detenerVuelo();
    if (recorrido.tipo === 'vuelo') return volarRio(indice);
    const [zoom, pitch, bearing] = recorrido.vista;
    marcarRecorrido(indice);
    girando = false;
    map.flyTo({ center: recorrido.lugar, zoom, pitch, bearing, duration: reducirMovimiento ? 0 : 5000, curve: 1.5, essential: true });
    // Al llegar gira despacio alrededor del lugar.
    map.once('moveend', () => {
      ultimoToque = 0;
    });
  };
  botonesRecorrido.forEach((b) =>
    b.addEventListener('click', () => {
      const indice = Number(b.dataset.recorrido);
      // Un segundo clic en el vuelo que esta corriendo lo detiene.
      if (vuelo && b.classList.contains('recorridos__boton--activo')) return detenerVuelo();
      irA(indice);
    })
  );

  // Tocar el mapa detiene el vuelo y el giro.
  ['mousedown', 'wheel', 'touchstart', 'keydown'].forEach((evento) =>
    contenedor.addEventListener(
      evento,
      () => {
        tocar();
        detenerVuelo();
      },
      { passive: true }
    )
  );

  // ---------- derrame ----------
  const derrame = { t: 0, corriendo: false, cuadro: null, ultimo: 0, modelo: null, tMax: 20, yMax: 1, marcadorFrente: null };
  const tipo = $('derrame-tipo');
  const caudal = $('derrame-caudal');
  const velocidadReproduccion = $('derrame-velocidad');
  const lineaTiempo = $('derrame-linea-tiempo');
  const botonIniciar = $('derrame-iniciar');
  const svg = $('derrame-grafica');
  const lectura = $('derrame-lectura');
  let escala = null;

  const contaminante = () => datos.contaminantes[Number(tipo.value)];

  const pintarEstaciones = () => {
    const c = contaminante();
    $('derrame-estaciones').innerHTML = datos.estaciones
      .filter((km) => km <= rio.total)
      .map((km, i) => {
        const e = derrame.modelo.estacion(km);
        const pasado = derrame.t >= e.hora;
        return `<tr class="${pasado ? 'estaciones__fila--pasada' : ''}">
          <td><strong>E${i + 1}</strong> · km ${km}</td>
          <td>${formatoHoras(e.hora)}</td>
          <td class="${e.pico > c.norma ? 'estaciones__alto' : 'estaciones__ok'}">${e.pico.toFixed(e.pico < 10 ? 2 : 1)} mg/L</td>
          <td>${e.sobreNorma > 0 ? formatoHoras(e.sobreNorma) : 'No la supera'}</td>
        </tr>`;
      })
      .join('');
  };

  const pintarDerrame = () => {
    const c = contaminante();
    const modelo = derrame.modelo;
    const t = derrame.t;
    const pico = t > 0 ? modelo.pico(t) : 0;
    const frente = Math.min((modelo.hidraulica.velocidad * t * 3600) / 1000, rio.total);

    lineaTiempo.value = t;
    lineaTiempo.style.setProperty('--avance', `${(t / derrame.tMax) * 100}%`);
    $('derrame-reloj').textContent = `${formatoHoras(t)} después del derrame`;
    $('derrame-distancia').textContent = `${frente.toFixed(1)} km`;
    $('derrame-pico').textContent = t > 0 ? `${pico.toFixed(pico < 10 ? 2 : 1)} mg/L` : '—';
    $('derrame-masa').textContent = `${Math.round(modelo.masaRestante(t) * 100)} %`;
    const estado = $('derrame-estado');
    const supera = pico > c.norma;
    const salio = (modelo.hidraulica.velocidad * t * 3600) / 1000 > rio.total;
    estado.textContent = t === 0 ? 'En espera' : salio ? 'Salió del tramo' : supera ? `Sobre el límite ×${(pico / c.norma).toFixed(1)}` : 'Bajo el límite';
    estado.dataset.nivel = t === 0 ? '' : supera && !salio ? 'alto' : 'ok';

    if (t > 0) {
      const pasos = 72;
      const degradado = ['interpolate', ['linear'], ['line-progress']];
      for (let i = 0; i <= pasos; i++) degradado.push(i / pasos, colorMancha(modelo.concentracion((i / pasos) * rio.total, t), c.norma));
      map.setPaintProperty('derrame-linea', 'line-gradient', degradado);
      map.setPaintProperty('derrame-brillo', 'line-gradient', degradado);
      derrame.marcadorFrente.setLngLat(rio.puntoA(frente));
      derrame.marcadorFrente.getElement().hidden = modo !== 'derrame' || salio;
    } else {
      map.setPaintProperty('derrame-linea', 'line-gradient', 'rgba(0,0,0,0)');
      map.setPaintProperty('derrame-brillo', 'line-gradient', 'rgba(0,0,0,0)');
      derrame.marcadorFrente.getElement().hidden = true;
    }

    escala = dibujarGrafica(svg, rio, modelo, c, t, derrame.yMax);
    consola.querySelectorAll('#derrame-estaciones tr').forEach((fila, i) => {
      const e = modelo.estacion(datos.estaciones[i]);
      fila.classList.toggle('estaciones__fila--pasada', t >= e.hora);
    });
  };

  // Rehace el modelo cuando cambian el contaminante o el caudal.
  const prepararModelo = () => {
    const c = contaminante();
    derrame.modelo = crearModelo(c, Number(caudal.value));
    const h = derrame.modelo.hidraulica;
    $('hid-velocidad').textContent = `${h.velocidad.toFixed(2)} m/s`;
    $('hid-ancho').textContent = `${h.ancho.toFixed(0)} m`;
    $('hid-profundidad').textContent = `${h.profundidad.toFixed(2)} m`;
    $('hid-dispersion').textContent = `${h.dispersion.toFixed(1)} m²/s`;
    derrame.tMax = Math.ceil(derrame.modelo.llegada(rio.total) * 1.15 + 2);
    derrame.yMax = Math.max(c.norma * 2, derrame.modelo.estacion(2).pico);
    lineaTiempo.max = derrame.tMax;
    derrame.t = Math.min(derrame.t, derrame.tMax);
    pintarEstaciones();
    pintarDerrame();
  };

  const pausar = () => {
    derrame.corriendo = false;
    window.cancelAnimationFrame(derrame.cuadro);
    botonIniciar.classList.remove('reproductor__boton--pausa');
    botonIniciar.setAttribute('aria-label', 'Continuar simulación');
    consola.classList.remove('consola--simulando');
  };

  const avanzar = (ahora) => {
    const dt = Math.min(0.1, (ahora - derrame.ultimo) / 1000);
    derrame.ultimo = ahora;
    derrame.t = Math.min(derrame.tMax, derrame.t + dt * Number(velocidadReproduccion.value));
    pintarDerrame();
    if (derrame.t >= derrame.tMax) return pausar();
    derrame.cuadro = window.requestAnimationFrame(avanzar);
  };

  const reproducir = () => {
    if (derrame.t >= derrame.tMax) derrame.t = 0;
    derrame.corriendo = true;
    botonIniciar.classList.add('reproductor__boton--pausa');
    botonIniciar.setAttribute('aria-label', 'Pausar simulación');
    consola.classList.add('consola--simulando');
    derrame.ultimo = performance.now();
    derrame.cuadro = window.requestAnimationFrame(avanzar);
  };

  botonIniciar.addEventListener('click', () => (derrame.corriendo ? pausar() : reproducir()));
  $('derrame-reiniciar').addEventListener('click', () => {
    pausar();
    derrame.t = 0;
    botonIniciar.setAttribute('aria-label', 'Iniciar simulación');
    pintarDerrame();
  });
  lineaTiempo.addEventListener('input', () => {
    pausar();
    derrame.t = Number(lineaTiempo.value);
    pintarDerrame();
  });
  tipo.addEventListener('change', prepararModelo);
  caudal.addEventListener('input', () => {
    $('derrame-caudal-valor').textContent = `${caudal.value} m³/s`;
    prepararModelo();
  });

  // Lectura de la grafica al pasar el mouse.
  svg.addEventListener('pointermove', (evento) => {
    if (!escala || !derrame.modelo) return;
    const caja = svg.getBoundingClientRect();
    const px = ((evento.clientX - caja.left) / caja.width) * G.ancho;
    const km = Math.max(0, Math.min(rio.total, ((px - G.izq) / escala.anchoUtil) * rio.total));
    const c = derrame.t > 0 ? derrame.modelo.concentracion(km, derrame.t) : 0;
    const cursor = svg.querySelector('#grafica-cursor');
    const punto = svg.querySelector('#grafica-punto');
    cursor.setAttribute('x1', escala.x(km));
    cursor.setAttribute('x2', escala.x(km));
    cursor.setAttribute('visibility', 'visible');
    punto.setAttribute('cx', escala.x(km));
    punto.setAttribute('cy', escala.y(c));
    punto.setAttribute('visibility', 'visible');
    lectura.innerHTML = `km <strong>${km.toFixed(1)}</strong> · <strong>${c.toFixed(c < 10 ? 2 : 1)}</strong> mg/L ${c > contaminante().norma ? '<em>sobre el límite</em>' : ''}`;
  });
  svg.addEventListener('pointerleave', () => {
    svg.querySelector('#grafica-cursor')?.setAttribute('visibility', 'hidden');
    svg.querySelector('#grafica-punto')?.setAttribute('visibility', 'hidden');
    lectura.textContent = 'Pasa el mouse sobre la curva';
  });

  // ---------- calidad del aire ----------
  const pintarAire = ({ ica, color }) => {
    if (!map.getLayer('aire-columna')) return;
    map.setPaintProperty('aire-columna', 'fill-extrusion-color', color);
    map.setPaintProperty('aire-columna', 'fill-extrusion-height', 60 + Math.min(ica, 300) * 3.2);
    map.setPaintProperty('aire-calor', 'heatmap-color', ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', 0.25, hexARgba(color, 0.18), 0.6, hexARgba(color, 0.45), 1, hexARgba(color, 0.75)]);
    map.setPaintProperty('aire-calor', 'heatmap-radius', ['interpolate', ['linear'], ['zoom'], 12, 12 + ica / 10, 16, 50 + ica / 2.5]);
    const marca = document.querySelector('.centro-etiqueta--estacion');
    if (marca) {
      marca.style.setProperty('--estacion', color);
      marca.querySelector('.centro-etiqueta__texto').innerHTML = `Estación UNICAH · <strong>ICA ${ica}</strong>`;
    }
  };
  document.addEventListener('aire:ica', (e) => pintarAire(e.detail));

  // ---------- modos ----------
  const botonesModo = consola.querySelectorAll('.consola__modo');
  const paneles = consola.querySelectorAll('.panel');
  const cambiarModo = (nuevo) => {
    if (nuevo === modo) return;
    if (derrame.corriendo) pausar();
    detenerVuelo();
    modo = nuevo;
    consola.dataset.modo = modo;
    botonesModo.forEach((b) => {
      const activo = b.dataset.modo === modo;
      b.classList.toggle('consola__modo--activo', activo);
      b.setAttribute('aria-selected', activo);
    });
    paneles.forEach((p) => (p.hidden = p.dataset.panel !== modo));
    Object.entries(CAPAS_POR_MODO).forEach(([clave, capas]) =>
      capas.forEach((capa) => map.getLayer(capa) && map.setLayoutProperty(capa, 'visibility', clave === modo ? 'visible' : 'none'))
    );
    document.querySelectorAll('.centro-etiqueta--derrame').forEach((el) => (el.hidden = modo !== 'derrame'));
    if (modo === 'derrame') pintarDerrame();
    tocar();
    map.flyTo({ ...VISTAS[modo], duration: reducirMovimiento ? 0 : 3200, essential: true });
  };
  botonesModo.forEach((b) => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));

  // ---------- pantalla completa ----------
  const botonCompleta = $('centro-completa');
  botonCompleta.hidden = !document.fullscreenEnabled;
  botonCompleta.addEventListener('click', () =>
    document.fullscreenElement ? document.exitFullscreen() : consola.requestFullscreen().catch(() => {})
  );
  document.addEventListener('fullscreenchange', () => {
    const completa = document.fullscreenElement === consola;
    botonCompleta.setAttribute('aria-label', completa ? 'Salir de pantalla completa' : 'Ver en pantalla completa');
    botonCompleta.title = completa ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa';
    // En pantalla completa la rueda del mouse acerca el mapa sin pedir Ctrl.
    if (completa) map.cooperativeGestures.disable();
    else map.cooperativeGestures.enable();
  });

  // ---------- capas SIG ----------
  consola.querySelectorAll('[data-capa]').forEach((casilla) =>
    casilla.addEventListener('change', () => {
      const clave = casilla.dataset.capa;
      if (clave === 'relieve') {
        map.setTerrain(casilla.checked ? { source: 'dem', exaggeration: EXAGERACION } : null);
        map.setLayoutProperty('sombras', 'visibility', casilla.checked ? 'visible' : 'none');
        return;
      }
      (CAPAS_POR_CLAVE[clave] || []).forEach((capa) => map.getLayer(capa) && map.setLayoutProperty(capa, 'visibility', casilla.checked ? 'visible' : 'none'));
    })
  );
  $('sig-rios').textContent = geo.rios.features.length;
  $('sig-km').textContent = `${rioCompleto.total.toFixed(1)} km`;
  $('sig-areas').textContent = geo.areas.features.length;

  // ---------- carga ----------
  map.on('load', () => {
    agregarCapas(map, rio);

    etiqueta(map, choluteca[Math.round(choluteca.length * 0.72)], 'Río Choluteca', 'rio');
    etiqueta(map, CAMPUS, 'Estación UNICAH', 'estacion');
    geo.areas.features.forEach((area) => {
      const anillo = area.geometry.type === 'Polygon' ? area.geometry.coordinates[0] : area.geometry.coordinates[0][0];
      const centroide = anillo.reduce((s, [lon, lat]) => [s[0] + lon / anillo.length, s[1] + lat / anillo.length], [0, 0]);
      etiqueta(map, centroide, area.properties.nombre, 'area');
    });
    etiqueta(map, rio.coords[0], 'Punto del derrame', 'derrame');
    datos.estaciones
      .filter((km) => km <= rio.total)
      .forEach((km, i) => etiqueta(map, rio.puntoA(km), `E${i + 1} · km ${km}`, 'derrame'));
    const frente = document.createElement('div');
    frente.className = 'centro-frente';
    derrame.marcadorFrente = new maplibregl.Marker({ element: frente }).setLngLat(rio.coords[0]).addTo(map);
    frente.hidden = true;
    document.querySelectorAll('.centro-etiqueta--derrame').forEach((el) => (el.hidden = true));

    prepararModelo();
    const indice = Number(consola.dataset.ica);
    const color = getComputedStyle(consola).getPropertyValue('--aire-color').trim();
    if (Number.isFinite(indice) && color) pintarAire({ ica: indice, color });

    map.once('idle', () => {
      consola.classList.add('consola--lista');
      cargando.hidden = true;
      contenedor.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
    });
    window.requestAnimationFrame(girar);
  });
  map.on('error', () => {
    // Un mosaico que falla no detiene el mapa; solo quitamos el aviso de carga.
    window.setTimeout(() => {
      consola.classList.add('consola--lista');
      cargando.hidden = true;
    }, 4000);
  });
}

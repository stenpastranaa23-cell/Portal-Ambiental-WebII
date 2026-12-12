// Centro de modelacion ambiental: mapa 3D de Tegucigalpa con relieve real, imagen
// satelital, calles, edificios 3D y nombres (OpenStreetMap via OpenFreeMap), red de rios
// y areas protegidas. Tres modos:
//   - Capas SIG: encender y apagar capas y el viaje guiado de Kai por Honduras.
//   - Derrame en el rio: modelo de adveccion-dispersion (src/js/modelo-derrame.js) con
//     linea de tiempo, grafica y estaciones de monitoreo.
//   - Calidad del aire: al estilo del mapa de PurpleAir, un circulo de color con el ICA por
//     punto (el sensor del campus y las ciudades del modelo); los datos llegan desde aire.js
//     con el evento "aire:puntos".
// Se carga aparte (import dinamico desde main.js) porque MapLibre pesa.

import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre busca su worker junto a su propio archivo, pero Vite lo mueve al empaquetar:
// se lo entregamos ya empaquetado.
import urlWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import geo from '../data/geo/tegucigalpa.json';
import { centro as datos, kai } from '../data/simulaciones.js';
import { crearModelo } from './modelo-derrame.js';
import { empezarCauce, seguirCauce, piezasDeRasgos, comunidadesRioAbajo, caudalSugerido, unirRios } from './rio-osm.js';

const EXAGERACION = 1.6;
const CAMPUS = [-87.247828, 14.054234];
const INICIO_DERRAME = 187; // punto del Choluteca frente al centro historico
const FUENTE = ['Noto Sans Regular'];
const FUENTE_NEGRITA = ['Noto Sans Bold'];
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Con "ahorro de datos" o conexion lenta el mapa arranca sin relieve 3D ni edificios (son lo
// que mas descarga); la persona puede activarlos en el panel de capas.
const conexion = navigator.connection;
const ahorroDatos = Boolean(conexion && (conexion.saveData || /(^|-)2g|3g/.test(conexion.effectiveType || '')));

function soportaWebGL() {
  try {
    const lienzo = document.createElement('canvas');
    return Boolean(lienzo.getContext('webgl2') || lienzo.getContext('webgl'));
  } catch {
    return false;
  }
}

// Vista inicial desde el espacio: America Central en el centro del globo
const VISTA_ESPACIO = { center: [-86.5, 15.5], zoom: 1.7, pitch: 0, bearing: 0 };

const VISTAS = {
  sig: { center: datos.centro, zoom: 12.2, pitch: 62, bearing: -28 },
  derrame: { center: [-87.212, 14.155], zoom: 11.2, pitch: 60, bearing: -12 },
  // aire: el campus de la UNICAH en 3D, donde esta la estacion
  aire: { center: CAMPUS, zoom: 16.2, pitch: 62, bearing: -35 },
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

// Circulo (poligono) de cierto radio en metros, para la columna de la estacion.
function circulo([lon, lat], metros, lados = 48) {
  const anillo = [];
  for (let i = 0; i <= lados; i++) {
    const a = (i / lados) * Math.PI * 2;
    anillo.push([lon + ((metros / 111320) * Math.cos(a)) / Math.cos(aRad(lat)), lat + (metros / 110540) * Math.sin(a)]);
  }
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [anillo] } };
}

// Mosaicos de NASA GIBS (Web Mercator) de una capa y un dia (AAAA-MM-DD, en UTC)
const nasaMosaicos = (capa, nivel, formato, fecha) =>
  `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${capa}/default/${fecha}/GoogleMapsCompatible_${nivel}/{z}/{y}/{x}.${formato}`;
// los satelites pasan por Honduras a medio dia; la imagen completa del dia sale al siguiente
const diaUtc = (atras) => new Date(Date.now() - atras * 86400000).toISOString().slice(0, 10);
let diasAtras = 1;
let fechaNasa = diaUtc(diasAtras);

// Los nombres vienen de OpenStreetMap: se escapan antes de meterlos en HTML.
const escaparHtml = (texto) => String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const hexARgba = (hex, alfa) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
};


// ---------- estilo del mapa ----------

function crearEstilo({ relieve = true } = {}) {
  const dem = {
    type: 'raster-dem',
    tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
    encoding: 'terrarium',
    tileSize: 256,
    // Con zoom 12 el relieve se ve igual de bien y se piden muchos menos mosaicos.
    maxzoom: 12,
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
        maxzoom: 18,
        attribution: 'Imágenes © Esri, Maxar, Earthstar Geographics',
      },
      osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenStreetMap · OpenFreeMap' },
      dem,
      'dem-sombras': { ...dem },
      // tolerance alta = linea suavizada: los rios serpentean tanto que el nombre no cabria en las curvas
      'rios-nombres': { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, tolerance: 10 },
    },
    ...(relieve ? { terrain: { source: 'dem', exaggeration: EXAGERACION } } : {}),
    // De lejos la Tierra se ve como un globo; al acercarse pasa a mapa plano (mas liviano).
    projection: { type: ['interpolate', ['linear'], ['zoom'], 5, 'vertical-perspective', 7, 'mercator'] },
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
      // Red de rios de todo el mundo (OpenStreetMap), como en Google Earth: los rios grandes
      // desde la vista del pais, los canales desde zoom 10 y las quebradas desde zoom 11.
      {
        id: 'rios-red-brillo',
        type: 'line',
        source: 'osm',
        'source-layer': 'waterway',
        filter: ['==', ['get', 'class'], 'river'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#38bdf8', 'line-blur': 3, 'line-opacity': 0.35, 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1.5, 10, 4, 15, 12] },
      },
      {
        id: 'rios-red',
        type: 'line',
        source: 'osm',
        'source-layer': 'waterway',
        filter: ['any', ['==', ['get', 'class'], 'river'], ['all', ['==', ['get', 'class'], 'canal'], ['>=', ['zoom'], 10]], ['all', ['==', ['get', 'class'], 'stream'], ['>=', ['zoom'], 11]]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['match', ['get', 'class'], 'river', '#9ddcfb', '#7cc4e8'],
          'line-opacity': ['match', ['get', 'class'], 'river', 0.95, 0.75],
          'line-width': ['interpolate', ['linear'], ['zoom'], 5, ['match', ['get', 'class'], 'river', 0.8, 0.3], 10, ['match', ['get', 'class'], 'river', 1.6, 0.6], 15, ['match', ['get', 'class'], 'river', 4.5, 1.8]],
        },
      },
      // Rios de todo el mundo (OpenStreetMap) resaltados en el modo derrame, para elegir uno
      {
        id: 'rios-mundo',
        type: 'line',
        source: 'osm',
        'source-layer': 'waterway',
        filter: ['match', ['get', 'class'], ['river', 'canal', 'stream'], true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'none' },
        paint: {
          'line-color': '#7dd3fc',
          'line-opacity': 0.75,
          'line-width': ['interpolate', ['linear'], ['zoom'], 6, ['match', ['get', 'class'], 'river', 1.2, 0.3], 14, ['match', ['get', 'class'], 'river', 4, 1.6]],
        },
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
      // Nombres de los rios: en los mosaicos cada rio viene en pedazos cortos donde no cabe el
      // nombre, por eso se unen en el navegador (unirRios) y se dibujan desde 'rios-nombres'.
      {
        id: 'nombres-rios',
        type: 'symbol',
        source: 'rios-nombres',
        minzoom: 8,
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 250,
          'text-field': ['get', 'nombre'],
          'text-font': ['Noto Sans Italic'], // agua en cursiva, como en los mapas impresos
          'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11.5, 12, 13, 15, 14.5],
          'text-letter-spacing': 0.04,
          'text-max-angle': 60,
        },
        paint: { ...halo, 'text-halo-width': 2, 'text-color': '#d6f1ff' },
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

  // Estacion de calidad del aire del campus. Todo se dibuja dentro del mapa (no con elementos
  // HTML encima), asi no tiembla al girar ni al inclinar la camara. Es UNA medicion en un
  // punto: las ondas son simbolicas y pequenas, no un mapa de contaminacion.
  // Satelites de la NASA (GIBS, sin clave): imagen del dia del satelite NOAA-20 (VIIRS) y su
  // espesor optico de aerosoles (AOD "Deep Blue"): cuanto humo, polvo y contaminacion hay en
  // toda la columna de aire, en pixeles de ~6 km. Una imagen por dia.
  map.addSource('nasa-color', { type: 'raster', tiles: [nasaMosaicos('VIIRS_NOAA20_CorrectedReflectance_TrueColor', 'Level9', 'jpg', fechaNasa)], tileSize: 256, maxzoom: 9, attribution: 'Satélite: NASA GIBS / NOAA-20 VIIRS' });
  map.addSource('nasa-aod', { type: 'raster', tiles: [nasaMosaicos('VIIRS_NOAA20_AOD_Deep_Blue_Land_Ocean', 'Level6', 'png', fechaNasa)], tileSize: 256, maxzoom: 6 });
  map.addLayer({ id: 'nasa-color', type: 'raster', source: 'nasa-color', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0.95, 'raster-fade-duration': 300 } }, 'sombras');
  map.addLayer({ id: 'nasa-aod', type: 'raster', source: 'nasa-aod', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0.72, 'raster-resampling': 'linear', 'raster-fade-duration': 300 } }, 'sombras');

  map.addSource('aire-sensor', { type: 'geojson', data: { type: 'Feature', properties: { ica: '…', color: '#64748b', texto: '#ffffff' }, geometry: { type: 'Point', coordinates: CAMPUS } } });
  map.addSource('aire-viento', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, attribution: 'Viento: Open-Meteo' });
  const oculto = { visibility: 'none' };
  // viento: rayitas blancas que viajan con la direccion y velocidad del viento
  map.addLayer({
    id: 'aire-viento',
    type: 'line',
    source: 'aire-viento',
    layout: { ...oculto, 'line-cap': 'round' },
    paint: { 'line-color': '#f8fafc', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1, 17, 2.2], 'line-opacity': ['get', 'a'] },
  });
  // ondas en el suelo: laten si la estacion esta en linea; grises y quietas si no reporta
  map.addLayer({
    id: 'aire-pulso',
    type: 'circle',
    source: 'aire-sensor',
    layout: oculto,
    paint: { 'circle-pitch-alignment': 'map', 'circle-pitch-scale': 'map', 'circle-radius': 30, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': ['get', 'color'], 'circle-stroke-width': 2.5, 'circle-stroke-opacity': 0.8 },
  });
  map.addLayer({
    id: 'aire-punto',
    type: 'circle',
    source: 'aire-sensor',
    layout: oculto,
    paint: { 'circle-radius': 22, 'circle-color': ['get', 'color'], 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 3 },
  });
  map.addLayer({
    id: 'aire-numero',
    type: 'symbol',
    source: 'aire-sensor',
    layout: { ...oculto, 'text-field': ['to-string', ['get', 'ica']], 'text-font': ['Noto Sans Bold'], 'text-size': 17, 'text-allow-overlap': true, 'text-ignore-placement': true },
    paint: { 'text-color': ['get', 'texto'] },
  });
  map.addLayer({
    id: 'aire-nombre',
    type: 'symbol',
    source: 'aire-sensor',
    layout: { ...oculto, 'text-field': ['get', 'rotulo'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-offset': [0, 2.6], 'text-allow-overlap': true },
    paint: { 'text-color': '#ffffff', 'text-halo-color': 'rgba(10, 22, 16, 0.9)', 'text-halo-width': 2 },
  });

  // Tramo simulado (antes de que llegue la mancha)
  map.addLayer({
    id: 'derrame-tramo',
    type: 'line',
    source: 'derrame',
    layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'none' },
    paint: { 'line-color': '#e0f2fe', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 2, 15, 5], 'line-opacity': 0.9, 'line-dasharray': [1.5, 1] },
  });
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
}

const CAPAS_POR_CLAVE = {
  satelite: ['satelite'],
  calles: ['calles-menores', 'calles-secundarias', 'calles-principales-brillo', 'calles-principales'],
  edificios: ['edificios'],
  nombres: ['nombres-calles', 'nombres-agua', 'nombres-barrios', 'nombres-ciudades'],
  rios: ['rios-red-brillo', 'rios-red', 'nombres-rios'],
  areas: ['areas-relleno', 'areas-borde'],
};
const CAPAS_POR_MODO = {
  derrame: ['rios-mundo', 'derrame-tramo', 'derrame-brillo', 'derrame-linea'],
  aire: ['aire-pulso', 'aire-punto', 'aire-numero', 'aire-nombre'],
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

function dibujarGrafica(svg, rio, modelo, contaminante, t, yMax, lugares) {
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

  svg.innerHTML = `
    <defs>
      <linearGradient id="grafica-relleno" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f97316" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#38bdf8" stop-opacity="0.04"/>
      </linearGradient>
    </defs>
    ${marcasY.map((c) => `<line class="grafica__rejilla" x1="${G.izq}" x2="${G.ancho - G.der}" y1="${y(c)}" y2="${y(c)}"/><text class="grafica__eje" x="${G.izq - 6}" y="${y(c) + 3}" text-anchor="end">${c < 10 ? c.toFixed(1) : Math.round(c)}</text>`).join('')}
    ${marcasX.map((km) => `<text class="grafica__eje" x="${x(km)}" y="${G.alto - 8}" text-anchor="middle">${km.toFixed(0)}</text>`).join('')}
    ${lugares.map((l, i) => `<line class="grafica__estacion" x1="${x(l.km)}" x2="${x(l.km)}" y1="${G.arr}" y2="${G.arr + altoUtil}"/><text class="grafica__estacion-texto" x="${x(l.km) + 3}" y="${G.arr + 8}">${l.corto || i + 1}</text>`).join('')}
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
  let rio = medirLinea(choluteca.slice(INICIO_DERRAME));
  // Lugares rio abajo donde se mide el impacto: las estaciones del Choluteca o, en otro rio,
  // los pueblos y ciudades de sus orillas.
  const estacionesFijas = () => datos.estaciones.filter((km) => km <= rio.total).map((km, i) => ({ nombre: `E${i + 1}`, corto: `E${i + 1}`, km, tipo: 'estacion' }));
  let lugares = estacionesFijas();
  let pendiente;

  if (!soportaWebGL()) {
    cargando.textContent = 'Tu navegador no puede mostrar el mapa 3D: activa la aceleración por hardware (WebGL) o prueba con Chrome, Edge, Firefox o Safari actualizados.';
    return;
  }

  // En ahorro de datos se desmarcan las capas pesadas antes de crear el mapa.
  if (ahorroDatos) {
    ['relieve', 'edificios'].forEach((clave) => {
      const casilla = consola.querySelector(`[data-capa="${clave}"]`);
      if (casilla) casilla.checked = false;
    });
  }

  // Entrada desde el espacio: el mapa empieza con la Tierra entera y vuela a Tegucigalpa.
  // Se omite con ahorro de datos, movimiento reducido o si se llega directo a otro modo.
  const pedido = new URLSearchParams(window.location.search).get('modo');
  const entrada = !ahorroDatos && !reducirMovimiento && (!pedido || pedido === 'sig');

  let map;
  try {
    map = new maplibregl.Map({
      container: contenedor,
      style: crearEstilo({ relieve: !ahorroDatos }),
      // En pantallas de alta densidad se limita la resolucion: casi no se nota y el mapa
      // dibuja mucho menos (importante en celulares).
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      fadeDuration: 150,
      ...(entrada ? VISTA_ESPACIO : VISTAS.sig),
      maxPitch: 80,
      // sin limites: se puede navegar por todo el mundo, como en un globo virtual
      minZoom: 1,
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
  // solo en desarrollo: deja el mapa a mano en la consola del navegador para hacer pruebas
  if (import.meta.env?.DEV) window.mapaCentro = map;
  map.addControl(crearBrujula(), 'top-left');
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
  map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
  map.addControl(crearBarraEstado(), 'bottom-right');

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
  // De lejos (globo) se esconden las etiquetas de Tegucigalpa, que no tienen sentido a esa escala.
  const marcarEspacio = () => consola.classList.toggle('consola--espacio', map.getZoom() < 7);
  map.on('zoom', marcarEspacio);
  marcarEspacio();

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

  // vuelo: animacion de camara en curso (la usa el giro lento; se detiene al tocar el mapa)
  const detenerVuelo = () => {
    if (!vuelo) return;
    window.cancelAnimationFrame(vuelo);
    vuelo = null;
    consola.classList.remove('consola--volando');
  };

  // ---------- recorrido guiado con Kai ----------
  const recorridoKai = iniciarRecorridoKai({
    map,
    consola,
    vistaGeneral: VISTAS.sig,
    alMoverse: () => {
      detenerVuelo();
      girando = false;
    },
    // al llegar a cada parada la camara gira despacio alrededor del lugar
    alLlegar: () => (ultimoToque = 0),
    cambiarModo: (nuevo) => cambiarModo(nuevo),
  });

  // ---------- buscador de lugares ----------
  iniciarBuscador((lugar) => {
    recorridoKai.terminar();
    detenerVuelo();
    girando = false;
    const duracion = reducirMovimiento ? 0 : 4500;
    if (lugar.tipo === 'mundo') {
      // encuadra el lugar entero (un pais, una ciudad o un edificio) con la camara inclinada
      // en escritorio el panel lateral tapa la derecha del mapa: se deja ese espacio libre
      const panel = window.matchMedia('(min-width: 1001px)').matches ? $('centro-panel').offsetWidth + 24 : 0;
      const camara = map.cameraForBounds(lugar.limites, { padding: { top: 90, bottom: 60, left: 80, right: 40 + panel }, maxZoom: 16.5 });
      const zoom = camara ? camara.zoom : 13;
      map.flyTo({ center: camara ? camara.center : lugar.punto, zoom, pitch: zoom > 8 ? 55 : 20, bearing: 0, duration: duracion, curve: 1.5, essential: true });
    } else {
      const [zoom, pitch, bearing] = lugar.vista;
      map.flyTo({ center: lugar.lugar, zoom, pitch, bearing, duration: duracion, curve: 1.4, essential: true });
    }
    map.once('moveend', () => (ultimoToque = 0));
  });

  // Tocar el mapa detiene el vuelo y el giro.
  ['mousedown', 'wheel', 'touchstart', 'keydown'].forEach((evento) =>
    contenedor.addEventListener(
      evento,
      (e) => {
        tocar();
        detenerVuelo();
        // la rueda sin Ctrl solo desplaza la pagina: no pausa el recorrido
        if (e.type !== 'wheel' || e.ctrlKey || e.metaKey) recorridoKai.pausar();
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

  // Nivel de impacto en un lugar segun su pico comparado con el limite.
  const nivelDe = (pico, norma) => (pico > norma ? 'alto' : pico > norma * 0.5 ? 'medio' : 'ok');

  const pintarEstaciones = () => {
    const c = contaminante();
    const resultados = lugares.map((l) => ({ ...l, ...derrame.modelo.estacion(l.km), km: l.km }));
    $('derrame-estaciones').innerHTML = resultados
      .map((e) => {
        const nivel = nivelDe(e.pico, c.norma);
        const nombre = e.tipo === 'estacion' ? `<strong>${e.nombre}</strong> · km ${e.km}` : `<strong>${escaparHtml(e.nombre)}</strong> · km ${e.km.toFixed(0)}`;
        return `<tr data-nivel="${nivel}">
          <td><span class="estaciones__semaforo" aria-hidden="true"></span>${nombre}</td>
          <td>${formatoHoras(e.hora)}</td>
          <td class="${nivel === 'alto' ? 'estaciones__alto' : 'estaciones__ok'}">${e.pico.toFixed(e.pico < 10 ? 2 : 1)} mg/L</td>
          <td>${e.sobreNorma > 0 ? formatoHoras(e.sobreNorma) : 'No la supera'}</td>
        </tr>`;
      })
      .join('');

    // Resumen del impacto, como lo pide un sistema de alerta temprana
    const comunidades = resultados.filter((e) => e.tipo !== 'estacion');
    const afectadas = comunidades.filter((e) => e.pico > c.norma);
    const impacto = $('derrame-impacto');
    if (!comunidades.length) {
      impacto.hidden = !rioElegido;
      impacto.innerHTML = rioElegido ? '<p class="impacto__texto">No hay pueblos marcados en el mapa a menos de 2 km de este tramo del río.</p>' : '';
      return;
    }
    impacto.hidden = false;
    const primera = afectadas[0];
    const personas = afectadas.reduce((suma, e) => suma + (e.poblacion || 0), 0);
    impacto.dataset.nivel = afectadas.length ? 'alto' : comunidades.some((e) => nivelDe(e.pico, c.norma) === 'medio') ? 'medio' : 'ok';
    impacto.innerHTML = afectadas.length
      ? `<p class="impacto__cifra"><strong>${afectadas.length}</strong> de ${comunidades.length} comunidades río abajo reciben agua sobre el límite</p>
         <p class="impacto__texto">La primera es <strong>${escaparHtml(primera.nombre)}</strong>: el pico llega a las ${formatoHoras(primera.hora)} con ${(primera.pico / c.norma).toFixed(1)} veces el límite y dura ${formatoHoras(primera.sobreNorma)}.${personas ? ` Viven ahí unas ${personas.toLocaleString('es-HN')} personas según OpenStreetMap.` : ''}</p>`
      : `<p class="impacto__cifra">Ninguna de las ${comunidades.length} comunidades río abajo pasa el límite</p>
         <p class="impacto__texto">Con este caudal el río diluye y degrada el contaminante antes de llegar a los pueblos.</p>`;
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

    escala = dibujarGrafica(svg, rio, modelo, c, t, derrame.yMax, lugares);
    consola.querySelectorAll('#derrame-estaciones tr').forEach((fila, i) => {
      const e = modelo.estacion(lugares[i].km);
      fila.classList.toggle('estaciones__fila--pasada', t >= e.hora);
    });
  };

  // Etiquetas del derrame en el mapa: punto del vertido y lugares rio abajo con su semaforo.
  let marcas = [];
  let rioElegido = false;
  const pintarMarcas = () => {
    if (!map.getSource('derrame')) return;
    marcas.forEach((m) => m.remove());
    const c = contaminante();
    marcas = [etiqueta(map, rio.coords[0], 'Punto del derrame', 'derrame')];
    let kmAnterior = -Infinity;
    lugares.forEach((l) => {
      // dos pueblos muy juntos se taparian: en el mapa solo va el primero (la tabla los tiene todos)
      if (l.km - kmAnterior < rio.total * 0.06) return;
      kmAnterior = l.km;
      const e = derrame.modelo.estacion(l.km);
      const texto = l.tipo === 'estacion' ? `${l.nombre} · km ${l.km}` : `${escaparHtml(l.nombre)} · km ${l.km.toFixed(0)}`;
      const marca = etiqueta(map, l.lugar || rio.puntoA(l.km), texto, 'derrame');
      marca.getElement().dataset.nivel = nivelDe(e.pico, c.norma);
      marcas.push(marca);
    });
    marcas.forEach((m) => (m.getElement().hidden = modo !== 'derrame'));
  };

  // Rehace el modelo cuando cambian el contaminante o el caudal.
  const prepararModelo = () => {
    const c = contaminante();
    derrame.modelo = crearModelo(c, Number(caudal.value), { pendiente });
    const h = derrame.modelo.hidraulica;
    $('hid-velocidad').textContent = `${h.velocidad.toFixed(2)} m/s`;
    $('hid-ancho').textContent = `${h.ancho.toFixed(0)} m`;
    $('hid-profundidad').textContent = `${h.profundidad.toFixed(2)} m`;
    $('hid-dispersion').textContent = `${h.dispersion.toFixed(1)} m²/s`;
    derrame.tMax = Math.ceil(derrame.modelo.llegada(rio.total) * 1.15 + 2);
    derrame.yMax = Math.max(c.norma * 2, derrame.modelo.estacion(2).pico);
    lineaTiempo.max = derrame.tMax;
    derrame.t = Math.min(derrame.t, derrame.tMax);
    $('rio-largo').textContent = `${rio.total.toFixed(1)} km`;
    pintarEstaciones();
    pintarMarcas();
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
    $('derrame-caudal-valor').textContent = `${Number(caudal.value).toLocaleString('es-HN')} m³/s`;
    prepararModelo();
  });

  // ---------- cualquier rio del mundo ----------
  // "Elegir otro rio": se toca un cauce en el mapa, se sigue rio abajo con los datos de
  // OpenStreetMap de los mismos mosaicos del mapa y se simula
  // el derrame en ese punto, con los pueblos de las orillas como lugares de impacto.
  const botonElegir = $('rio-elegir');
  const estadoRio = $('rio-estado');
  let eligiendo = false;

  const ponerEligiendo = (valor) => {
    eligiendo = valor;
    consola.classList.toggle('consola--eligiendo', valor);
    botonElegir.setAttribute('aria-pressed', valor);
    botonElegir.querySelector('span').textContent = valor ? 'Cancelar' : 'Elegir otro río en el mapa';
    if (valor) estadoRio.textContent = 'Toca un río del mapa (las líneas celestes). Si está lejos, búscalo con el buscador de Capas SIG o aleja el mapa.';
    // en celular el panel esta debajo del mapa: sube al mapa para poder tocar el rio
    if (valor && window.matchMedia('(max-width: 1000px)').matches) $('centro-mapa').scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
  };

  const usarRio = (trazado, comunidades) => {
    pausar();
    rioElegido = true;
    rio = medirLinea(trazado.coords);
    map.getSource('derrame').setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: rio.coords } });
    lugares = comunidades.length
      ? comunidades.map((c, i) => ({ ...c, corto: String(i + 1) }))
      : [0.25, 0.5, 0.75].map((f, i) => ({ nombre: `Punto ${i + 1}`, corto: `P${i + 1}`, km: Math.round(rio.total * f * 10) / 10, tipo: 'estacion' }));
    pendiente = trazado.clase === 'stream' ? 0.01 : undefined;
    const q = caudalSugerido(trazado);
    caudal.min = q.minimo;
    caudal.max = q.maximo;
    caudal.step = q.maximo > 50 ? 1 : 0.1;
    caudal.value = q.valor;
    $('derrame-caudal-valor').textContent = `${Number(caudal.value).toLocaleString('es-HN')} m³/s`;
    $('derrame-titulo').textContent = `Derrame en ${/^(río|quebrada|rio|arroyo|canal)\b/i.test(trazado.nombre) ? 'el ' : 'el río '}${trazado.nombre}`;
    $('derrame-puntos-titulo').textContent = comunidades.length ? 'Comunidades río abajo' : 'Puntos de control río abajo';
    derrame.t = 0;
    prepararModelo();
    estadoRio.textContent = `${trazado.nombre}: ${rio.total.toFixed(1)} km río abajo desde donde tocaste${comunidades.length ? `, con ${comunidades.length} comunidades en sus orillas` : ''}. Dale ▶ para ver el derrame.`;
    // encuadra el tramo, dejando libre el panel en escritorio
    const lons = rio.coords.map((c) => c[0]);
    const lats = rio.coords.map((c) => c[1]);
    const panelAncho = window.matchMedia('(min-width: 1001px)').matches ? $('centro-panel').offsetWidth + 24 : 0;
    map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
      padding: { top: 100, bottom: 60, left: 80, right: 40 + panelAncho },
      pitch: 50,
      duration: reducirMovimiento ? 0 : 2500,
      maxZoom: 14,
    });
  };

  // Lee del mapa los cauces y pueblos de los mosaicos que ya estan cargados.
  const rasgosCargados = () => piezasDeRasgos(map.querySourceFeatures('osm', { sourceLayer: 'waterway' }).filter((r) => ['river', 'canal', 'stream'].includes(r.properties.class)));
  const pueblosCargados = (pueblos) =>
    map.querySourceFeatures('osm', { sourceLayer: 'place' }).forEach((r) => {
      const { class: tipo, name } = r.properties;
      if (['city', 'town', 'village'].includes(tipo) && name && r.geometry.type === 'Point' && !pueblos.has(name)) {
        pueblos.set(name, { nombre: r.properties['name:es'] || name, tipo, lugar: r.geometry.coordinates });
      }
    });
  const esperarMapa = () => new Promise((listo) => (map.loaded() && !map.isMoving() ? setTimeout(listo, 150) : map.once('idle', () => listo())));
  // altura del terreno (con la exageracion del mapa da igual: solo se compara cual es mas bajo)
  const elevacion = (punto) => map.queryTerrainElevation?.(punto) ?? null;
  const MAX_KM = 120;

  const elegirEn = async (evento) => {
    // ¿toco cerca de un rio? (8 px alrededor del dedo o el cursor)
    const { x, y } = evento.point;
    const cerca = map.queryRenderedFeatures([[x - 8, y - 8], [x + 8, y + 8]], { layers: ['rios-mundo'] });
    if (!cerca.length) {
      estadoRio.textContent = 'Ahí no hay un río marcado. Toca justo sobre una línea celeste (acércate si hace falta).';
      return;
    }
    ponerEligiendo(false);
    const nombre = cerca[0].properties.name || 'el río';
    const punto = [evento.lngLat.lng, evento.lngLat.lat];
    consola.classList.add('consola--descargando');
    const turno = (elegirEn.turno = (elegirEn.turno || 0) + 1);
    const pueblos = new Map();
    try {
      estadoRio.textContent = `Siguiendo ${nombre} río abajo…`;
      pueblosCargados(pueblos);
      const estado = empezarCauce(rasgosCargados(), punto, { elevacion });
      if (!estado) {
        estadoRio.textContent = 'No pudimos seguir ese cauce. Acércate un poco y tócalo de nuevo.';
        return;
      }
      // Recorre el rio con la camara: donde se acaba lo cargado, mueve el mapa y sigue.
      seguirCauce(estado, rasgosCargados(), { maxKm: MAX_KM, elevacion });
      for (let salto = 0; salto < 10 && estado.total < MAX_KM; salto++) {
        map.jumpTo({ center: estado.coords.at(-1), zoom: Math.min(map.getZoom(), 11.5), pitch: 0 });
        await esperarMapa();
        if (turno !== elegirEn.turno) return;
        pueblosCargados(pueblos);
        estadoRio.textContent = `Siguiendo ${estado.nombre || nombre} río abajo… ${estado.total.toFixed(0)} km`;
        if (seguirCauce(estado, rasgosCargados(), { maxKm: MAX_KM, elevacion }) < 0.05) break;
      }
      if (estado.total < 1) {
        estadoRio.textContent = 'Ese tramo es muy corto para simular. Prueba más arriba en el río.';
        return;
      }
      const trazado = { ...estado, nombre: cerca[0].properties.name || estado.nombre || (estado.clase === 'stream' ? 'Quebrada sin nombre' : 'Río sin nombre') };
      usarRio(trazado, comunidadesRioAbajo([...pueblos.values()], trazado.coords));
    } finally {
      if (turno === elegirEn.turno) consola.classList.remove('consola--descargando');
    }
  };

  botonElegir.addEventListener('click', () => ponerEligiendo(!eligiendo));
  map.on('click', (evento) => {
    if (eligiendo && modo === 'derrame') elegirEn(evento);
  });
  map.on('mousemove', 'rios-mundo', () => {
    if (eligiendo) map.getCanvas().style.cursor = 'pointer';
  });
  map.on('mouseleave', 'rios-mundo', () => (map.getCanvas().style.cursor = ''));
  consola.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && eligiendo) ponerEligiendo(false);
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
  // aire.js manda la lectura del sensor; aqui se pinta el punto y sus ondas
  let aireVigente = false;
  const pintarPuntosAire = (lista) => {
    const p = lista[0];
    const fuente = map.getSource('aire-sensor');
    if (!p || !fuente) return;
    aireVigente = p.vigente;
    const colorOndas = p.vigente ? p.color : '#94a3b8';
    fuente.setData({
      type: 'Feature',
      properties: { ica: p.ica ?? '…', color: p.color, texto: p.texto, rotulo: p.vigente ? 'Estación UNICAH · en vivo' : 'Estación UNICAH · última lectura' },
      geometry: { type: 'Point', coordinates: p.lugar },
    });
    map.setPaintProperty('aire-pulso', 'circle-stroke-color', colorOndas);
  };
  document.addEventListener('aire:puntos', (e) => pintarPuntosAire(e.detail));

  // Viento del modelo Open-Meteo en el campus (no es del sensor: se marca como modelo)
  const viento = { velocidad: null, direccion: null };
  const leerViento = async () => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${CAMPUS[1]}&longitude=${CAMPUS[0]}&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=ms&timezone=America%2FTegucigalpa`;
      const { current } = await (await fetch(url)).json();
      viento.velocidad = current.wind_speed_10m;
      viento.direccion = current.wind_direction_10m;
      const rumbos = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];
      const desde = rumbos[Math.round(viento.direccion / 45) % 8];
      const caja = $('aire-viento');
      if (caja) {
        caja.innerHTML = `<span class="viento__flecha" style="transform:rotate(${viento.direccion + 180}deg)" aria-hidden="true">↑</span> ${(viento.velocidad * 3.6).toFixed(0)} km/h <small>del ${desde}</small>`;
      }
    } catch {
      // sin viento la vista sigue con la estacion; solo no hay particulas
    }
  };

  // Particulas de viento: unas 240 rayitas en ~1.3 km alrededor del campus
  const ALCANCE = 650; // metros desde el centro
  const metrosA = ([x, y]) => [CAMPUS[0] + x / (111320 * Math.cos(aRad(CAMPUS[1]))), CAMPUS[1] + y / 110540];
  const particulas = Array.from({ length: 240 }, () => ({ x: 0, y: 0, edad: 0, vida: 0, giro: 0 }));
  const nacer = (p, alAzar = true) => {
    p.x = (Math.random() * 2 - 1) * ALCANCE;
    p.y = (Math.random() * 2 - 1) * ALCANCE;
    p.vida = 4 + Math.random() * 5;
    p.edad = alAzar ? Math.random() * p.vida : 0;
    p.giro = (Math.random() - 0.5) * 0.5; // un poco de turbulencia por particula
  };
  particulas.forEach((p) => nacer(p));
  let animacionAire = null;
  let antesAire = 0;
  let cuadroAire = 0;
  let fasePulso = 0;
  const pasoAire = (ahora) => {
    const dt = Math.min(0.05, (ahora - antesAire) / 1000 || 0);
    antesAire = ahora;
    // ondas: crecen y se desvanecen cada 2.4 s (quietas si la estacion no reporta)
    if (aireVigente) {
      fasePulso = (fasePulso + dt / 2.4) % 1;
      map.setPaintProperty('aire-pulso', 'circle-radius', ['interpolate', ['exponential', 2], ['zoom'], 13, 4 + fasePulso * 18, 18, 30 + fasePulso * 260]);
      map.setPaintProperty('aire-pulso', 'circle-stroke-opacity', 0.9 * (1 - fasePulso));
    } else {
      map.setPaintProperty('aire-pulso', 'circle-radius', ['interpolate', ['exponential', 2], ['zoom'], 13, 10, 18, 160]);
      map.setPaintProperty('aire-pulso', 'circle-stroke-opacity', 0.6);
    }
    if (viento.velocidad != null && vistaAire === 'estacion' && ++cuadroAire % 2 === 0) {
      const rumbo = aRad(viento.direccion + 180); // el viento "del norte" va hacia el sur
      const rapidez = 10 + viento.velocidad * 14; // m/s en pantalla (acelerado para verlo)
      const rayas = [];
      particulas.forEach((p) => {
        p.edad += dt * 2;
        const vx = Math.sin(rumbo + p.giro) * rapidez;
        const vy = Math.cos(rumbo + p.giro) * rapidez;
        p.x += vx * dt * 2;
        p.y += vy * dt * 2;
        if (p.edad > p.vida || Math.abs(p.x) > ALCANCE || Math.abs(p.y) > ALCANCE) return nacer(p, false);
        const cola = 1.4; // segundos de estela
        const a = Math.min(1, p.edad / 0.8, (p.vida - p.edad) / 0.8) * 0.75;
        rayas.push({ type: 'Feature', properties: { a }, geometry: { type: 'LineString', coordinates: [metrosA([p.x - vx * cola, p.y - vy * cola]), metrosA([p.x, p.y])] } });
      });
      map.getSource('aire-viento')?.setData({ type: 'FeatureCollection', features: rayas });
    }
    animacionAire = window.requestAnimationFrame(pasoAire);
  };
  const animarAire = (encender) => {
    if (encender && !animacionAire && !reducirMovimiento) {
      antesAire = performance.now();
      animacionAire = window.requestAnimationFrame(pasoAire);
    } else if (!encender && animacionAire) {
      window.cancelAnimationFrame(animacionAire);
      animacionAire = null;
    }
  };
  document.addEventListener('visibilitychange', () => animarAire(modo === 'aire' && !document.hidden));

  // Dos vistas del modo aire: la estacion del campus (3D, con viento) o los satelites de la NASA
  let vistaAire = 'estacion';
  // en celular el mapa es angosto: un poco mas lejos para que quepa Honduras
  const VISTA_NASA = { center: [-86.6, 14.75], zoom: window.matchMedia('(max-width: 700px)').matches ? 5.4 : 6.3, pitch: 30, bearing: 0 };
  const fechaLarga = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-HN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const pintarFechaNasa = () => {
    if ($('nasa-fecha')) $('nasa-fecha').textContent = fechaLarga(fechaNasa);
    if ($('nasa-antes')) $('nasa-antes').disabled = diasAtras >= 10;
    if ($('nasa-despues')) $('nasa-despues').disabled = diasAtras <= 1;
  };
  const cambiarDiaNasa = (paso) => {
    diasAtras = Math.min(10, Math.max(1, diasAtras + paso));
    fechaNasa = diaUtc(diasAtras);
    map.getSource('nasa-color').setTiles([nasaMosaicos('VIIRS_NOAA20_CorrectedReflectance_TrueColor', 'Level9', 'jpg', fechaNasa)]);
    map.getSource('nasa-aod').setTiles([nasaMosaicos('VIIRS_NOAA20_AOD_Deep_Blue_Land_Ocean', 'Level6', 'png', fechaNasa)]);
    pintarFechaNasa();
  };
  $('nasa-antes')?.addEventListener('click', () => cambiarDiaNasa(1));
  $('nasa-despues')?.addEventListener('click', () => cambiarDiaNasa(-1));
  pintarFechaNasa();

  // muestra las capas de la vista elegida (solo dentro del modo aire)
  const capasVistaAire = () => {
    const nasa = modo === 'aire' && vistaAire === 'nasa';
    ['nasa-color', 'nasa-aod'].forEach((c) => map.setLayoutProperty(c, 'visibility', nasa ? 'visible' : 'none'));
    map.setLayoutProperty('aire-viento', 'visibility', modo === 'aire' && !nasa ? 'visible' : 'none');
    consola.dataset.vistaAire = vistaAire;
  };
  const elegirVistaAire = (nueva) => {
    vistaAire = nueva;
    document.querySelectorAll('[data-vista-aire]').forEach((b) => b.setAttribute('aria-checked', b.dataset.vistaAire === nueva));
    capasVistaAire();
    animarAire(modo === 'aire');
    tocar(); // para el giro lento, que si no corta el vuelo
    const ladoPanel = window.matchMedia('(min-width: 1001px)').matches ? $('centro-panel').offsetWidth + 24 : 0;
    map.flyTo({ ...(nueva === 'nasa' ? VISTA_NASA : VISTAS.aire), padding: { top: 0, bottom: 0, left: 0, right: ladoPanel }, duration: reducirMovimiento ? 0 : 3200, essential: true });
  };
  document.querySelectorAll('[data-vista-aire]').forEach((b) => b.addEventListener('click', () => b.getAttribute('aria-checked') !== 'true' && elegirVistaAire(b.dataset.vistaAire)));

  // ---------- modos ----------
  const botonesModo = consola.querySelectorAll('.consola__modo');
  const paneles = consola.querySelectorAll('.panel');
  const cambiarModo = (nuevo) => {
    if (nuevo === modo) return;
    if (derrame.corriendo) pausar();
    detenerVuelo();
    recorridoKai.terminar();
    if (eligiendo) ponerEligiendo(false);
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
    if (modo === 'aire' && viento.velocidad == null) leerViento();
    capasVistaAire();
    animarAire(modo === 'aire');
    tocar();
    // en escritorio el panel tapa la derecha del mapa: en el modo aire se centra en lo que queda libre
    const ladoPanel = modo === 'aire' && window.matchMedia('(min-width: 1001px)').matches ? $('centro-panel').offsetWidth + 24 : 0;
    const vista = modo === 'aire' && vistaAire === 'nasa' ? VISTA_NASA : VISTAS[modo];
    map.flyTo({ ...vista, padding: { top: 0, bottom: 0, left: 0, right: ladoPanel }, duration: reducirMovimiento ? 0 : 3200, essential: true });
  };
  botonesModo.forEach((b) => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));

  // Desde Inicio se llega con ?modo=derrame o ?modo=aire: abre esa herramienta al cargar.
  const modoPedido = new URLSearchParams(window.location.search).get('modo');
  // (se aplica al final de la carga del mapa, mas abajo)

  // ---------- pantalla completa ----------
  const botonCompleta = $('centro-completa');
  // Safari usa los nombres con prefijo "webkit"; el iPhone no permite pantalla completa de un
  // elemento, ahi el boton se oculta.
  const elementoCompleto = () => document.fullscreenElement || document.webkitFullscreenElement;
  botonCompleta.hidden = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  botonCompleta.addEventListener('click', () => {
    if (elementoCompleto()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const pedir = consola.requestFullscreen || consola.webkitRequestFullscreen;
      Promise.resolve(pedir.call(consola)).catch(() => {});
    }
  });
  const alCambiarCompleta = () => {
    const completa = elementoCompleto() === consola;
    botonCompleta.setAttribute('aria-label', completa ? 'Salir de pantalla completa' : 'Ver en pantalla completa');
    botonCompleta.title = completa ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa';
    // En pantalla completa la rueda del mouse acerca el mapa sin pedir Ctrl.
    if (completa) map.cooperativeGestures.disable();
    else map.cooperativeGestures.enable();
  };
  document.addEventListener('fullscreenchange', alCambiarCompleta);
  document.addEventListener('webkitfullscreenchange', alCambiarCompleta);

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
  // Rios a la vista y el rio mas cercano al centro del mapa (se actualiza al moverse)
  const contarRios = () => {
    if (!map.getLayer('rios-red') || map.getLayoutProperty('rios-red', 'visibility') === 'none') {
      $('sig-rios').textContent = '—';
      $('sig-km').textContent = '—';
      return;
    }
    const nombres = new Set(map.queryRenderedFeatures({ layers: ['rios-red'] }).map((r) => r.properties.name).filter(Boolean));
    $('sig-rios').textContent = nombres.size.toLocaleString('es-HN');
    const { x, y } = map.project(map.getCenter());
    let cerca = null;
    for (const lado of [40, 120, 260]) {
      cerca = map.queryRenderedFeatures([[x - lado, y - lado], [x + lado, y + lado]], { layers: ['rios-red'] }).find((r) => r.properties.name);
      if (cerca) break;
    }
    $('sig-km').textContent = cerca ? cerca.properties.name : '—';
  };
  map.on('idle', contarRios);

  // nombres de rios: se rehacen al terminar de mover el mapa
  let ultimaVista = '';
  const nombrarRios = () => {
    const fuente = map.getSource('rios-nombres');
    if (!fuente || map.getZoom() < 8 || map.getLayoutProperty('nombres-rios', 'visibility') === 'none') return;
    const vista = `${map.getCenter().lng.toFixed(3)},${map.getCenter().lat.toFixed(3)},${map.getZoom().toFixed(1)}`;
    if (vista === ultimaVista) return;
    ultimaVista = vista;
    const rasgos = map.querySourceFeatures('osm', { sourceLayer: 'waterway', filter: ['==', ['get', 'class'], 'river'] });
    fuente.setData(unirRios(rasgos));
  };
  map.on('idle', nombrarRios);
  $('sig-areas').textContent = geo.areas.features.length;

  // ---------- carga ----------
  map.on('load', () => {
    agregarCapas(map, rio);

    geo.areas.features.forEach((area) => {
      const anillo = area.geometry.type === 'Polygon' ? area.geometry.coordinates[0] : area.geometry.coordinates[0][0];
      const centroide = anillo.reduce((s, [lon, lat]) => [s[0] + lon / anillo.length, s[1] + lat / anillo.length], [0, 0]);
      etiqueta(map, centroide, area.properties.nombre, 'area');
    });
    const frente = document.createElement('div');
    frente.className = 'centro-frente';
    derrame.marcadorFrente = new maplibregl.Marker({ element: frente }).setLngLat(rio.coords[0]).addTo(map);
    frente.hidden = true;
    document.querySelectorAll('.centro-etiqueta--derrame').forEach((el) => (el.hidden = true));

    prepararModelo();
    if (ahorroDatos) {
      consola.querySelectorAll('[data-capa]').forEach((casilla) => {
        if (!casilla.checked) casilla.dispatchEvent(new Event('change'));
      });
    }
    document.dispatchEvent(new CustomEvent('aire:pedir')); // la lectura del sensor, si ya llego

    map.once('idle', () => {
      consola.classList.add('consola--lista');
      cargando.hidden = true;
      contenedor.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
    });
    if (modoPedido && modoPedido !== modo && VISTAS[modoPedido]) cambiarModo(modoPedido);
    if (entrada) entrarDesdeElEspacio();
    window.requestAnimationFrame(girar);
  });
  // Vuela del espacio a la cuenca de Tegucigalpa.
  function entrarDesdeElEspacio() {
    const volar = () => {
      ultimoToque = performance.now() + 9000; // que no gire durante la entrada
      map.flyTo({ ...VISTAS.sig, duration: 7500, curve: 1.6, essential: true });
    };
    // espera a que el mapa este en pantalla para que se vea el vuelo
    if (enPantalla) window.setTimeout(volar, 900);
    else {
      const observador = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        observador.disconnect();
        window.setTimeout(volar, 600);
      });
      observador.observe(contenedor);
    }
  }

  map.on('error', (evento) => {
    // queda en la consola del navegador para poder diagnosticar
    if (evento?.error) console.warn('Mapa:', evento.error.message || evento.error);
    // Un mosaico que falla no detiene el mapa; solo quitamos el aviso de carga.
    window.setTimeout(() => {
      consola.classList.add('consola--lista');
      cargando.hidden = true;
    }, 4000);
  });
}

// ---------- recorrido guiado con Kai ----------
// Kai vuela de parada en parada (datos en src/data/simulaciones.js) y cuenta un dato en cada una.
// ---------- precarga de mosaicos ----------
// Mientras Kai habla, el navegador ya descarga la imagen de satelite, el relieve y las calles
// del proximo lugar; asi al volar el mapa los saca de la memoria del navegador (cache) y no
// se queda borroso ni se traba. Solo pide unos mosaicos alrededor del centro.
const precargados = new Set();
function mosaicosAlrededor([lon, lat], z, radio) {
  const n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const r = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n);
  const lista = [];
  for (let dx = -radio; dx <= radio; dx++) {
    for (let dy = -radio; dy <= radio; dy++) {
      const yy = y + dy;
      if (yy >= 0 && yy < n) lista.push([z, (((x + dx) % n) + n) % n, yy]);
    }
  }
  return lista;
}

function precargarLugar(map, centro, zoom) {
  if (navigator.connection?.saveData) return; // modo ahorro de datos: no se adelanta nada
  const plantilla = (fuente) => map.getSource(fuente)?.tiles?.[0];
  const pedidos = [];
  // [fuente, zoom del mosaico, radio]: los de 256 px van un nivel arriba del zoom del mapa
  const zr = Math.round(zoom);
  [
    ['satelite', Math.min(18, zr + 1), 2],
    ['satelite', Math.min(17, zr), 1],
    ['satelite', Math.min(16, zr - 1), 1],
    ['dem', Math.min(12, zr + 1), 2],
    ['dem', Math.min(11, zr), 1],
    ['osm', Math.min(14, Math.floor(zoom)), 1],
    ['osm', Math.min(13, Math.floor(zoom) - 1), 1],
  ].forEach(([fuente, z, radio]) => {
    const url = plantilla(fuente);
    if (!url || z < 0) return;
    mosaicosAlrededor(centro, z, radio).forEach(([tz, tx, ty]) => pedidos.push(url.replace('{z}', tz).replace('{x}', tx).replace('{y}', ty)));
  });
  pedidos.forEach((url) => {
    if (precargados.has(url)) return;
    precargados.add(url);
    fetch(url).catch(() => precargados.delete(url));
  });
}

// Avanza solo despues de un tiempo de lectura; tocar el mapa lo pausa; Esc o la X lo terminan.
function iniciarRecorridoKai({ map, consola, vistaGeneral, alMoverse, alLlegar, cambiarModo }) {
  const $ = (id) => document.getElementById(id);
  const caja = $('kai-tour');
  const nada = { pausar() {}, terminar() {} };
  if (!caja || !kai.paradas.length) return nada;

  const paso = $('kai-paso');
  const titulo = $('kai-titulo');
  const texto = $('kai-texto');
  const fuente = $('kai-fuente');
  const barra = $('kai-barra');
  const botonPausa = $('kai-pausa');
  const anterior = $('kai-anterior');
  const acciones = $('kai-acciones');
  const final = $('kai-final');
  const empezar = $('kai-empezar');
  const total = kai.paradas.length;

  let actual = -1;
  let activo = false;
  let pausado = false;
  let llego = false;
  let temporizador = null;
  let restante = 0;
  let inicioCuenta = 0;
  let vueloId = 0;

  // Tiempo para leer: unos 0.35 s por palabra, entre 8 y 16 segundos.
  const tiempoLectura = (parada) => Math.min(16000, Math.max(8000, parada.texto.split(/\s+/).length * 350));

  const pintarBarra = (ms, desde) => {
    barra.style.transition = 'none';
    barra.style.width = `${desde * 100}%`;
    void barra.offsetWidth; // reinicia la transicion
    barra.style.transition = `width ${ms}ms linear`;
    barra.style.width = '100%';
  };

  const contar = (ms) => {
    window.clearTimeout(temporizador);
    restante = ms;
    inicioCuenta = performance.now();
    const parada = kai.paradas[actual];
    if (parada.final) return;
    pintarBarra(ms, 1 - ms / tiempoLectura(parada));
    temporizador = window.setTimeout(() => ir(actual + 1), ms);
  };

  const congelarBarra = () => {
    const ancho = getComputedStyle(barra).width;
    barra.style.transition = 'none';
    barra.style.width = ancho;
  };

  const ponerPausa = (valor) => {
    pausado = valor;
    botonPausa.textContent = pausado ? 'Seguir' : 'Pausa';
    botonPausa.setAttribute('aria-pressed', pausado);
    caja.classList.toggle('kai-tour--pausado', pausado);
  };

  const ir = (indice) => {
    if (indice < 0 || indice >= total) return;
    window.clearTimeout(temporizador);
    actual = indice;
    llego = false;
    const parada = kai.paradas[indice];

    paso.textContent = `Parada ${indice + 1} de ${total}`;
    titulo.textContent = parada.titulo;
    texto.textContent = parada.texto;
    fuente.hidden = !parada.fuente;
    if (parada.fuente) {
      fuente.href = parada.fuente.enlace;
      fuente.textContent = `Fuente: ${parada.fuente.nombre} ↗`;
    }
    anterior.disabled = indice === 0;
    acciones.hidden = Boolean(parada.final);
    final.hidden = !parada.final;
    barra.style.transition = 'none';
    barra.style.width = '0';
    caja.classList.remove('kai-tour--hablando');
    void caja.offsetWidth;
    caja.classList.add('kai-tour--hablando');

    alMoverse();
    const id = ++vueloId;
    const vista = parada.lugar
      ? { center: parada.lugar, zoom: parada.vista[0], pitch: parada.vista[1], bearing: parada.vista[2] }
      : vistaGeneral;
    // en escritorio el panel tapa la derecha del mapa: el lugar se centra en lo que queda libre
    const panel = window.matchMedia('(min-width: 1001px)').matches ? consola.querySelector('#centro-panel')?.offsetWidth + 24 || 0 : 0;
    map.flyTo({ ...vista, padding: { top: 0, bottom: 0, left: 0, right: panel }, duration: reducirMovimiento ? 0 : 6000, curve: 1.4, essential: true });
    map.once('moveend', () => {
      if (id !== vueloId || !activo) return;
      // espera a que el lugar termine de cargar (maximo 5 s) antes de empezar a contar
      paso.textContent = `Parada ${indice + 1} de ${total} · cargando el lugar…`;
      let listo = false;
      const empezarLectura = () => {
        if (listo || id !== vueloId || !activo) return;
        listo = true;
        paso.textContent = `Parada ${indice + 1} de ${total}`;
        llego = true;
        alLlegar();
        if (!pausado) contar(tiempoLectura(parada));
        // mientras se lee, se adelanta la descarga del proximo lugar
        const siguiente = kai.paradas[indice + 1];
        if (siguiente?.lugar) precargarLugar(map, siguiente.lugar, siguiente.vista[0]);
      };
      if (map.areTilesLoaded?.()) empezarLectura();
      else {
        map.once('idle', empezarLectura);
        window.setTimeout(empezarLectura, 5000);
      }
    });
  };

  // En tableta y celular el globo va fijo abajo de la pantalla; dentro de la consola no se
  // puede (su efecto de vidrio vuelve "fixed" relativo a ella), asi que se cuelga del body.
  // En pantalla completa o escritorio se queda dentro de la consola, sobre el mapa.
  const ubicar = () => {
    const angosto = window.matchMedia('(max-width: 1000px)').matches;
    const completa = document.fullscreenElement || document.webkitFullscreenElement;
    const destino = angosto && !completa ? document.body : consola;
    if (caja.parentElement !== destino) destino.appendChild(caja);
  };
  window.matchMedia('(max-width: 1000px)').addEventListener?.('change', ubicar);
  document.addEventListener('fullscreenchange', ubicar);
  document.addEventListener('webkitfullscreenchange', ubicar);

  // al acercarse al boton ya se adelanta la descarga de las dos primeras paradas
  const precargarInicio = () => kai.paradas.slice(0, 2).forEach((p) => p.lugar && precargarLugar(map, p.lugar, p.vista[0]));
  ['pointerenter', 'focus', 'touchstart'].forEach((evento) => empezar?.addEventListener(evento, precargarInicio, { once: true, passive: true }));

  const abrir = () => {
    activo = true;
    precargarInicio();
    ubicar();
    caja.hidden = false;
    consola.classList.add('consola--kai');
    ponerPausa(false);
    // en celular el mapa queda arriba de la pantalla para ver el vuelo
    if (window.matchMedia('(max-width: 1000px)').matches) {
      $('centro-mapa').scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
    }
    ir(0);
    $('kai-siguiente').focus({ preventScroll: true });
  };

  const terminar = () => {
    if (!activo) return;
    activo = false;
    vueloId++;
    window.clearTimeout(temporizador);
    caja.hidden = true;
    consola.classList.remove('consola--kai');
  };

  const pausar = () => {
    if (!activo || pausado) return;
    ponerPausa(true);
    if (temporizador && llego) {
      window.clearTimeout(temporizador);
      restante = Math.max(0, restante - (performance.now() - inicioCuenta));
      congelarBarra();
    }
  };

  const seguir = () => {
    if (!activo) return;
    ponerPausa(false);
    // si se pauso a mitad del vuelo, cuenta el tiempo completo desde ahora
    contar(llego && restante > 0 ? restante : tiempoLectura(kai.paradas[actual]));
  };

  empezar?.addEventListener('click', abrir);
  $('kai-cerrar').addEventListener('click', () => {
    terminar();
    empezar?.focus({ preventScroll: true });
  });
  $('kai-siguiente').addEventListener('click', () => ir(actual + 1));
  anterior.addEventListener('click', () => ir(actual - 1));
  botonPausa.addEventListener('click', () => (pausado ? seguir() : pausar()));
  final.querySelectorAll('[data-kai-modo]').forEach((b) =>
    b.addEventListener('click', () => {
      terminar();
      cambiarModo(b.dataset.kaiModo);
    })
  );
  caja.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      terminar();
      empezar?.focus({ preventScroll: true });
    }
  });

  return { pausar, terminar };
}

// ---------- brujula ----------
// Anillo con la N que gira con el mapa: un clic orienta al norte. Debajo, un boton cambia
// entre vista 3D (inclinada) y vista desde arriba (2D).
function crearBrujula() {
  let map;
  let caja;
  return {
    onAdd(mapa) {
      map = mapa;
      caja = document.createElement('div');
      caja.className = 'maplibregl-ctrl brujula';
      caja.innerHTML = `
        <button class="brujula__anillo" type="button" aria-label="Orientar al norte" title="Orientar al norte">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="29" class="brujula__borde"/>
            <g class="brujula__rosa">
              <path d="M32 7 38 32H26Z" class="brujula__norte"/>
              <path d="M32 57 26 32h12Z" class="brujula__sur"/>
              <text x="32" y="22" text-anchor="middle">N</text>
              <g class="brujula__marcas">${[0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<line x1="32" y1="4.5" x2="32" y2="${g % 90 ? 7.5 : 9}" transform="rotate(${g} 32 32)"/>`).join('')}</g>
            </g>
          </svg>
        </button>
        <button class="brujula__vista" type="button" aria-pressed="true" title="Cambiar entre vista 3D y vista desde arriba">3D</button>`;
      const rosa = caja.querySelector('.brujula__rosa');
      const vista = caja.querySelector('.brujula__vista');
      const pintar = () => {
        rosa.setAttribute('transform', `rotate(${-map.getBearing()} 32 32)`);
        const enTres = map.getPitch() > 5;
        vista.textContent = enTres ? '3D' : '2D';
        vista.setAttribute('aria-pressed', enTres);
      };
      map.on('rotate', pintar);
      map.on('pitch', pintar);
      pintar();
      caja.querySelector('.brujula__anillo').addEventListener('click', () => map.easeTo({ bearing: 0, duration: 800 }));
      vista.addEventListener('click', () => map.easeTo({ pitch: map.getPitch() > 5 ? 0 : 62, duration: 900 }));
      return caja;
    },
    onRemove() {
      caja.remove();
    },
  };
}

// ---------- barra de estado ----------
// Abajo del mapa, como en los visores de mapas profesionales: coordenadas del cursor en
// grados, minutos y segundos, elevacion del terreno y altura de la camara ("alt. ojo").
function crearBarraEstado() {
  let caja;
  const dms = (valor, positivo, negativo) => {
    const abs = Math.abs(valor);
    const g = Math.floor(abs);
    const m = Math.floor((abs - g) * 60);
    const seg = ((abs - g) * 60 - m) * 60;
    return `${g}°${String(m).padStart(2, '0')}'${seg.toFixed(1).padStart(4, '0')}" ${valor >= 0 ? positivo : negativo}`;
  };
  const distancia = (metros) => (metros >= 1000 ? `${(metros / 1000).toLocaleString('es-HN', { maximumFractionDigits: metros >= 100000 ? 0 : 2 })} km` : `${Math.round(metros)} m`);
  return {
    onAdd(map) {
      caja = document.createElement('div');
      caja.className = 'maplibregl-ctrl estado';
      caja.innerHTML = '<span class="estado__coordenadas"></span><span class="estado__elevacion"></span><span class="estado__ojo"></span>';
      const [coordenadas, elevacion, ojo] = caja.children;
      let punto = null;
      let pendiente = false;
      const pintar = () => {
        pendiente = false;
        const centro = map.getCenter();
        const lugar = punto || centro;
        coordenadas.textContent = `${dms(lugar.lat, 'N', 'S')}  ${dms(lugar.lng, 'E', 'O')}`;
        const alt = map.getTerrain() ? map.queryTerrainElevation(lugar) : null;
        elevacion.textContent = alt === null || alt === undefined ? '' : `elev. ${distancia(alt / EXAGERACION)}`;
        // altura de la camara sobre el suelo: distancia al centro (en pixeles) por metros/pixel
        const metrosPorPixel = (40075016.686 * Math.cos((centro.lat * Math.PI) / 180)) / (512 * 2 ** map.getZoom());
        const distanciaPx = map.getCanvas().clientHeight / 2 / Math.tan((36.87 * Math.PI) / 360);
        ojo.textContent = `alt. ojo ${distancia(distanciaPx * metrosPorPixel * Math.cos((map.getPitch() * Math.PI) / 180))}`;
      };
      const pedir = () => {
        if (pendiente) return;
        pendiente = true;
        window.requestAnimationFrame(pintar);
      };
      map.on('move', pedir);
      map.on('mousemove', (e) => {
        punto = e.lngLat;
        pedir();
      });
      map.getCanvas().addEventListener('mouseleave', () => {
        punto = null;
        pedir();
      });
      map.once('load', pintar);
      return caja;
    },
    onRemove() {
      caja.remove();
    },
  };
}

// ---------- buscador ----------
// Primero muestra los lugares del portal (recorrido de Kai y "Recorre el territorio"), sin
// tildes ni mayusculas. La ultima opcion busca en todo el mundo con Nominatim (OpenStreetMap):
// solo se consulta cuando la persona la elige, para respetar sus reglas de uso y no gastar datos.
// Se maneja con el teclado: flechas, Enter y Esc.
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

function iniciarBuscador(alElegir) {
  const campo = document.getElementById('buscar-lugar');
  const lista = document.getElementById('buscar-resultados');
  if (!campo || !lista) return;
  const normal = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const lugares = new Map();
  kai.paradas.forEach((l) => {
    const nombre = l.titulo || l.nombre;
    if (l.lugar && l.vista && !lugares.has(nombre)) lugares.set(nombre, { tipo: 'local', nombre, lugar: l.lugar, vista: l.vista, detalle: l.texto || '' });
  });
  const todos = [...lugares.values()];
  let opciones = [];
  let marcado = -1;
  let consulta = 0;

  const abrir = () => {
    lista.hidden = false;
    campo.setAttribute('aria-expanded', 'true');
  };
  const cerrar = () => {
    lista.hidden = true;
    campo.setAttribute('aria-expanded', 'false');
    campo.removeAttribute('aria-activedescendant');
    marcado = -1;
  };
  const marcar = (i) => {
    marcado = i;
    [...lista.querySelectorAll('[role="option"]')].forEach((li, j) => li.setAttribute('aria-selected', j === i));
    if (i >= 0) campo.setAttribute('aria-activedescendant', `lugar-${i}`);
  };

  const pintar = (nuevas, aviso = '') => {
    opciones = nuevas;
    lista.innerHTML = '';
    opciones.forEach((o, i) => {
      const li = document.createElement('li');
      li.id = `lugar-${i}`;
      li.className = `buscador__opcion buscador__opcion--${o.tipo}`;
      li.setAttribute('role', 'option');
      if (o.tipo === 'buscar-mundo') li.innerHTML = `<span aria-hidden="true">🌎</span> Buscar «<strong></strong>» en todo el mundo`;
      else li.innerHTML = '<span class="buscador__nombre"></span><span class="buscador__detalle"></span>';
      if (o.tipo === 'buscar-mundo') li.querySelector('strong').textContent = o.texto;
      else {
        li.querySelector('.buscador__nombre').textContent = o.nombre;
        li.querySelector('.buscador__detalle').textContent = o.tipo === 'mundo' ? o.detalle : 'Lugar del recorrido';
      }
      li.addEventListener('mousedown', (e) => {
        e.preventDefault(); // que el campo no pierda el foco antes de elegir
        elegir(i);
      });
      lista.appendChild(li);
    });
    if (aviso) {
      const li = document.createElement('li');
      li.className = 'buscador__vacio';
      li.textContent = aviso;
      lista.appendChild(li);
    }
    abrir();
  };

  const mostrarLocales = () => {
    const texto = campo.value.trim();
    const q = normal(texto);
    const locales = todos.filter((l) => !q || normal(l.nombre).includes(q) || normal(l.detalle).includes(q));
    const nuevas = texto.length >= 2 ? [...locales, { tipo: 'buscar-mundo', texto }] : locales;
    pintar(nuevas);
    marcar(q && nuevas.length ? 0 : -1);
  };

  const buscarEnElMundo = async (texto) => {
    const id = ++consulta;
    pintar([], 'Buscando en el mapa del mundo…');
    try {
      const url = `${NOMINATIM}?${new URLSearchParams({ q: texto, format: 'jsonv2', limit: '6', 'accept-language': 'es' })}`;
      const respuesta = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!respuesta.ok) throw new Error(respuesta.status);
      const datosMundo = await respuesta.json();
      if (id !== consulta) return;
      const encontrados = datosMundo.map((r) => {
        const [sur, norte, oeste, este] = r.boundingbox.map(Number);
        const partes = r.display_name.split(', ');
        return { tipo: 'mundo', nombre: partes[0], detalle: partes.slice(1).join(', '), punto: [Number(r.lon), Number(r.lat)], limites: [[oeste, sur], [este, norte]] };
      });
      pintar(encontrados, encontrados.length ? '' : `No encontramos «${texto}». Prueba con otro nombre.`);
      marcar(encontrados.length ? 0 : -1);
    } catch {
      if (id === consulta) pintar([], 'No se pudo buscar ahora. Revisa tu conexión e inténtalo de nuevo.');
    }
  };

  function elegir(i) {
    const opcion = opciones[i];
    if (!opcion) return;
    if (opcion.tipo === 'buscar-mundo') return buscarEnElMundo(opcion.texto);
    campo.value = opcion.nombre;
    cerrar();
    alElegir(opcion);
  }

  campo.addEventListener('input', mostrarLocales);
  campo.addEventListener('focus', mostrarLocales);
  campo.addEventListener('blur', () => window.setTimeout(cerrar, 150));
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (lista.hidden) mostrarLocales();
      if (!opciones.length) return;
      const paso = e.key === 'ArrowDown' ? 1 : -1;
      marcar((marcado + paso + opciones.length) % opciones.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (marcado >= 0) return elegir(marcado);
      // Enter sin elegir: si no hay lugar del portal, busca en el mundo
      const texto = campo.value.trim();
      if (texto.length >= 2) buscarEnElMundo(texto);
    } else if (e.key === 'Escape') cerrar();
  });
}

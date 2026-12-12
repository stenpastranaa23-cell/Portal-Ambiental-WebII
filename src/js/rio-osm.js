// Cualquier rio del mundo para la simulacion de derrames, con datos de OpenStreetMap.
// (Sin nada del navegador, para poder probar el trazado con node --test.)
//
// Los rios salen de los mismos mosaicos vectoriales del mapa (OpenFreeMap, datos de
// OpenStreetMap), asi que no hace falta ningun servicio extra. En los mosaicos un rio llega
// partido en "piezas" (cada mosaico recorta su parte), por eso el cauce se sigue uniendo la
// pieza que continua donde termina la anterior. En OpenStreetMap cada cauce se dibuja en el
// sentido en que corre el agua (y los mosaicos lo respetan), asi que se sigue ese sentido; el
// terreno 3D solo ayuda a desempatar (el agua baja).

const RADIO_TIERRA = 6371;
const aRad = (g) => (g * Math.PI) / 180;

export function distanciaKm([lon1, lat1], [lon2, lat2]) {
  const dLat = aRad(lat2 - lat1);
  const dLon = aRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(aRad(lat1)) * Math.cos(aRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA * Math.asin(Math.sqrt(a));
}

// Punto mas cercano de un segmento AB a P (en un plano local, suficiente a esta escala).
function proyectar(p, a, b) {
  const k = Math.cos(aRad(p[1]));
  const dx = (b[0] - a[0]) * k;
  const dy = b[1] - a[1];
  const largo = dx * dx + dy * dy;
  const t = largo ? Math.max(0, Math.min(1, ((p[0] - a[0]) * k * dx + (p[1] - a[1]) * dy) / largo)) : 0;
  const punto = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return { punto, t, distancia: distanciaKm(p, punto) };
}

function proyectarEnPieza(pieza, p) {
  let mejor = null;
  for (let i = 0; i < pieza.coords.length - 1; i++) {
    const r = proyectar(p, pieza.coords[i], pieza.coords[i + 1]);
    if (!mejor || r.distancia < mejor.distancia) mejor = { ...r, i };
  }
  return mejor;
}

// Rumbo (vector unitario en un plano local) de A hacia B
function rumbo(a, b) {
  const k = Math.cos(aRad(a[1]));
  const x = (b[0] - a[0]) * k;
  const y = b[1] - a[1];
  const n = Math.hypot(x, y) || 1;
  return [x / n, y / n];
}

// Puntos de una pieza a partir de la proyeccion, hacia adelante (+1) o hacia atras (-1)
function puntosEnSentido(pieza, proyeccion, sentido) {
  const { coords } = pieza;
  if (sentido > 0) return coords.slice(proyeccion.i + 1);
  return coords.slice(0, proyeccion.i + 1).reverse();
}

// Punto a unos km siguiendo una lista de puntos (o el ultimo si la lista es mas corta)
function puntoA(desde, puntos, km) {
  let total = 0;
  let previo = desde;
  for (const p of puntos) {
    total += distanciaKm(previo, p);
    if (total >= km) return p;
    previo = p;
  }
  return previo;
}

// Convierte los rasgos de la capa "waterway" de los mosaicos en piezas sencillas.
export function piezasDeRasgos(rasgos) {
  const piezas = [];
  rasgos.forEach((r) => {
    const { type, coordinates } = r.geometry || {};
    const lineas = type === 'LineString' ? [coordinates] : type === 'MultiLineString' ? coordinates : [];
    lineas.forEach((coords) => {
      if (coords.length > 1) piezas.push({ coords, nombre: r.properties?.name || '', clase: r.properties?.class || 'river' });
    });
  });
  return piezas;
}

function agregarPuntos(estado, puntos, maxKm) {
  for (const p of puntos) {
    if (estado.total >= maxKm) return;
    const d = distanciaKm(estado.coords.at(-1), p);
    if (d < 0.001) continue;
    estado.total += d;
    estado.coords.push(p);
  }
}

// ¿Este punto ya esta en el camino recorrido? (evita devolverse por una pieza repetida)
function yaRecorrido(estado, p, tolerancia) {
  const { coords } = estado;
  for (let i = Math.max(0, coords.length - 400); i < coords.length - 1; i++) {
    if (proyectar(p, coords[i], coords[i + 1]).distancia < tolerancia) return true;
  }
  return false;
}

// Empieza un cauce en el punto tocado, en el sentido del dibujo (el del agua): devuelve el
// estado para seguirlo, o null si no hay un cauce cerca.
export function empezarCauce(piezas, punto, { elevacion = () => null, distanciaMax = 0.6 } = {}) {
  let inicio = null;
  piezas.forEach((pieza) => {
    const r = proyectarEnPieza(pieza, punto);
    if (r && (!inicio || r.distancia < inicio.r.distancia)) inicio = { pieza, r };
  });
  if (!inicio || inicio.r.distancia > distanciaMax) return null;

  const estado = { coords: [inicio.r.punto], total: 0, nombre: inicio.pieza.nombre, clase: inicio.pieza.clase };
  agregarPuntos(estado, puntosEnSentido(inicio.pieza, inicio.r, 1), Infinity);
  // tocado justo en el final de una pieza: sigue con la que continua
  if (estado.total === 0) seguirCauce(estado, piezas, { maxKm: 1, elevacion });
  return estado.total > 0 ? estado : null;
}

// Sigue el cauce rio abajo con las piezas que haya. Modifica el estado y devuelve cuantos km
// avanzo; se detiene al llegar a maxKm o cuando ninguna pieza continua el cauce (el final del
// rio, el mar, o el borde de lo que se ha cargado del mapa).
export function seguirCauce(estado, piezas, { maxKm = 120, elevacion = () => null, tolerancia = 0.08 } = {}) {
  const totalInicial = estado.total;
  let pasos = 0;
  while (estado.total < maxKm && pasos++ < 5000) {
    const fin = estado.coords.at(-1);
    const atras = puntoA(fin, [...estado.coords].reverse().slice(1), 0.3);
    const direccion = rumbo(atras, fin);
    const zFin = elevacion(fin);

    let mejor = null;
    piezas.forEach((pieza) => {
      const r = proyectarEnPieza(pieza, fin);
      if (!r || r.distancia > tolerancia) return;
      [1, -1].forEach((sentido) => {
        const puntos = puntosEnSentido(pieza, r, sentido);
        const siguiente = puntos.find((p) => distanciaKm(fin, p) > 0.03);
        if (!siguiente || yaRecorrido(estado, siguiente, 0.025)) return;
        const r2 = rumbo(fin, siguiente);
        const coseno = direccion[0] * r2[0] + direccion[1] * r2[1];
        if (coseno < -0.5) return; // seria dar la vuelta
        // a favor del dibujo = a favor del agua
        let puntaje = coseno + (sentido > 0 ? 2 : 0);
        if (estado.nombre && pieza.nombre === estado.nombre) puntaje += 1;
        if (pieza.clase === 'river') puntaje += 0.3;
        const z = zFin == null ? null : elevacion(puntoA(fin, puntos, 3));
        if (z != null) puntaje += z < zFin - 0.5 ? 0.5 : z > zFin + 0.5 ? -0.5 : 0;
        if (!mejor || puntaje > mejor.puntaje) mejor = { puntaje, puntos, pieza };
      });
    });
    if (!mejor) break;
    const antes = estado.total;
    agregarPuntos(estado, mejor.puntos, maxKm);
    if (!estado.nombre && mejor.pieza.nombre) estado.nombre = mejor.pieza.nombre;
    if (estado.total - antes < 0.001) break;
  }
  return estado.total - totalInicial;
}

// Pueblos y ciudades a menos de distanciaMax km del cauce, ordenados rio abajo.
// lugares: [{ nombre, tipo: 'city'|'town'|'village', lugar: [lon, lat], poblacion? }]
export function comunidadesRioAbajo(lugares, coords, { distanciaMax = 2, maximo = 8, kmMinimo = 0.3 } = {}) {
  const acumulado = [0];
  for (let i = 1; i < coords.length; i++) acumulado.push(acumulado[i - 1] + distanciaKm(coords[i - 1], coords[i]));
  const vistos = new Set();
  const comunidades = [];
  lugares.forEach((l) => {
    let cerca = null;
    for (let i = 0; i < coords.length - 1; i++) {
      const r = proyectar(l.lugar, coords[i], coords[i + 1]);
      if (!cerca || r.distancia < cerca.distancia) cerca = { distancia: r.distancia, km: acumulado[i] + (acumulado[i + 1] - acumulado[i]) * r.t };
    }
    if (!l.nombre || !cerca || cerca.distancia > distanciaMax || cerca.km < kmMinimo || vistos.has(l.nombre)) return;
    vistos.add(l.nombre);
    comunidades.push({ ...l, km: cerca.km, poblacion: l.poblacion ?? null });
  });
  // las ciudades primero si hay demasiadas; luego en orden rio abajo
  const peso = { city: 0, town: 1, village: 2 };
  return comunidades
    .sort((a, b) => (peso[a.tipo] ?? 3) - (peso[b.tipo] ?? 3) || a.km - b.km)
    .slice(0, maximo)
    .sort((a, b) => a.km - b.km);
}

// Caudal tipico para empezar, segun el tipo de cauce (tu lo ajustas con el control).
export function caudalSugerido({ clase }) {
  if (clase === 'stream') return { valor: 1, minimo: 0.1, maximo: 10 };
  if (clase === 'canal') return { valor: 5, minimo: 0.5, maximo: 40 };
  return { valor: 15, minimo: 0.5, maximo: 1000 }; // un rio grande como el Ulua pasa de 500 m³/s
}

// ---------- nombres de rios ----------
// Une los pedazos de cada rio (mismo nombre, extremos que se tocan) en lineas largas para que
// el nombre quepa a lo largo del cauce. Los extremos se comparan redondeados (unos 10 m).
export function unirRios(rasgos) {
  const clave = ([lon, lat]) => `${lon.toFixed(4)},${lat.toFixed(4)}`;
  const porNombre = new Map();
  rasgos.forEach((r) => {
    const nombre = r.properties['name:es'] || r.properties.name;
    if (!nombre) return;
    const { type, coordinates } = r.geometry;
    const lineas = type === 'LineString' ? [coordinates] : type === 'MultiLineString' ? coordinates : [];
    if (!porNombre.has(nombre)) porNombre.set(nombre, []);
    lineas.forEach((l) => l.length > 1 && porNombre.get(nombre).push(l));
  });
  const salida = [];
  porNombre.forEach((pedazos, nombre) => {
    const libres = new Set(pedazos.map((_, i) => i));
    const extremos = new Map(); // punta -> indices de pedazos que empiezan o terminan ahi
    pedazos.forEach((l, i) => [l[0], l.at(-1)].forEach((p) => {
      const k = clave(p);
      if (!extremos.has(k)) extremos.set(k, []);
      extremos.get(k).push(i);
    }));
    const tomar = (punta) => {
      const i = (extremos.get(clave(punta)) || []).find((j) => libres.has(j));
      if (i === undefined) return null;
      libres.delete(i);
      const l = pedazos[i];
      return clave(l[0]) === clave(punta) ? l : [...l].reverse();
    };
    while (libres.size) {
      const inicio = libres.values().next().value;
      libres.delete(inicio);
      let cadena = [...pedazos[inicio]];
      for (let siguiente = tomar(cadena.at(-1)); siguiente; siguiente = tomar(cadena.at(-1))) cadena = cadena.concat(siguiente.slice(1));
      for (let previo = tomar(cadena[0]); previo; previo = tomar(cadena[0])) cadena = [...previo].reverse().concat(cadena.slice(1));
      salida.push({ type: 'Feature', properties: { nombre }, geometry: { type: 'LineString', coordinates: cadena } });
    }
  });
  return { type: 'FeatureCollection', features: salida };
}

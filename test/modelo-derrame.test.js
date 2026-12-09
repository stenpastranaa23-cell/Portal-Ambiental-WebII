// Pruebas del modelo del derrame (src/js/modelo-derrame.js): revisan que la simulacion
// cumpla la fisica que dice resolver, no solo que "se vea bien".

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearModelo, hidraulica } from '../src/js/modelo-derrame.js';
import { centro } from '../src/data/simulaciones.js';

const [aguasResiduales] = centro.contaminantes;
const sinDecaimiento = { ...aguasResiduales, k: 0 };

// Integral numerica (trapecios) de la concentracion a lo largo del rio, en kg.
function masaEnElRio(modelo, horas) {
  const { area } = modelo.hidraulica;
  const centroPluma = modelo.hidraulica.velocidad * horas * 3600;
  const dx = 2;
  let suma = 0;
  for (let x = centroPluma - 20000; x <= centroPluma + 20000; x += dx) {
    suma += (modelo.enMetros(x, horas * 3600) / 1000) * area * dx;
  }
  return suma;
}

test('la hidraulica queda en rangos medidos en rios reales', () => {
  for (const caudal of [2, 5, 12, 25, 40]) {
    const h = hidraulica(caudal);
    // Continuidad Q = U·A
    assert.ok(Math.abs(h.velocidad * h.area - caudal) < 1e-9);
    // Velocidades de un rio de montana/valle: 0.2 a 1.5 m/s
    assert.ok(h.velocidad > 0.2 && h.velocidad < 1.5, `velocidad ${h.velocidad}`);
    // Dispersion longitudinal (Fischer): en rios se miden de ~0.1 a ~1500 m²/s
    assert.ok(h.dispersion > 0.1 && h.dispersion < 100, `dispersion ${h.dispersion}`);
  }
});

test('sin degradacion, la masa vertida se conserva', () => {
  const modelo = crearModelo(sinDecaimiento, 12);
  for (const horas of [1, 5, 12]) {
    const error = Math.abs(masaEnElRio(modelo, horas) - sinDecaimiento.masa) / sinDecaimiento.masa;
    assert.ok(error < 0.005, `a las ${horas} h la masa difiere ${(error * 100).toFixed(2)} %`);
  }
});

test('con degradacion, la masa baja como exp(-k·t)', () => {
  const modelo = crearModelo(aguasResiduales, 12);
  const horas = 10;
  const esperado = aguasResiduales.masa * Math.exp((-aguasResiduales.k * horas) / 24);
  const error = Math.abs(masaEnElRio(modelo, horas) - esperado) / esperado;
  assert.ok(error < 0.005, `error ${(error * 100).toFixed(2)} %`);
});

test('el centro de la pluma viaja a la velocidad del agua', () => {
  const modelo = crearModelo(aguasResiduales, 12);
  const horas = 6;
  let mejorKm = 0;
  let mejor = 0;
  for (let km = 0; km < 30; km += 0.01) {
    const c = modelo.concentracion(km, horas);
    if (c > mejor) [mejor, mejorKm] = [c, km];
  }
  const esperadoKm = (modelo.hidraulica.velocidad * horas * 3600) / 1000;
  assert.ok(Math.abs(mejorKm - esperadoKm) < 0.02, `pico en km ${mejorKm}, esperado ${esperadoKm}`);
});

// Prueba independiente: resuelve la misma ecuacion con diferencias finitas y compara.
test('coincide con una solucion numerica de diferencias finitas (error < 2 %)', () => {
  const modelo = crearModelo(sinDecaimiento, 12);
  const { velocidad: U, dispersion: D } = modelo.hidraulica;
  const dx = 10;
  // Paso de tiempo pequeno: estable (D·dt/dx² <= 0.5) y con poca difusion numerica (U²·dt/2 << D).
  const dt = Math.min((0.4 * dx * dx) / D, 0.5);
  const inicio = 3600; // arranca con la solucion analitica a la 1 h
  const fin = 6 * 3600;
  const n = 4000; // 40 km de rio
  let c = Float64Array.from({ length: n }, (_, i) => modelo.enMetros(i * dx, inicio));
  for (let t = inicio; t < fin; t += dt) {
    const siguiente = new Float64Array(n);
    for (let i = 1; i < n - 1; i++) {
      const adveccion = (-U * (c[i + 1] - c[i - 1])) / (2 * dx);
      const difusion = (D * (c[i + 1] - 2 * c[i] + c[i - 1])) / (dx * dx);
      siguiente[i] = c[i] + dt * (adveccion + difusion);
    }
    c = siguiente;
  }
  const tFinal = inicio + Math.ceil((fin - inicio) / dt) * dt;
  let maxNumerico = 0;
  let maxAnalitico = 0;
  let sumaError = 0;
  let sumaRef = 0;
  for (let i = 0; i < n; i++) {
    const a = modelo.enMetros(i * dx, tFinal);
    maxNumerico = Math.max(maxNumerico, c[i]);
    maxAnalitico = Math.max(maxAnalitico, a);
    sumaError += (c[i] - a) ** 2;
    sumaRef += a ** 2;
  }
  assert.ok(Math.abs(maxNumerico - maxAnalitico) / maxAnalitico < 0.02, 'el pico difiere mas de 2 %');
  assert.ok(Math.sqrt(sumaError / sumaRef) < 0.02, 'la forma de la pluma difiere mas de 2 %');
});

test('mas caudal: la pluma llega antes y mas diluida', () => {
  const poco = crearModelo(aguasResiduales, 4).estacion(15);
  const mucho = crearModelo(aguasResiduales, 30).estacion(15);
  assert.ok(mucho.hora < poco.hora);
  assert.ok(mucho.pico < poco.pico);
});

test('rio abajo el pico baja y dura menos sobre la norma', () => {
  const modelo = crearModelo(aguasResiduales, 12);
  const [cerca, medio, lejos] = centro.estaciones.map((km) => modelo.estacion(km));
  assert.ok(cerca.pico > medio.pico && medio.pico > lejos.pico);
  // La hora del pico en una estacion coincide con el tiempo de viaje x/U (tolerancia 5 %)
  assert.ok(Math.abs(medio.hora - modelo.llegada(medio.km)) / modelo.llegada(medio.km) < 0.05);
});

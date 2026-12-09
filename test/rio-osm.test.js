import test from 'node:test';
import assert from 'node:assert/strict';
import { empezarCauce, seguirCauce, comunidadesRioAbajo, caudalSugerido, piezasDeRasgos } from '../src/js/rio-osm.js';

// Red inventada como llega en los mosaicos del mapa: la quebrada cae al rio, y el rio viene
// partido en dos piezas que se traslapan un poco (el borde entre mosaicos). Como en
// OpenStreetMap, cada pieza va en el sentido del agua (de norte a sur).
// Terreno: mas alto al norte y al oeste, asi el agua baja hacia el sur.
const elevacion = ([lon, lat]) => (lat - 13.8) * 1000 + (-86.9 - lon) * 200;
const piezas = piezasDeRasgos([
  { properties: { class: 'stream', name: 'Quebrada Azul' }, geometry: { type: 'LineString', coordinates: [[-87.0, 14.0], [-86.99, 14.0], [-86.98, 14.0]] } },
  { properties: { class: 'river', name: 'Río Grande' }, geometry: { type: 'LineString', coordinates: [[-86.98, 14.05], [-86.98, 14.0], [-86.98, 13.948]] } },
  { properties: { class: 'river', name: 'Río Grande' }, geometry: { type: 'MultiLineString', coordinates: [[[-86.98, 13.952], [-86.98, 13.9]]] } },
]);

test('sigue el cauce rio abajo desde la quebrada, pase de mosaico incluido', () => {
  const estado = empezarCauce(piezas, [-86.995, 14.0005], { elevacion });
  assert.equal(estado.nombre, 'Quebrada Azul');
  assert.equal(estado.clase, 'stream');
  seguirCauce(estado, piezas, { elevacion });
  assert.deepEqual(estado.coords.at(-1), [-86.98, 13.9]);
  // nunca sube por el tramo del rio que esta aguas arriba de la union
  assert.ok(estado.coords.every(([, lat]) => lat <= 14.0005));
  assert.ok(estado.total > 12 && estado.total < 13.5, `largo ${estado.total}`);
});

test('sigue el sentido del dibujo aunque el terreno sea plano (rios de llanura)', () => {
  const plano = () => 100;
  const estado = empezarCauce(piezas, [-86.9801, 14.02], { elevacion: plano });
  seguirCauce(estado, piezas, { elevacion: plano });
  assert.equal(estado.nombre, 'Río Grande');
  assert.deepEqual(estado.coords.at(-1), [-86.98, 13.9]);
});

test('no traza si el punto esta lejos de cualquier cauce', () => {
  assert.equal(empezarCauce(piezas, [-86.0, 15.0], { elevacion }), null);
});

test('encuentra los pueblos de las orillas con su km', () => {
  const estado = empezarCauce(piezas, [-86.995, 14.0005], { elevacion });
  seguirCauce(estado, piezas, { elevacion });
  const lugares = [
    { nombre: 'San Pedro', tipo: 'village', lugar: [-86.975, 13.93] },
    { nombre: 'Lejos', tipo: 'town', lugar: [-86.5, 13.93] },
  ];
  const comunidades = comunidadesRioAbajo(lugares, estado.coords);
  assert.equal(comunidades.length, 1);
  assert.equal(comunidades[0].nombre, 'San Pedro');
  assert.ok(comunidades[0].km > 8 && comunidades[0].km < 10, `km ${comunidades[0].km}`);
});

test('sugiere un caudal segun el tipo de cauce', () => {
  assert.equal(caudalSugerido({ clase: 'stream' }).valor, 1);
  assert.equal(caudalSugerido({ clase: 'river' }).valor, 15);
});

test('une los pedazos de cada rio para que quepa su nombre', async () => {
  const { unirRios } = await import('../src/js/rio-osm.js');
  const r = (name, coordinates) => ({ properties: { name }, geometry: { type: 'LineString', coordinates } });
  const { features } = unirRios([r('A', [[0, 0], [1, 0]]), r('A', [[2, 0], [1, 0]]), r('A', [[2, 0], [3, 0]]), r('B', [[5, 5], [6, 6]]), r('', [[7, 7], [8, 8]])]);
  assert.equal(features.length, 2);
  assert.deepEqual(features[0].geometry.coordinates, [[0, 0], [1, 0], [2, 0], [3, 0]]);
  assert.equal(features[1].properties.nombre, 'B');
});

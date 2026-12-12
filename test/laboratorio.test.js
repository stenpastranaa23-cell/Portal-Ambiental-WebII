import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  balanceSuelo,
  calidadPorBioindicadores,
  energiaGenerada,
  estadoOxigeno,
  leerNumero,
  MAXIMO_PECES,
  parametrosEscena,
  oxigenoDisuelto,
  oxigenoSaturacion,
} from '../src/js/laboratorio/modelos.js';

test('la saturacion de oxigeno coincide con la tabla de referencia', () => {
  // Tabla APHA: 14.6 mg/L a 0 °C, 9.1 a 20 °C y 7.6 a 30 °C. El ajuste se aleja hasta 0.2 mg/L.
  assert.ok(Math.abs(oxigenoSaturacion(0) - 14.6) < 0.2);
  assert.ok(Math.abs(oxigenoSaturacion(20) - 9.1) < 0.2);
  assert.ok(Math.abs(oxigenoSaturacion(30) - 7.6) < 0.2);
});

test('el agua caliente y contaminada tiene menos oxigeno; la aireacion ayuda', () => {
  const limpia = oxigenoDisuelto({ temperatura: 20, carga: 0, aireacion: 50 });
  const sucia = oxigenoDisuelto({ temperatura: 20, carga: 80, aireacion: 0 });
  const aireada = oxigenoDisuelto({ temperatura: 20, carga: 80, aireacion: 100 });
  assert.ok(limpia > aireada && aireada > sucia);
  assert.equal(estadoOxigeno(limpia), 'optimo');
  assert.equal(estadoOxigeno(sucia), 'critico');
});

test('los controles fuera de rango o vacios se corrigen', () => {
  assert.equal(leerNumero('500', 0, 40), 40);
  assert.equal(leerNumero('abc', 0, 40), 0);
  assert.equal(leerNumero('', 5, 40), 5);
});

test('la energia generada crece con la capacidad instalada', () => {
  const pequena = energiaGenerada('solar', 1);
  const grande = energiaGenerada('solar', 10);
  assert.equal(pequena.kwhAnio, 1825);
  assert.ok(grande.co2Evitado > pequena.co2Evitado);
  assert.throws(() => energiaGenerada('nuclear', 1));
});

test('el suelo desnudo escurre y se erosiona mas que el bosque', () => {
  const bosque = balanceSuelo('bosque', 60);
  const desnudo = balanceSuelo('desnudo', 60);
  assert.equal(bosque.escurre + bosque.infiltra, 60);
  assert.ok(desnudo.escurre > bosque.escurre);
  assert.ok(desnudo.sedimento > bosque.sedimento);
});

test('los bioindicadores sensibles senalan agua limpia', () => {
  assert.equal(calidadPorBioindicadores(['plecopteros', 'efemeropteros']).estado, 'buena');
  assert.equal(calidadPorBioindicadores(['oligoquetos', 'quironomidos']).estado, 'mala');
  assert.equal(calidadPorBioindicadores(['inventado']), null);
});

test('la escena pierde peces y luz cuando el rio empeora', () => {
  const sano = parametrosEscena({ temperatura: 15, aireacion: 80, carga: 0, oxigeno: 10 });
  const estresado = parametrosEscena({ temperatura: 30, aireacion: 20, carga: 60, oxigeno: 3.5 });
  const muerto = parametrosEscena({ temperatura: 35, aireacion: 0, carga: 100, oxigeno: 0.5 });
  assert.equal(sano.peces, MAXIMO_PECES);
  assert.ok(estresado.peces > 0 && estresado.peces < sano.peces);
  assert.equal(muerto.peces, 0);
  assert.ok(muerto.luz < sano.luz && muerto.turbidez > sano.turbidez);
});

// ---------- Escenas: como cambia el video de cada franja ----------
import { escenaAgua, escenaBiodiversidad, escenaEnergia, escenaSuelos, mezclarColor } from '../src/js/laboratorio/escenas.js';

test('el rio contaminado se ve mas oscuro, turbio y lento que el limpio', () => {
  const limpio = escenaAgua(parametrosEscena({ temperatura: 20, aireacion: 60, carga: 0, oxigeno: 8 }), 'optimo');
  const sucio = escenaAgua(parametrosEscena({ temperatura: 30, aireacion: 0, carga: 100, oxigeno: 0.5 }), 'critico');
  assert.ok(sucio.vars.brillo < limpio.vars.brillo);
  assert.ok(sucio.vars.velo > limpio.vars.velo);
  assert.ok(sucio.velocidad < limpio.velocidad);
  assert.equal(limpio.variante, null);
  assert.equal(sucio.variante, 'critico');
});

test('mas capacidad instalada ilumina el paisaje de energia; la eolica gira mas rapido', () => {
  const poca = escenaEnergia('eolica', 5);
  const mucha = escenaEnergia('eolica', 100);
  assert.ok(mucha.vars.brillo > poca.vars.brillo);
  assert.ok(mucha.velocidad > poca.velocidad);
  assert.equal(escenaEnergia('solar', 50).variante, null);
});

test('el suelo desnudo bajo lluvia fuerte se ve mas cafe que el bosque', () => {
  const bosque = escenaSuelos('bosque', 80, balanceSuelo('bosque', 80));
  const desnudo = escenaSuelos('desnudo', 80, balanceSuelo('desnudo', 80));
  assert.ok(desnudo.vars.sepia > bosque.vars.sepia);
  assert.equal(desnudo.efectos.lluvia, 0.8);
});

test('un rio sano tiene mas color y luciernagas que uno contaminado', () => {
  const sano = escenaBiodiversidad(9);
  const malo = escenaBiodiversidad(2);
  assert.ok(sano.vars.saturacion > malo.vars.saturacion);
  assert.ok(sano.efectos.luciernagas > malo.efectos.luciernagas);
  assert.equal(escenaBiodiversidad(null).variante, null);
});

test('mezclarColor va de un color al otro', () => {
  assert.equal(mezclarColor('#000000', '#ffffff', 0), '#000000');
  assert.equal(mezclarColor('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(mezclarColor('#000000', '#ffffff', 0.5), '#808080');
});

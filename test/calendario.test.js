import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diaEnAno, diasEntre, fechasDelDia, fechasDelMes, proximaFecha, semanasDelMes } from '../src/js/calendario-logica.js';
import { fechasAmbientales } from '../src/data/fechas-ambientales.js';

const nombre = (texto) => fechasAmbientales.find((fecha) => fecha.nombre.includes(texto));

test('las fechas fijas caen el mismo dia todos los anos', () => {
  for (const ano of [2026, 2027, 2030]) {
    assert.equal(fechasDelDia(fechasAmbientales, new Date(ano, 2, 22))[0].nombre, 'Día Mundial del Agua');
  }
});

test('la Hora del Planeta es el ultimo sabado de marzo', () => {
  const hora = nombre('Hora del Planeta');
  assert.equal(diaEnAno(hora, 2026), 28);
  assert.equal(diaEnAno(hora, 2027), 27);
  assert.equal(new Date(2027, 2, diaEnAno(hora, 2027)).getDay(), 6);
});

test('el Dia Interamericano del Agua es el primer sabado de octubre', () => {
  const agua = nombre('Interamericano');
  assert.equal(diaEnAno(agua, 2026), 3);
  assert.equal(diaEnAno(agua, 2027), 2);
});

test('las aves migratorias caen el segundo sabado de mayo y de octubre', () => {
  const mayo = fechasDelMes(fechasAmbientales, 2027, 4);
  const octubre = fechasDelMes(fechasAmbientales, 2027, 9);
  assert.ok(mayo.get(8)?.some((fecha) => fecha.nombre.includes('Aves')));
  assert.ok(octubre.get(9)?.some((fecha) => fecha.nombre.includes('Aves')));
});

test('el Dia del Arbol de Honduras es el 30 de mayo', () => {
  const [arbol] = fechasDelDia(fechasAmbientales, new Date(2027, 4, 30));
  assert.equal(arbol.tipo, 'honduras');
});

test('las semanas del mes empiezan en domingo y tienen 7 dias', () => {
  const semanas = semanasDelMes(2026, 11); // diciembre 2026 empieza en martes
  assert.deepEqual(semanas[0], [null, null, 1, 2, 3, 4, 5]);
  assert.ok(semanas.every((semana) => semana.length === 7));
  assert.equal(semanas.flat().filter(Boolean).length, 31);
});

test('la proxima fecha pasa al ano siguiente si hace falta', () => {
  const proxima = proximaFecha(fechasAmbientales, new Date(2026, 11, 20));
  assert.equal(proxima.fecha.nombre, 'Día Mundial de la Educación Ambiental');
  assert.equal(proxima.cuando.getFullYear(), 2027);
  assert.equal(diasEntre(new Date(2026, 11, 20), proxima.cuando), 37);
});

test('la proxima fecha no cuenta el mismo dia', () => {
  const proxima = proximaFecha(fechasAmbientales, new Date(2026, 2, 22, 15));
  assert.equal(proxima.fecha.nombre, 'Día Meteorológico Mundial');
});

test('cada fecha tiene nombre, tipo valido y por que', () => {
  for (const fecha of fechasAmbientales) {
    assert.ok(fecha.nombre && fecha.porque, fecha.nombre);
    assert.ok(['honduras', 'mundial'].includes(fecha.tipo), fecha.nombre);
    assert.ok(fecha.regla || (fecha.dia >= 1 && fecha.mes >= 1 && fecha.mes <= 12), fecha.nombre);
  }
});

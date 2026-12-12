// Que puestos cuentan como del perfil ambiental y en que area quedan (scripts/fuentes/perfil-ambiental.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import { deducirArea, deducirTipo, esDelPerfil } from '../scripts/fuentes/perfil-ambiental.js';
import { convertir, leerCierre } from '../scripts/fuentes/reliefweb.js';
import { convertir as convertirCurso } from '../scripts/fuentes/reliefweb-cursos.js';
import { validarOportunidad } from '../src/js/oportunidades-logica.js';

test('cuentan perfiles cercanos, no solo "ingeniero ambiental"', () => {
  for (const titulo of ['Especialista en SIG', 'Técnico/a gestión de riesgos', 'Ingeniería Forestal', 'Jefe de Seguridad y Salud ocupacional', 'Oficial WASH']) {
    assert.equal(esDelPerfil(titulo), true, titulo);
  }
});

test('los puestos de otras carreras no entran', () => {
  for (const titulo of ['Asistente contable', 'Ejecutivo de ventas', 'Auditor financiero', 'Consultoría Veterinaria para El Niño']) {
    assert.equal(esDelPerfil(titulo, 'cambio climatico y biodiversidad'), false, titulo);
  }
});

test('cada puesto queda en su area, y el titulo manda sobre la descripcion', () => {
  assert.equal(deducirArea('Especialista en SIG'), 'sig');
  assert.equal(deducirArea('Jefe de Seguridad y Salud ocupacional'), 'seguridad');
  assert.equal(deducirArea('Oficial WASH', 'riesgo emergencia desastre resiliencia'), 'agua');
  assert.equal(deducirArea('Coordinador de proyecto'), 'general');
});

test('reconoce consultorias y pasantias', () => {
  assert.equal(deducirTipo('Términos de referencia: evaluación final'), 'consultoria');
  assert.equal(deducirTipo('Pasantía en gestión ambiental'), 'practica');
  assert.equal(deducirTipo('Técnico ambiental'), 'empleo');
});

test('ReliefWeb: solo Honduras, con fecha de cierre y como tarjeta valida', () => {
  const base = {
    titulo: 'Especialista en cambio climático',
    enlace: 'https://reliefweb.int/job/4242063/especialista',
    pais: 'Honduras',
    organizacion: 'PNUD',
    cierre: leerCierre('20 Dec 2026'),
    texto: '',
  };
  assert.equal(base.cierre, '2026-12-20');
  const tarjeta = convertir(base);
  assert.deepEqual(validarOportunidad(tarjeta), []);
  assert.equal(tarjeta.area, 'clima');
  assert.equal(convertir({ ...base, pais: 'Guatemala' }), null);
  assert.equal(convertir({ ...base, pais: 'Venezuela (Bolivarian Republic of)' }), null);
  assert.equal(convertir({ ...base, cierre: null }), null);
});

test('cursos de ReliefWeb: en espanol, del perfil, y los siempre abiertos solo si son recientes', () => {
  const hoy = new Date('2026-12-09T12:00:00Z');
  const curso = {
    titulo: 'Teledetección para Escenarios de Desastres',
    enlace: 'https://reliefweb.int/training/4300000/teledeteccion',
    publicado: 'Mon, 01 Sep 2025 10:00:00 +0000',
    organizacion: 'NASA Applied Remote Sensing Training Program (ARSET)',
    pais: '',
    inscripcion: null,
    inicio: null,
    fin: null,
    texto: 'curso en linea gratuito',
  };
  const tarjeta = convertirCurso(curso, hoy);
  assert.deepEqual(validarOportunidad(tarjeta), []);
  assert.equal(tarjeta.tipo, 'curso');
  assert.equal(tarjeta.area, 'sig');
  assert.equal(tarjeta.lugar, 'En línea');
  assert.equal(tarjeta.continuo, true);
  assert.equal(convertirCurso({ ...curso, publicado: 'Fri, 15 May 2015 06:51:44 +0000' }, hoy), null);
  assert.equal(convertirCurso({ ...curso, titulo: 'Remote Sensing for Disaster Scenarios' }, hoy), null);
  assert.equal(convertirCurso({ ...curso, inicio: '2027-01-20' }, hoy).fechaLimite, '2027-01-20');
  assert.equal(convertirCurso({ ...curso, titulo: 'Webinar: cambio climático y agua' }, hoy).tipo, 'charla');
});

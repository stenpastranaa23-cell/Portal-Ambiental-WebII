// Prueba la lectura de Empleos.hn con una copia guardada de su RSS: no necesita internet.
// La copia (test/fixtures/empleos-hn-ambiental.xml) tiene publicaciones reales con los correos cambiados.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { acortarTitulo, convertir, esAmbiental, leerFechaLimite, parsearRss } from '../scripts/fuentes/empleos-hn.js';
import { validarOportunidad } from '../src/js/oportunidades-logica.js';

const xml = readFileSync(resolve(import.meta.dirname, 'fixtures/empleos-hn-ambiental.xml'), 'utf8');
const publicaciones = parsearRss(xml);
const porTitulo = (inicio) => publicaciones.find((p) => p.titulo.startsWith(inicio));

test('lee todas las publicaciones del RSS con sus campos', () => {
  assert.equal(publicaciones.length, 4);
  const especialista = porTitulo('Especialista Ambiental');
  assert.equal(especialista.enlace, 'https://empleos.hn/jobs/especialista-ambiental-5');
  assert.deepEqual(especialista.campos.Departamento, ['Atlántida', 'Francisco Morazán']);
  assert.deepEqual(especialista.campos.Modalidad, ['Híbrido']);
});

test('deja pasar los puestos ambientales y descarta los que no son del perfil', () => {
  assert.equal(esAmbiental(porTitulo('Especialista Ambiental')), true);
  assert.equal(esAmbiental(porTitulo('Asesor Técnico Comercial')), false);
  assert.equal(esAmbiental(porTitulo('Oficial de Adquisiciones')), false);
  // Agro, forestal, SIG o salud y seguridad tambien son del perfil (no solo "ambiental").
  assert.equal(esAmbiental(porTitulo('Técnico Agrícola')), true);
});

test('una campaña audiovisual no entra aunque mencione algo sostenible', () => {
  const campana = { titulo: 'Materiales audiovisuales sobre apicultura sostenible', texto: 'campaña de video' };
  assert.equal(esAmbiental(campana), false);
});

test('la descripcion tecnica basta cuando el titulo no dice nada', () => {
  const tecnico = { titulo: 'Técnico de campo', texto: 'Experiencia en cuencas y calidad del agua' };
  assert.equal(esAmbiental(tecnico), true);
});

test('convierte una publicacion en una tarjeta valida', () => {
  const tarjeta = convertir(porTitulo('Especialista Ambiental'));
  assert.deepEqual(validarOportunidad(tarjeta), []);
  assert.equal(tarjeta.modalidad, 'hibrida');
  assert.equal(tarjeta.lugar, 'Atlántida, Francisco Morazán');
  assert.equal(tarjeta.fechaLimite, '2026-12-08');
  assert.equal(tarjeta.fuente, 'Empleos.hn (RDS-HN)');
  assert.doesNotMatch(JSON.stringify(tarjeta), /@/, 'no debe copiar correos');
});

test('las publicaciones que no son del perfil no generan tarjeta', () => {
  assert.equal(convertir(porTitulo('Asesor Técnico Comercial')), null);
});

test('lee la fecha maxima de postulacion', () => {
  assert.equal(leerFechaLimite('Mar, 08/12/2026 - 12:00'), '2026-12-08');
  assert.equal(leerFechaLimite('sin fecha'), null);
});

test('acorta los titulos de licitaciones y descarta los puestos financieros', () => {
  assert.equal(
    acortarTitulo('HND-2026-2336-39671-CI. Contratación de consultor individual para la posición de Coordinador General.'),
    'Consultoría: Coordinador General'
  );
  assert.equal(acortarTitulo('Especialista Ambiental'), 'Especialista Ambiental');
  assert.equal(
    esAmbiental({ titulo: 'Especialista Financiero', texto: 'programa de conservacion de cuencas y biodiversidad' }),
    false
  );
});

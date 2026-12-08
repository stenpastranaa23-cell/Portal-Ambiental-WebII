import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import getPageContext from '../src/data/index.js';
import { periodos, practica, resumen, timeline } from '../src/data/plan-estudio.js';

const raiz = resolve(import.meta.dirname, '..');

test('la imagen de fondo del hero de plan de estudio existe en public/', () => {
  assert.ok(existsSync(resolve(raiz, 'public', resumen.heroImagen)), `no existe ${resumen.heroImagen}`);
});

test('el plan oficial tiene 60 asignaturas en 12 periodos y 190 creditos academicos', () => {
  assert.equal(periodos.length, 12);
  assert.equal(resumen.totalAsignaturas, 60);
  assert.equal(resumen.totalCreditos, 190);
  assert.equal(timeline.length, 13);
  assert.equal(practica.periodo, 13);
  assert.equal(practica.esPractica, true);
});

test('todos los ids de asignaturas son unicos y cada requisito apunta a un periodo anterior', () => {
  const mapa = new Map();
  for (const periodo of periodos) {
    for (const curso of periodo.cursos) {
      assert.ok(!mapa.has(curso.id), `id duplicado: ${curso.id}`);
      mapa.set(curso.id, curso);
    }
  }

  for (const curso of mapa.values()) {
    if (!curso.requisitoId) continue;
    const req = mapa.get(curso.requisitoId);
    assert.ok(req, `requisito inexistente "${curso.requisitoId}" en ${curso.id}`);
    assert.ok(
      req.periodo < curso.periodo,
      `requisito "${req.id}" (periodo ${req.periodo}) debe ser anterior a "${curso.id}" (periodo ${curso.periodo})`
    );
  }
});

test('los requisitos oficiales coinciden con la malla curricular UNICAH', () => {
  const cursos = new Map(periodos.flatMap((p) => p.cursos).map((c) => [c.id, c]));

  // Correccion de Web I: Electiva II no tiene flecha de requisito en malla-curricular.pdf.
  assert.equal(cursos.get('electiva-2').requisitoId, '');

  // Cadena clave de fisica e hidraulica.
  assert.equal(cursos.get('fisica-1').requisitoId, 'matematicas');
  assert.equal(cursos.get('fisica-2').requisitoId, 'fisica-1');
  assert.deepEqual(
    cursos.get('fisica-2').desbloquea.map((c) => c.id),
    ['ingenieria-hidraulica-ambiental', 'energia-ambiente']
  );

  // Salto largo oficial: Etica Profesional (VI) -> Doctrina Social de la Iglesia (X).
  assert.equal(cursos.get('doctrina-social-iglesia').requisitoId, 'etica-profesional');
});

test('getPageContext entrega planEstudio y marca la pagina activa en el menu', () => {
  const ctx = getPageContext('/pagina-03-plan-estudio.html');
  assert.equal(ctx.planEstudio.resumen.totalAsignaturas, 60);

  const actuales = ctx.menu.flatMap((g) => g.enlaces).filter((e) => e.actual);
  assert.deepEqual(
    actuales.map((e) => e.href),
    ['pagina-03-plan-estudio.html']
  );
});

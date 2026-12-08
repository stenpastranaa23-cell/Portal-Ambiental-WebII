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

test('el plan oficial tiene 72 asignaturas en 12 periodos y 214 creditos academicos', () => {
  assert.equal(periodos.length, 12);
  assert.equal(resumen.totalAsignaturas, 72);
  assert.equal(resumen.totalCreditos, 214);
  assert.equal(timeline.length, 13);
  assert.equal(practica.periodo, 13);
  assert.equal(practica.esPractica, true);

  const periodosSeis = periodos.filter((p) => p.esSeisColumnas).map((p) => p.romano);
  const periodosSiete = periodos.filter((p) => p.esSieteColumnas).map((p) => p.romano);
  const periodosOcho = periodos.filter((p) => p.esOchoColumnas).map((p) => p.romano);
  assert.deepEqual(periodosSeis, ['I', 'V', 'VI', 'X', 'XI']);
  assert.deepEqual(periodosSiete, ['III', 'IV']);
  assert.deepEqual(periodosOcho, ['II']);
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

  // Salto largo oficial: Etica Profesional (VI) -> Doctrina Social de la Iglesia (X) -> Trabajo Educativo Social (XI).
  assert.equal(cursos.get('doctrina-social-iglesia').requisitoId, 'etica-profesional');
  assert.deepEqual(
    cursos.get('doctrina-social-iglesia').desbloquea.map((c) => c.id),
    ['trabajo-educativo-social']
  );
  assert.equal(cursos.get('trabajo-educativo-social').periodo, 11);
  assert.equal(cursos.get('trabajo-educativo-social').creditos, 0);
  assert.equal(cursos.get('trabajo-educativo-social').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('trabajo-educativo-social').esTrabajoSocial, true);
  assert.equal(cursos.get('trabajo-educativo-social').requisitoId, 'doctrina-social-iglesia');

  // Modulos de Lengua Externa I-IV (6 creditos, encadenados en periodos II-V) y los 4 seminarios sin creditos.
  assert.equal(cursos.get('seminario-iniciacion').periodo, 1);
  assert.equal(cursos.get('seminario-iniciacion').creditos, 0);
  assert.equal(cursos.get('seminario-iniciacion').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('seminario-padres').periodo, 2);
  assert.equal(cursos.get('seminario-padres').creditos, 0);
  assert.equal(cursos.get('seminario-padres').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('seminario-madurez').periodo, 6);
  assert.equal(cursos.get('seminario-madurez').creditos, 0);
  assert.equal(cursos.get('seminario-madurez').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('seminario-vida-profesional').periodo, 10);
  assert.equal(cursos.get('seminario-vida-profesional').creditos, 0);
  assert.equal(cursos.get('seminario-vida-profesional').creditosEtiqueta, 'Sin créditos');

  // Correquisitos simetricos: Hombre Frente a la Vida <-> Padres, Etica <-> Madurez, Doctrina <-> Vida Profesional.
  assert.equal(cursos.get('hombre-frente-vida').correquisitoId, 'seminario-padres');
  assert.equal(cursos.get('seminario-padres').correquisitoId, 'hombre-frente-vida');
  assert.equal(cursos.get('etica-profesional').correquisitoId, 'seminario-madurez');
  assert.equal(cursos.get('seminario-madurez').correquisitoId, 'etica-profesional');
  assert.equal(cursos.get('doctrina-social-iglesia').correquisitoId, 'seminario-vida-profesional');
  assert.equal(cursos.get('seminario-vida-profesional').correquisitoId, 'doctrina-social-iglesia');
  assert.equal(cursos.get('espanol').correquisitoId, '');

  assert.equal(cursos.get('lengua-externa-1').periodo, 2);
  assert.equal(cursos.get('lengua-externa-1').nombre, 'Lengua Externa I');
  assert.equal(cursos.get('lengua-externa-1').creditos, 6);
  assert.equal(cursos.get('lengua-externa-1').requisitoId, '');
  assert.equal(cursos.get('lengua-externa-2').nombre, 'Lengua Externa II');
  assert.equal(cursos.get('lengua-externa-2').requisitoId, 'lengua-externa-1');
  assert.equal(cursos.get('lengua-externa-3').nombre, 'Lengua Externa III');
  assert.equal(cursos.get('lengua-externa-3').requisitoId, 'lengua-externa-2');
  assert.equal(cursos.get('lengua-externa-4').nombre, 'Lengua Externa IV');
  assert.equal(cursos.get('lengua-externa-4').requisitoId, 'lengua-externa-3');

  // Coprogramaticas I-III sin creditos en periodos II-IV y sin cadena de requisitos.
  assert.equal(cursos.get('coprogramatica-1').periodo, 2);
  assert.equal(cursos.get('coprogramatica-1').creditos, 0);
  assert.equal(cursos.get('coprogramatica-1').creditosEtiqueta, 'Sin créditos');
  assert.equal(cursos.get('coprogramatica-1').esCoprogramatica, true);
  assert.equal(cursos.get('coprogramatica-1').requisitoId, '');
  assert.equal(cursos.get('coprogramatica-2').periodo, 3);
  assert.equal(cursos.get('coprogramatica-2').requisitoId, '');
  assert.equal(cursos.get('coprogramatica-3').periodo, 4);
  assert.equal(cursos.get('coprogramatica-3').requisitoId, '');
});

test('getPageContext entrega planEstudio y marca la pagina activa en el menu', () => {
  const ctx = getPageContext('/pagina-03-plan-estudio.html');
  assert.equal(ctx.planEstudio.resumen.totalAsignaturas, 72);

  const actuales = ctx.menu.flatMap((g) => g.enlaces).filter((e) => e.actual);
  assert.deepEqual(
    actuales.map((e) => e.href),
    ['pagina-03-plan-estudio.html']
  );
});

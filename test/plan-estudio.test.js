import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import getPageContext from '../src/data/index.js';
import { periodos, practica, resumen, timeline } from '../src/data/plan-estudio.js';

const raiz = resolve(import.meta.dirname, '..');

const todasLasAsignaturas = () => periodos.flatMap((p) => [...p.cursos, ...p.complementos]);

test('la imagen de fondo del hero de plan de estudio existe en public/', () => {
  assert.ok(existsSync(resolve(raiz, 'public', resumen.heroImagen)), `no existe ${resumen.heroImagen}`);
});

test('el plan oficial tiene 80 asignaturas en 12 periodos (6 en periodo I y 5 principales en II-XII) y 190 creditos academicos', () => {
  assert.equal(periodos.length, 12);
  for (const periodo of periodos) {
    const esperadasEnFila = periodo.numero === 1 ? 6 : 5;
    assert.equal(periodo.cursos.length, esperadasEnFila, `periodo ${periodo.romano} debe tener ${esperadasEnFila} tarjetas en fila`);
  }
  assert.equal(periodos[0].esSeisColumnas, true);
  assert.equal(resumen.totalAsignaturas, 80);
  assert.equal(resumen.totalCreditos, 190);
  assert.equal(timeline.length, 13);
  assert.equal(practica.periodo, 13);
  assert.equal(practica.esPractica, true);
});

test('todos los ids de asignaturas son unicos y cada requisito apunta a un periodo anterior', () => {
  const mapa = new Map();
  for (const item of todasLasAsignaturas()) {
    assert.ok(!mapa.has(item.id), `id duplicado: ${item.id}`);
    mapa.set(item.id, item);
  }

  for (const item of mapa.values()) {
    for (const reqId of item.requisitoIds) {
      const req = mapa.get(reqId);
      assert.ok(req, `requisito inexistente "${reqId}" en ${item.id}`);
      assert.ok(
        req.periodo < item.periodo,
        `requisito "${req.id}" (periodo ${req.periodo}) debe ser anterior a "${item.id}" (periodo ${item.periodo})`
      );
    }
  }
});

test('se eliminan coprogramaticas, lengua externa e ingles V-VI, y se integran ingles I-IV, seminarios y trabajo social', () => {
  const mapa = new Map(todasLasAsignaturas().map((c) => [c.id, c]));

  for (let i = 1; i <= 4; i += 1) {
    assert.equal(mapa.has(`lengua-externa-${i}`), false);
  }
  for (let i = 1; i <= 3; i += 1) {
    assert.equal(mapa.has(`coprogramatica-${i}`), false);
  }
  assert.equal(mapa.has('ingles-5'), false);
  assert.equal(mapa.has('ingles-6'), false);

  const periodosIngles = [
    ['ingles-1', 5, 'IDIN 1', []],
    ['ingles-2', 6, 'IDIN 2', ['ingles-1']],
    ['ingles-3', 8, 'IDIN 3', ['ingles-2']],
    ['ingles-4', 9, 'IDIN 4', ['ingles-3']],
  ];
  for (const [id, periodo, codigo, requisitoIds] of periodosIngles) {
    const curso = mapa.get(id);
    assert.ok(curso, `falta ${id}`);
    assert.equal(curso.periodo, periodo);
    assert.equal(curso.codigo, codigo);
    assert.equal(curso.creditos, 0);
    assert.equal(curso.creditosEtiqueta, 'Sin créditos');
    assert.equal(curso.esIngles, true);
    assert.deepEqual(curso.requisitoIds, requisitoIds);
  }

  assert.equal(mapa.get('seminario-iniciacion').periodo, 1);
  assert.equal(mapa.get('seminario-madurez').periodo, 6);
  assert.equal(mapa.get('seminario-madurez').codigo, 'ESVU 2');
  assert.equal(mapa.get('seminario-padres').periodo, 8);
  assert.equal(mapa.get('seminario-padres').codigo, 'ESPF 1');
  assert.equal(mapa.get('seminario-vida-profesional').periodo, 10);
  assert.equal(mapa.get('seminario-vida-profesional').codigo, 'ESVU 3');

  const tes = mapa.get('trabajo-educativo-social');
  assert.equal(tes.periodo, 11);
  assert.equal(tes.codigo, 'FMTS 1');
  assert.equal(tes.creditos, 0);
  assert.equal(tes.esTrabajoSocial, true);
  assert.deepEqual(tes.requisitoIds, ['doctrina-social-iglesia']);
});

test('los 11 laboratorios y los 3 seminarios tienen correquisitos simetricos', () => {
  const mapa = new Map(todasLasAsignaturas().map((c) => [c.id, c]));

  const paresSeminarios = [
    ['hombre-frente-vida', 'seminario-padres'],
    ['etica-profesional', 'seminario-madurez'],
    ['doctrina-social-iglesia', 'seminario-vida-profesional'],
  ];

  const paresLaboratorios = [
    ['quimica', 'lab-quimica-1', 'CNLQ 1'],
    ['biologia', 'lab-biologia-1', 'CNBM 1'],
    ['quimica-organica', 'lab-quimica-organica', 'CNLQO 1'],
    ['microbiologia-ambiental', 'lab-microbiologia-ambiental', 'CNMA 1'],
    ['quimica-analitica-aplicada', 'lab-quimica-analitica-aplicada', 'CNLQA 1'],
    ['botanica', 'lab-botanica', 'CNLBO 1'],
    ['zoologia', 'lab-zoologia', 'CNLZ 1'],
    ['gestion-calidad-agua', 'lab-calidad-agua', 'CNCA 1'],
    ['fisica-1', 'lab-fisica-1', 'CNFS 1'],
    ['fisica-2', 'lab-fisica-2', 'CNFS 2'],
    ['topografia', 'taller-topografia-1', 'IGTT 1'],
  ];

  for (const [cursoId, seminarioId] of paresSeminarios) {
    assert.equal(mapa.get(cursoId).correquisitoId, seminarioId);
    assert.equal(mapa.get(seminarioId).correquisitoId, cursoId);
  }

  for (const [cursoId, labId, codigo] of paresLaboratorios) {
    const curso = mapa.get(cursoId);
    const lab = mapa.get(labId);
    assert.ok(lab, `falta laboratorio ${labId}`);
    assert.equal(lab.codigo, codigo);
    assert.equal(lab.esLaboratorio, true);
    assert.equal(lab.creditos, 0);
    assert.equal(lab.periodo, curso.periodo, `${labId} debe estar en el periodo de ${cursoId}`);
    assert.equal(curso.correquisitoId, labId);
    assert.equal(lab.correquisitoId, cursoId);
  }

  assert.equal(mapa.get('espanol').correquisitoId, '');
});

test('los requisitos previos conservan los anteriores y suman todos los requisitos del nuevo flujograma', () => {
  const mapa = new Map(todasLasAsignaturas().map((c) => [c.id, c]));

  const esperados = {
    'expresion-oral-escrita': ['espanol'],
    'pre-calculo': ['matematicas'],
    'microbiologia-ambiental': ['biologia'],
    'quimica-organica': ['quimica'],
    'hombre-frente-vida': ['filosofia'],
    'calculo-1': ['pre-calculo'],
    botanica: ['biologia'],
    'quimica-analitica-aplicada': ['quimica-organica'],
    'calculo-2': ['calculo-1'],
    zoologia: ['microbiologia-ambiental'],
    'ecologia-organizaciones-poblacion': ['botanica'],
    'gestion-calidad-agua': ['quimica-analitica-aplicada'],
    'estadistica-1': ['matematicas'],
    'fisica-1': ['matematicas'],
    'ecuaciones-diferenciales': ['calculo-2'],
    'gestion-calidad-aire': ['gestion-calidad-agua'],
    'metodos-tecnicas-investigacion': ['estadistica-1'],
    'principios-economia': ['estadistica-1'],
    'dibujo-tecnico': ['dibujo-1'],
    'gestion-calidad-suelo': ['gestion-calidad-aire'],
    'etica-profesional': ['hombre-frente-vida'],
    'electiva-2': [],
    'fisica-2': ['fisica-1'],
    topografia: ['dibujo-tecnico'],
    'economia-ambiental': ['principios-economia'],
    'ingenieria-hidraulica-ambiental': ['fisica-2'],
    'energia-ambiente': ['fisica-2'],
    'gestion-cuencas-hidrograficas': ['topografia'],
    'gestion-tratamiento-desechos-solidos': ['topografia'],
    hidrogeologia: ['ingenieria-hidraulica-ambiental'],
    'ingenieria-sanitaria-1': ['fisica-2'],
    'gestion-recursos-naturales': ['ecologia-organizaciones-poblacion'],
    'planeacion-administracion-ambiental': ['administracion'],
    'ingenieria-sanitaria-2': ['ingenieria-sanitaria-1'],
    'doctrina-social-iglesia': ['etica-profesional'],
    'control-estadistico-calidad': ['gestion-calidad-total'],
    'evaluacion-impacto-ambiental-1': ['legislacion-ambiental'],
    'gestion-riesgo-vulnerabilidad': ['sistemas-informacion-geografica', 'legislacion-ambiental'],
    'produccion-limpia': ['gestion-tratamiento-desechos-solidos'],
    'planeacion-diseno-modelo-calidad': ['control-estadistico-calidad'],
    'formulacion-evaluacion-proyectos': ['metodos-tecnicas-investigacion'],
    'evaluacion-impacto-ambiental-2': ['evaluacion-impacto-ambiental-1'],
    'remediacion-ambiental': ['gestion-riesgo-vulnerabilidad'],
    'gestion-ambiental-municipal': ['planeacion-administracion-ambiental'],
    'toxicologia-salud': ['manejo-contaminantes'],
  };

  for (const [id, reqIds] of Object.entries(esperados)) {
    assert.deepEqual(mapa.get(id).requisitoIds, reqIds, `requisitos incorrectos en ${id}`);
  }

  // Verifica codigos y distribucion horaria representativos del flujograma.
  assert.equal(mapa.get('espanol').codigo, 'ES-101');
  assert.equal(mapa.get('espanol').distribucionHoraria, '3-0');
  assert.equal(mapa.get('gestion-riesgo-vulnerabilidad').codigo, 'IA-348');
  assert.equal(mapa.get('gestion-riesgo-vulnerabilidad').distribucionHoraria, '2-1');
  assert.equal(mapa.get('formulacion-evaluacion-proyectos').codigo, 'IA-380');
  assert.equal(mapa.get('formulacion-evaluacion-proyectos').distribucionHoraria, '1-2');
});

test('getPageContext entrega planEstudio y marca la pagina activa en el menu', () => {
  const ctx = getPageContext('/pagina-03-plan-estudio.html');
  assert.equal(ctx.planEstudio.resumen.totalAsignaturas, 80);
  assert.equal(ctx.planEstudio.resumen.totalCreditos, 190);

  const actuales = ctx.menu.flatMap((g) => g.enlaces).filter((e) => e.actual);
  assert.deepEqual(
    actuales.map((e) => e.href),
    ['pagina-03-plan-estudio.html']
  );
});

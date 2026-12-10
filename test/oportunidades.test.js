import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  diasRestantes,
  elegirDestacadas,
  esFechaValida,
  filtrarOportunidades,
  normalizarBusqueda,
  prepararOportunidades,
  validarOportunidad,
} from '../src/js/oportunidades-logica.js';

const raiz = resolve(import.meta.dirname, '..');

const base = {
  id: 'practica-agua-1',
  titulo: 'Práctica en monitoreo de calidad del agua',
  organizacion: 'Organización de prueba',
  tipo: 'practica',
  area: 'agua',
  modalidad: 'presencial',
  lugar: 'Tegucigalpa',
  gratis: true,
  fechaLimite: '2026-12-20',
  enlace: 'https://example.org/convocatoria',
  tipoEnlace: 'web',
};

test('una oportunidad completa es valida', () => {
  assert.deepEqual(validarOportunidad(base), []);
});

test('se rechazan campos faltantes, opciones inventadas y enlaces inseguros', () => {
  const problemas = validarOportunidad({ ...base, titulo: ' ', tipo: 'toString', enlace: 'javascript:alert(1)' });
  assert.equal(problemas.length, 3);
});

test('las fechas imposibles no son validas', () => {
  assert.equal(esFechaValida('2026-02-30'), false);
  assert.equal(esFechaValida('20-12-2026'), false);
  assert.equal(esFechaValida('2026-12-31'), true);
});

test('se ocultan las vencidas, se descartan las invalidas y se ordenan por cierre', () => {
  const datos = {
    oportunidades: [
      { ...base, id: 'tarde', fechaLimite: '2026-12-30' },
      { ...base, id: 'vencida', fechaLimite: '2026-12-01' },
      { ...base, id: 'pronto', fechaLimite: '2026-12-08' },
      { ...base, id: 'pronto', fechaLimite: '2026-12-09' },
      { ...base, id: 'rota', gratis: 'si' },
    ],
  };
  const { vigentes, descartadas } = prepararOportunidades(datos, '2026-12-08');
  assert.deepEqual(vigentes.map((o) => o.id), ['pronto', 'tarde']);
  assert.deepEqual(descartadas.map((d) => d.id), ['pronto', 'rota']);
});

test('un archivo sin la lista de oportunidades da error', () => {
  assert.throws(() => prepararOportunidades({}, '2026-12-08'));
});

test('la busqueda ignora tildes, mayusculas y terminos de una letra', () => {
  const lista = [base, { ...base, id: 'otra', titulo: 'Jornada de reciclaje', tipo: 'voluntariado', area: 'residuos' }];
  assert.equal(filtrarOportunidades(lista, { busqueda: 'PRACTICA' }).length, 1);
  assert.equal(filtrarOportunidades(lista, { busqueda: 'residuos' }).length, 1); // nombre del area
  assert.equal(filtrarOportunidades(lista, { busqueda: 'a' }).length, 2);
  assert.equal(filtrarOportunidades(lista, { modalidad: 'remota' }).length, 0);
});

test('la busqueda se limpia y se recorta', () => {
  assert.equal(normalizarBusqueda('  Agua   Potable '), 'agua potable');
  assert.equal(normalizarBusqueda('x'.repeat(100)).length, 60);
});

test('los dias restantes cuentan desde hoy', () => {
  assert.equal(diasRestantes('2026-12-08', '2026-12-08'), 0);
  assert.equal(diasRestantes('2027-01-01', '2026-12-31'), 1);
});

test('las oportunidades cargadas a mano son validas', () => {
  const datos = JSON.parse(readFileSync(resolve(raiz, 'src/data/oportunidades-manuales.json'), 'utf8'));
  const { descartadas } = prepararOportunidades(datos, '2000-01-01');
  assert.deepEqual(descartadas, []);
});

test('elige 5 variadas: alterna actividades y plazas, y completa si un grupo no alcanza', () => {
  const crearUna = (id, tipo, fechaLimite) => ({ ...base, id, tipo, fechaLimite });
  const lista = [
    crearUna('e1', 'empleo', '2026-12-30'),
    crearUna('e2', 'empleo', '2026-12-20'),
    crearUna('e3', 'consultoria', '2026-12-25'),
    crearUna('c1', 'curso', '2027-01-10'),
    crearUna('k1', 'charla', '2026-12-18'),
    crearUna('e4', 'empleo', '2027-01-05'),
  ];
  assert.deepEqual(elegirDestacadas(lista, 5).map(({ id }) => id), ['k1', 'e2', 'c1', 'e3', 'e1']);
  assert.deepEqual(elegirDestacadas(lista.slice(0, 3), 5).map(({ id }) => id), ['e2', 'e3', 'e1']);
});

test('una actividad cargada a mano va antes que las de las fuentes automaticas', () => {
  const manual = { ...base, id: 'congreso', tipo: 'evento', fechaLimite: '2027-02-01' };
  const automatica = { ...base, id: 'curso', tipo: 'curso', fechaLimite: '2026-12-20', fuente: 'ReliefWeb (ONU)' };
  assert.equal(elegirDestacadas([automatica, manual], 1)[0].id, 'congreso');
});

test('filtra por area de trabajo', () => {
  const lista = [base, { ...base, id: 'sig-1', titulo: 'Especialista en SIG', area: 'sig' }];
  assert.deepEqual(filtrarOportunidades(lista, { area: 'sig' }).map(({ id }) => id), ['sig-1']);
  assert.equal(filtrarOportunidades(lista, { area: '' }).length, 2);
});

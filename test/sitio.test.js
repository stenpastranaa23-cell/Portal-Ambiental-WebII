import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import getPageContext from '../src/data/index.js';
import { menu, redes } from '../src/data/site.js';

const raiz = resolve(import.meta.dirname, '..');

test('cada enlace del menu apunta a una pagina que existe', () => {
  for (const { enlaces } of menu) {
    for (const { href } of enlaces) {
      assert.ok(existsSync(resolve(raiz, href)), `no existe ${href}`);
    }
  }
});

test('las imagenes del sitio existen en public/', () => {
  const imagenes = [getPageContext('/index.html').sitio.logo, ...redes.map((red) => red.icono)];
  for (const imagen of imagenes) {
    assert.ok(existsSync(resolve(raiz, 'public', imagen)), `no existe ${imagen}`);
  }
});

test('el menu marca solo la pagina actual', () => {
  const actuales = getPageContext('/pagina-06-blog.html')
    .menu.flatMap((grupo) => grupo.enlaces)
    .filter((enlace) => enlace.actual);

  assert.deepEqual(actuales.map((enlace) => enlace.href), ['pagina-06-blog.html']);
});

test('la portada de Inicio enlaza paginas e imagenes que existen', async () => {
  const { portada, eje, aliados, mapa, decano, laboratorio, guia } = await import('../src/data/inicio.js');
  for (const { href, imagen, miniatura } of portada.diapositivas) {
    assert.ok(existsSync(resolve(raiz, href)), `no existe ${href}`);
    assert.ok(existsSync(resolve(raiz, 'public', imagen)), `no existe ${imagen}`);
    assert.ok(existsSync(resolve(raiz, 'public', miniatura)), `no existe ${miniatura}`);
  }
  assert.ok(existsSync(resolve(raiz, laboratorio.href)), `no existe ${laboratorio.href}`);
  const otras = [
    ...eje.pilares.map((p) => p.foto),
    decano.fondo,
    decano.perfil,
    ...laboratorio.herramientas.map((h) => h.foto),
    guia.imagen,
    ...aliados.lista.map((a) => a.logo),
    ...mapa.sitios.map((s) => s.foto),
  ];
  for (const imagen of otras) {
    assert.ok(existsSync(resolve(raiz, 'public', imagen)), `no existe ${imagen}`);
  }
});

test('el indice de calidad del aire sigue los cortes de la EPA', async () => {
  const { calcularIca } = await import('../src/js/aire.js');
  assert.equal(calcularIca(0).ica, 0);
  assert.equal(calcularIca(4.71).ica, 26);
  assert.equal(calcularIca(9.0).ica, 50);
  assert.equal(calcularIca(12).ica, 56);
  assert.equal(calcularIca(35.4).ica, 100);
  assert.equal(calcularIca(40).nombre, 'Dañina para grupos sensibles');
});

test('la seccion de cada mensaje de la guia existe en Inicio', async () => {
  const { readFileSync } = await import('node:fs');
  const { guia } = await import('../src/data/inicio.js');
  const html = readFileSync(resolve(raiz, 'index.html'), 'utf8');
  for (const { seccion } of guia.mensajes) {
    assert.ok(html.includes(`<section class="${seccion}`), `falta la seccion ${seccion}`);
  }
});

test('cada dato de Honduras del eje tiene cifra, texto y fuente con enlace', async () => {
  const { eje } = await import('../src/data/inicio.js');
  for (const pilar of eje.pilares) {
    assert.ok(pilar.datos.length >= 2, `${pilar.nombre} necesita al menos dos datos`);
    for (const dato of pilar.datos) {
      assert.ok(dato.cifra && dato.texto && dato.fuente, `dato incompleto en ${pilar.nombre}`);
      assert.match(dato.enlace, /^https:\/\//, `enlace sin https en ${pilar.nombre}`);
    }
  }
});

test('cada parada del recorrido de Kai tiene texto, y lugar y fuente cuando cuenta un dato', async () => {
  const { kai } = await import('../src/data/simulaciones.js');
  assert.ok(kai.paradas.length >= 3);
  kai.paradas.forEach((parada, i) => {
    assert.ok(parada.titulo && parada.texto, `parada ${i + 1} sin texto`);
    if (i > 0) {
      assert.equal(parada.lugar.length, 2, `parada ${i + 1} sin lugar`);
      assert.equal(parada.vista.length, 3, `parada ${i + 1} sin vista`);
    }
    if (parada.fuente) assert.match(parada.fuente.enlace, /^https:\/\//);
  });
  assert.ok(kai.paradas.at(-1).final, 'la ultima parada debe ser la final');
});

test('texto legible sobre cada color del ICA', async () => {
  const { textoSobre } = await import('../src/js/aire.js');
  assert.equal(textoSobre('#e3c51b'), '#10210f');
  assert.equal(textoSobre('#9b4fb0'), '#ffffff');
});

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
  const { portada, eje, aliados, mapa } = await import('../src/data/inicio.js');
  for (const { href, imagen } of portada.diapositivas) {
    assert.ok(existsSync(resolve(raiz, href)), `no existe ${href}`);
    assert.ok(existsSync(resolve(raiz, 'public', imagen)), `no existe ${imagen}`);
  }
  const otras = [eje.fondo, ...aliados.lista.map((a) => a.logo), ...mapa.sitios.map((s) => s.foto)];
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

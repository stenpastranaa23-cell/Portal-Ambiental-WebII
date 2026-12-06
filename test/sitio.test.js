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

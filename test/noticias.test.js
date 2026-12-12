import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esAmbiental, leerFecha, parsearRss, prepararNoticias, resumir } from '../src/js/noticias-logica.js';

const rss = `<?xml version="1.0"?><rss><channel><title>Medio</title>
<item>
  <title><![CDATA[Récord de calor en noviembre]]></title>
  <link>https://medio.example/calor</link>
  <pubDate>Tue, 08 Dec 2026 10:00:00 +0000</pubDate>
  <description><![CDATA[<p>El mes fue el m&aacute;s c&aacute;lido.</p> La entrada Récord apareció primero en Medio.]]></description>
  <media:content url="https://medio.example/calor.jpg" medium="image" />
</item>
<item>
  <title>Incendio forestal en La Tigra</title>
  <link>https://medio.example/tigra</link>
  <pubDate>07 Dic 2026 14:00:38 +0000</pubDate>
  <description>Bomberos controlan el fuego.</description>
  <enclosure url="https://medio.example/tigra.jpg" type="image/jpeg" length="1" />
</item>
<item>
  <title>Nvidia reduce el salario de su director</title>
  <link>https://medio.example/nvidia</link>
  <pubDate>Tue, 08 Dec 2026 09:00:00 +0000</pubDate>
  <description>Economía.</description>
</item>
</channel></rss>`;

const ahora = new Date('2026-12-09T12:00:00Z');

test('lee titular, enlace, fecha, resumen e imagen del RSS', () => {
  const [calor, tigra] = parsearRss(rss);
  assert.equal(calor.titulo, 'Récord de calor en noviembre');
  assert.equal(calor.imagen, 'https://medio.example/calor.jpg');
  assert.equal(tigra.imagen, 'https://medio.example/tigra.jpg');
  assert.match(calor.descripcion, /más cálido/);
});

test('entiende fechas con el mes en espanol', () => {
  assert.equal(leerFecha('07 Dic 2026 14:00:38 +0000').toISOString(), '2026-12-07T14:00:38.000Z');
  assert.equal(leerFecha('02 Ene 2027 08:00:00 +0000').getUTCMonth(), 0);
});

test('en medios generales solo pasan los titulares ambientales', () => {
  assert.ok(esAmbiental({ titulo: 'Incendio forestal en La Tigra' }));
  assert.ok(esAmbiental({ titulo: 'Crece el río Choluteca tras las lluvias' }));
  assert.ok(!esAmbiental({ titulo: 'Nvidia reduce el salario de su director' })); // "salario" no es "rio"
  assert.ok(!esAmbiental({ titulo: 'Mejora el clima de negocios en el país' }));
});

test('los medios locales cuentan como Honduras; los demas, si mencionan al pais', () => {
  const publicaciones = parsearRss(rss);
  const local = prepararNoticias([{ fuente: { nombre: 'Local', filtrar: true, local: true }, publicaciones }], ahora);
  assert.deepEqual(local.map((noticia) => noticia.titulo), ['Incendio forestal en La Tigra']);
  assert.equal(local[0].ambito, 'honduras');

  const mundo = prepararNoticias([{ fuente: { nombre: 'Mundo' }, publicaciones }], ahora);
  assert.equal(mundo.find((noticia) => noticia.titulo.startsWith('Incendio')).ambito, 'honduras'); // menciona La Tigra
  assert.equal(mundo.find((noticia) => noticia.titulo.startsWith('Récord')).ambito, 'mundial');
});

test('quita repetidas, viejas y sin enlace, y ordena de la mas nueva a la mas vieja', () => {
  const base = { titulo: 'Nota del bosque', descripcion: '', imagen: null };
  const publicaciones = [
    { ...base, enlace: 'https://a.example/1', publicado: '2026-12-01T00:00:00Z' },
    { ...base, enlace: 'https://a.example/1?utm=x', publicado: '2026-12-01T00:00:00Z' },
    { ...base, enlace: 'https://a.example/2', publicado: '2026-12-08T00:00:00Z' },
    { ...base, enlace: 'https://a.example/3', publicado: '2025-01-01T00:00:00Z' },
    { ...base, enlace: '', publicado: '2026-12-08T00:00:00Z' },
  ];
  const lista = prepararNoticias([{ fuente: { nombre: 'A' }, publicaciones }], ahora);
  assert.deepEqual(lista.map((noticia) => noticia.enlace), ['https://a.example/2', 'https://a.example/1']);
});

test('reparte la lista entre Honduras y el mundo', () => {
  const nota = (n, lugar) => ({ titulo: `Nota ${n} ${lugar}`, enlace: `https://a.example/${lugar}${n}`, descripcion: '', imagen: null, publicado: `2026-12-0${1 + (n % 8)}T00:00:00Z` });
  const honduras = Array.from({ length: 10 }, (_, n) => nota(n, 'Honduras'));
  const mundo = Array.from({ length: 10 }, (_, n) => nota(n, 'Chile'));
  const lista = prepararNoticias([
    { fuente: { nombre: 'H' }, publicaciones: honduras },
    { fuente: { nombre: 'M' }, publicaciones: mundo },
  ], ahora, { total: 8, porFuenteMax: 10 });
  assert.equal(lista.filter((noticia) => noticia.ambito === 'honduras').length, 4);
  assert.equal(lista.length, 8);
});

test('el resumen se corta en una palabra y sin la cola del medio', () => {
  assert.equal(resumir('Texto corto. La entrada X apareció primero en Y.'), 'Texto corto.');
  const largo = resumir('palabra '.repeat(60), 50);
  assert.ok(largo.length <= 51 && largo.endsWith('…'));
});

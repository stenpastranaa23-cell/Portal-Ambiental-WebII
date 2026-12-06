# Portal Ingeniería Ambiental UNICAH · base

Base del portal web de la Facultad de Ingeniería Ambiental de la UNICAH. Cada pieza se escribe una sola vez: el menú, el pie y la pantalla de carga son componentes compartidos por las 9 páginas.

## Cómo está hecho

Vite (varias páginas) + Handlebars (componentes) + Less (estilos) + GitHub Actions (publicación).

```
index.html, pagina-02…09.html   una página = un archivo que usa el Layout
public/img/                     imágenes (se sirven tal cual, sin duplicados)
src/components/                 Layout, Header (menú), Footer, Loader  (.hbs)
src/data/site.js                menú, redes y datos del sitio, en un solo lugar
src/data/index.js               entrega esos datos a cada página
src/less/                       variables, globales y un archivo por componente
src/js/                         main.js (entrada), menu.js, loader.js
test/                           pruebas con node:test
.github/                        publicación en Pages y plantilla de pull request
```

## Comandos

```
npm install       instala las dependencias
npm run dev       servidor local con recarga
npm test          pruebas
npm run build     genera dist/
npm run preview   ve el resultado de dist/
```

## Cómo se trabaja

**Página nueva.** Crear `pagina-xx.html` en la raíz con este contenido y agregar su enlace en `src/data/site.js`:

```hbs
{{#> Layout titulo="Mi página"}}
  <section>…contenido…</section>
{{/Layout}}
```

**Cambiar el menú, las redes o el logo.** Editar solo `src/data/site.js`; cambia en las 9 páginas.

**Estilos.** Colores y fuentes en `src/less/variables.less`. Cada componente tiene su archivo en `src/less/components/` y se importa en `style.less`.

**JavaScript de una página.** Crear un archivo en `src/js/`, exportar una función `iniciar…` y llamarla desde `main.js`; debe salir sin hacer nada si la página no tiene su contenido.

## Flujo de Git

Se trabaja en una rama por cambio (`iniciales/tipo/descripcion`, por ejemplo `SNPA/feat/mapa`) creada desde `dev`. Antes de subir, `git rebase main`. El cambio entra por pull request, con la plantilla de `.github/pull_request_template.md`, y lo une el responsable técnico después de revisarlo. Los lanzamientos salen de una rama `release/AAAAMMDD_n` hacia `main`.

## Publicación

Cada push a `main` ejecuta las pruebas, compila y publica en GitHub Pages. En los pull requests se ejecutan las pruebas y la compilación, sin publicar. Requiere activar **Settings → Pages → Source: GitHub Actions**.

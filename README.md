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
npm run datos           actualiza oportunidades e Instagram (corre solo antes de dev y build)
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

## Laboratorio de Áreas Ambientales (página 06)

Cinco simuladores educativos (agua, SIG, energías renovables, suelos y biodiversidad), tarjetas «¿Sabías qué?», las últimas publicaciones de Instagram y las oportunidades del área. Los modelos de los simuladores están en `src/js/laboratorio/modelos.js` con sus fuentes y se prueban en `test/laboratorio.test.js`.

### Instagram

`scripts/generar-instagram.js` trae las últimas publicaciones con la API oficial de Instagram y descarga sus imágenes a `public/data/`. Necesita el secreto `INSTAGRAM_TOKEN` (token de larga duración de la cuenta profesional, generado por quien administra la cuenta en el panel de desarrolladores de Meta; se renueva cada 60 días). Sin token, la sección muestra solo el enlace al perfil.

### Oportunidades

La página de oportunidades se llena sola. `scripts/generar-oportunidades.js` lee el canal RSS de la categoría ambiental de [Empleos.hn](https://empleos.hn/) (Red de Desarrollo Sostenible de Honduras), deja solo los puestos del perfil ambiental, quita los vencidos y escribe `public/data/oportunidades.json`. Ese archivo no se sube a Git: se genera al compilar.

- **Agregar una oportunidad a mano** (por ejemplo, una que envía la Facultad): añadirla en `src/data/oportunidades-manuales.json`. Campos obligatorios: `id`, `titulo`, `organizacion`, `tipo`, `area`, `modalidad`, `lugar`, `gratis`, `fechaLimite` (AAAA-MM-DD), `enlace` (https) y `tipoEnlace`. Los valores permitidos están en `src/js/oportunidades-logica.js`. `npm test` avisa si falta algo.
- **Ajustar qué cuenta como ambiental:** listas de palabras al inicio de `scripts/fuentes/empleos-hn.js`.
- **Agregar otra fuente:** crear un archivo en `scripts/fuentes/` que devuelva oportunidades con el mismo formato y sumarlo en `generar-oportunidades.js`.
- Si una fuente no responde, el script avisa y sigue: la compilación nunca se detiene por eso.

## Flujo de Git

Se trabaja en una rama por cambio (`iniciales/tipo/descripcion`, por ejemplo `SNPA/feat/mapa`) creada desde `dev`. Antes de subir, `git rebase main`. El cambio entra por pull request, con la plantilla de `.github/pull_request_template.md`, y lo une el responsable técnico después de revisarlo. Los lanzamientos salen de una rama `release/AAAAMMDD_n` hacia `main`.

## Publicación

Cada push a `main` ejecuta las pruebas, compila y publica en GitHub Pages. Además se vuelve a publicar cada hora para traer lo último de Instagram y las oportunidades nuevas, y se puede publicar a mano desde la pestaña **Actions → Run workflow**. En los pull requests se ejecutan las pruebas y la compilación, sin publicar. Requiere activar **Settings → Pages → Source: GitHub Actions**.

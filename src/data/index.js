import { sitio, menu, redes } from './site.js';
import { carrera } from './carrera.js';
import { vidaEstudiantil } from './vida-estudiantil.js';

// Datos propios de cada pagina, por nombre de archivo.
const datosPorPagina = {
  'pagina-02-carrera.html': { carrera },
  'pagina-04-vida-estudiantil.html': { vidaEstudiantil },
};

// Vite llama a esta funcion por cada pagina (pagePath: "/index.html").
// Devuelve lo que las plantillas Handlebars pueden usar.
const getPageContext = (pagePath) => {
  const archivo = pagePath.replace(/^\//, '');

  return {
    ...datosPorPagina[archivo],
    sitio,
    redes,
    menu: menu.map((grupo) => ({
      ...grupo,
      enlaces: grupo.enlaces.map((enlace) => ({
        ...enlace,
        actual: enlace.href === archivo,
      })),
    })),
  };
};

export default getPageContext;

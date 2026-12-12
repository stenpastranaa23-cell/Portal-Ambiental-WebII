import { sitio, menu, redes } from './site.js';
import { apoyos, acciones } from './sumate.js';
import { preguntas } from './preguntas.js';
import { planEstudio } from './plan-estudio.js';
import { galeria } from './galeria.js';
import * as blog from './blog.js';

// Vite llama a esta funcion por cada pagina (pagePath: "/index.html").
// Devuelve lo que las plantillas Handlebars pueden usar.
const getPageContext = (pagePath) => {
  const archivo = pagePath.replace(/^\//, '');

  return {
    sitio,
    redes,
    apoyos,
    acciones,
    preguntas,
    planEstudio,
    galeria,
    blog,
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

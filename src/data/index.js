import { sitio, menu, redes } from './site.js';
import { apoyos, acciones } from './sumate.js';
import { preguntas } from './preguntas.js';
import { planEstudio } from './plan-estudio.js';
import { galeria } from './galeria.js';
import * as blog from './blog.js';
import * as inicio from './inicio.js';
import * as simulaciones from './simulaciones.js';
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
    apoyos,
    acciones,
    preguntas,
    planEstudio,
    galeria,
    blog,
    inicio: {
      ...inicio,
      // El mapa lee sus datos de este atributo (ver src/js/mapa.js).
      mapaJson: JSON.stringify({ ...inicio.mapa, tipos: inicio.tiposVisita }),
    },
    simulaciones,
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

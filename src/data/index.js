import { sitio, menu, redes } from './site.js';
import * as inicio from './inicio.js';
import * as simulaciones from './simulaciones.js';

// Vite llama a esta funcion por cada pagina (pagePath: "/index.html").
// Devuelve lo que las plantillas Handlebars pueden usar.
const getPageContext = (pagePath) => {
  const archivo = pagePath.replace(/^\//, '');

  return {
    sitio,
    redes,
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

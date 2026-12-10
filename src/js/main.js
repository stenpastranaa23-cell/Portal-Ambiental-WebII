// Punto de entrada: lo cargan todas las paginas desde Layout.hbs.
// El codigo propio de cada pagina se importa aqui y se activa solo si encuentra su contenido.

import { iniciarCarga } from './loader.js';
import { iniciarMenu } from './menu.js';
import { iniciarLaboratorio } from './laboratorio/index.js';
import { iniciarDatosCuriosos } from './datos-curiosos.js';
import { iniciarInstagram } from './instagram.js';
import { iniciarOportunidades } from './oportunidades.js';
import { iniciarCalendario } from './calendario.js';
import { iniciarNoticias } from './noticias.js';
import { iniciarSecciones } from './secciones.js';

iniciarCarga();
iniciarMenu();
iniciarLaboratorio();
iniciarDatosCuriosos();
iniciarInstagram();
iniciarOportunidades();
iniciarCalendario();
iniciarNoticias();
iniciarSecciones();

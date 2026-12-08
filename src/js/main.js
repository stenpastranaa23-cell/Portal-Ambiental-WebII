// Punto de entrada: lo cargan todas las paginas desde Layout.hbs.
// El codigo propio de cada pagina se importa aqui y se activa solo si encuentra su contenido.

import { iniciarCarga } from './loader.js';
import { iniciarMenu } from './menu.js';
import { iniciarPlanEstudio } from './plan-estudio.js';

iniciarCarga();
iniciarMenu();
iniciarPlanEstudio();

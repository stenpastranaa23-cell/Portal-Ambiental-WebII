// Punto de entrada: lo cargan todas las paginas desde Layout.hbs.
// El codigo propio de cada pagina se importa aqui y se activa solo si encuentra su contenido.

import { iniciarCarga } from './loader.js';
import { iniciarMenu } from './menu.js';
import { iniciarRevelar } from './revelar.js';
import { iniciarParallax } from './parallax.js';
import { iniciarAcordeon } from './acordeon.js';

iniciarCarga();
iniciarMenu();
iniciarRevelar();
iniciarParallax();
iniciarAcordeon();

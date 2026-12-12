// Punto de entrada: lo cargan todas las paginas desde Layout.hbs.
// El codigo propio de cada pagina se importa aqui y se activa solo si encuentra su contenido.

import { iniciarCarga } from './loader.js';
import { iniciarMenu } from './menu.js';
import { iniciarPlanEstudio } from './plan-estudio.js';
import { iniciarGaleria } from './galeria.js';
import { iniciarMapaContacto } from './contacto-mapa.js';
import { iniciarFotosContacto } from './contacto-fotos.js';
import { iniciarLaboratorio } from './laboratorio/index.js';
import { iniciarOportunidades } from './oportunidades.js';
import { iniciarCalendario } from './calendario.js';
import { iniciarNoticias } from './noticias.js';
import { iniciarSecciones } from './secciones.js';

iniciarCarga();
iniciarMenu();
iniciarPlanEstudio();
iniciarGaleria();
iniciarMapaContacto();
iniciarFotosContacto();
iniciarLaboratorio();
iniciarOportunidades();
iniciarCalendario();
iniciarNoticias();
iniciarSecciones();

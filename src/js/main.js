// Punto de entrada: lo cargan todas las paginas desde Layout.hbs.
// Aqui solo va lo que comparten todas (pantalla de carga, menu, animaciones de entrada).
// El codigo propio de cada pagina se descarga aparte y solo si la pagina lo usa, para que
// ninguna pagina baje JavaScript que no ocupa.

import { iniciarCarga } from './loader.js';
import { iniciarMenu } from './menu.js';
import { iniciarRevelar } from './revelar.js';
import { iniciarPlanEstudio } from './plan-estudio.js';
import { iniciarGaleria } from './galeria.js';
import { iniciarMapaContacto } from './contacto-mapa.js';
import { iniciarFotosContacto } from './contacto-fotos.js';
import { iniciarLaboratorio } from './laboratorio/index.js';
import { iniciarOportunidades } from './oportunidades.js';
import { iniciarCalendario } from './calendario.js';
import { iniciarNoticias } from './noticias.js';
import { iniciarSecciones } from './secciones.js';
import { iniciarRevelarCarrera } from './revelar-carrera.js';
import { iniciarParallax } from './parallax.js';
import { iniciarAcordeon } from './acordeon.js';

// Las animaciones de entrada solo ocultan contenido si el JavaScript esta activo.
document.documentElement.classList.add('con-js');

iniciarCarga();
iniciarMenu();
iniciarRevelar();
iniciarPlanEstudio();
iniciarGaleria();
iniciarMapaContacto();
iniciarFotosContacto();
iniciarLaboratorio();
iniciarOportunidades();
iniciarCalendario();
iniciarNoticias();
iniciarSecciones();
iniciarRevelarCarrera();
iniciarParallax();
iniciarAcordeon();

// Ejecuta "cargar" cuando el elemento se acerca a la pantalla (o de una vez si el navegador
// no tiene IntersectionObserver).
function alAcercarse(elemento, cargar, margen = '400px') {
  if (!('IntersectionObserver' in window)) {
    cargar();
    return;
  }
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return;
      observador.disconnect();
      cargar();
    },
    { rootMargin: `${margen} 0px` }
  );
  observador.observe(elemento);
}

// Inicio: carrusel, contadores e Instagram.
if (document.querySelector('.portada')) {
  import('./inicio.js').then(({ iniciarInicio }) => iniciarInicio());
}

// Inicio: Kai, la tortuga guia.
if (document.getElementById('guia')) {
  import('./guia.js').then(({ iniciarGuia }) => iniciarGuia());
}

// Inicio: mapa "Donde hemos estado" (Leaflet). Se baja solo al acercarse al mapa.
const mapa = document.getElementById('mapa');
if (mapa) {
  alAcercarse(mapa, () => import('./mapa.js').then(({ iniciarMapa }) => iniciarMapa()), '600px');
}

// Simulaciones: mapa 3D (MapLibre), derrame y calidad del aire.
if (document.getElementById('consola')) {
  import('./aire.js').then(({ iniciarAire }) => iniciarAire());
  import('./centro.js').then(({ iniciarCentro }) => iniciarCentro());
}

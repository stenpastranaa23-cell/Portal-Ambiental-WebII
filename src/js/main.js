// Punto de entrada: lo cargan todas las paginas desde Layout.hbs.
// El codigo propio de cada pagina se importa aqui y se activa solo si encuentra su contenido.

import { iniciarCarga } from './loader.js';
import { iniciarMenu } from './menu.js';
import { iniciarRevelar } from './revelar.js';
import { iniciarInicio } from './inicio.js';
import { iniciarMapa } from './mapa.js';
import { iniciarAire } from './aire.js';
import { iniciarGuia } from './guia.js';

// Las animaciones de entrada solo ocultan contenido si el JavaScript esta activo.
document.documentElement.classList.add('con-js');

iniciarCarga();
iniciarMenu();
iniciarRevelar();
iniciarInicio();
iniciarMapa();
iniciarAire();
iniciarGuia();

// El centro de modelacion 3D (MapLibre) pesa: se descarga solo cuando se acerca a la pantalla.
const centroMapa = document.getElementById('centro-mapa');
if (centroMapa) {
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      observador.disconnect();
      import('./centro.js').then(({ iniciarCentro }) => iniciarCentro());
    },
    { rootMargin: '600px 0px' }
  );
  observador.observe(centroMapa);
}

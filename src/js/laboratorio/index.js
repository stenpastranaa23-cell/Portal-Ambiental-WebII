// Laboratorio de Areas Ambientales: estaciones en tarjetas que se expanden (una siempre abierta).
// Cada tarjeta tiene su video de fondo (fondo.js); solo corre el de la abierta. Al abrirla se arma su
// simulador a partir de su <template id="sim-...">; el simulador manda la escena con el evento
// "lab:escena" y el video de la tarjeta cambia.

import { crearFondo } from './fondo.js';
import { iniciarPortada } from './portada.js';
import { iniciarAgua } from './agua.js';
import { iniciarSig } from './sig.js';
import { iniciarEnergia } from './energia.js';
import { iniciarSuelos } from './suelos.js';
import { iniciarBiodiversidad } from './biodiversidad.js';

const SIMULADORES = {
  agua: iniciarAgua,
  sig: iniciarSig,
  energia: iniciarEnergia,
  suelos: iniciarSuelos,
  biodiversidad: iniciarBiodiversidad,
};

function montarSimulador(banda) {
  const contenedor = banda.querySelector('[data-simulador]');
  if (!contenedor || contenedor.childElementCount > 0) return;

  const id = contenedor.dataset.simulador;
  const plantilla = document.getElementById(`sim-${id}`);
  const iniciar = SIMULADORES[id];

  try {
    if (!plantilla || !iniciar) throw new Error(`no existe el simulador "${id}"`);
    contenedor.append(plantilla.content.cloneNode(true));
    iniciar(contenedor);
  } catch (error) {
    console.error('No se pudo iniciar el simulador:', error);
    contenedor.replaceChildren();
    const aviso = document.createElement('p');
    aviso.className = 'simulador__error';
    aviso.textContent = 'No pudimos cargar esta simulación. Prueba recargando la página.';
    contenedor.append(aviso);
  }
}

export function iniciarLaboratorio() {
  const laboratorio = document.getElementById('laboratorio');
  if (!laboratorio) return;

  const bandas = [...laboratorio.querySelectorAll('.banda')];
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const celular = window.matchMedia('(max-width: 767px)');
  const fondos = new Map();

  // Siempre hay una estacion abierta: al elegir otra, la anterior vuelve a ser una tarjeta angosta.
  function abrir(banda, { desplazar = true } = {}) {
    if (banda.classList.contains('banda--abierta')) return;
    for (const otra of bandas) {
      if (otra === banda || !otra.classList.contains('banda--abierta')) continue;
      otra.classList.remove('banda--abierta');
      otra.querySelector('.banda__boton').setAttribute('aria-expanded', 'false');
      otra.querySelector('.banda__contenido').hidden = true;
      fondos.get(otra).activar(false);
    }
    montarSimulador(banda);
    banda.querySelector('.banda__contenido').hidden = false;
    banda.querySelector('.banda__boton').setAttribute('aria-expanded', 'true');
    banda.classList.add('banda--abierta');
    fondos.get(banda).activar(true);
    banda.querySelector('.banda__contenido').focus({ preventScroll: true });
    // En celular las estaciones estan apiladas: se lleva la abierta al inicio de la pantalla.
    if (desplazar && celular.matches) {
      banda.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  iniciarPortada();

  for (const banda of bandas) {
    const fondo = crearFondo(banda, banda.dataset.area);
    fondos.set(banda, fondo);
    banda.querySelector('.banda__contenido').tabIndex = -1;
    banda.addEventListener('lab:escena', (evento) => fondo.aplicar(evento.detail));
    banda.querySelector('.banda__boton').addEventListener('click', () => abrir(banda));
  }

  // De entrada se ve el laboratorio de la primera estacion (sin mover la pagina ni el foco).
  if (bandas.length) {
    const primera = bandas[0];
    montarSimulador(primera);
    primera.querySelector('.banda__contenido').hidden = false;
    primera.querySelector('.banda__boton').setAttribute('aria-expanded', 'true');
    primera.classList.add('banda--abierta');
    fondos.get(primera).activar(true);
  }
}

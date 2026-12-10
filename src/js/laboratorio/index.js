// Laboratorio de Areas Ambientales: franjas de cine apiladas que se despliegan.
// Cada franja tiene su video de fondo (fondo.js) desde el inicio. Al abrirla se arma su simulador
// a partir de su <template id="sim-...">; el simulador manda la escena con el evento "lab:escena"
// y el video de la franja cambia. Solo hay una franja abierta a la vez.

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
const DURACION = 900; // igual que la transicion de altura en laboratorio.less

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
  const esperas = new WeakMap();

  // La altura se anima de la medida actual a la nueva; al terminar se deja en "auto" (abierta)
  // para que siga al contenido si este cambia de tamano.
  function animarAltura(banda, hasta, alTerminar) {
    window.clearTimeout(esperas.get(banda));
    banda.style.height = `${banda.getBoundingClientRect().height}px`;
    banda.getBoundingClientRect(); // fija la altura de partida antes de cambiarla
    banda.style.height = hasta;
    esperas.set(banda, window.setTimeout(alTerminar, sinMovimiento.matches ? 0 : DURACION));
  }

  function cerrar(banda, { devolverFoco = false } = {}) {
    if (!banda.classList.contains('banda--abierta')) return;
    const boton = banda.querySelector('.banda__boton');
    const contenido = banda.querySelector('.banda__contenido');
    boton.setAttribute('aria-expanded', 'false');
    banda.classList.remove('banda--abierta');
    animarAltura(banda, '', () => {
      contenido.hidden = true;
      banda.style.height = '';
    });
    if (devolverFoco) boton.focus();
  }

  function abrir(banda) {
    // Si otra estaba abierta, se espera a que se cierre para que la pagina no salte al desplazar.
    const habiaOtra = bandas.some((otra) => otra !== banda && otra.classList.contains('banda--abierta'));
    bandas.filter((otra) => otra !== banda).forEach((otra) => cerrar(otra));
    const boton = banda.querySelector('.banda__boton');
    const contenido = banda.querySelector('.banda__contenido');
    montarSimulador(banda);
    contenido.hidden = false;
    boton.setAttribute('aria-expanded', 'true');
    banda.classList.add('banda--abierta');
    animarAltura(banda, `${contenido.scrollHeight}px`, () => {
      banda.style.height = 'auto';
    });
    banda.querySelector('.banda__cerrar').focus({ preventScroll: true });
    const espera = sinMovimiento.matches ? 0 : habiaOtra ? DURACION : 150;
    window.setTimeout(() => banda.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'start' }), espera);
  }

  iniciarPortada();

  for (const banda of bandas) {
    const fondo = crearFondo(banda, banda.dataset.area);
    banda.addEventListener('lab:escena', (evento) => fondo.aplicar(evento.detail));
    banda.querySelector('.banda__boton').addEventListener('click', () => abrir(banda));
    banda.querySelector('.banda__cerrar').addEventListener('click', () => cerrar(banda, { devolverFoco: true }));
    banda.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') cerrar(banda, { devolverFoco: true });
    });
  }
}

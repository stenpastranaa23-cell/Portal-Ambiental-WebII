// Visor de capas de una cuenca (area Cartografia y SIG): las capas se ven encima del video.

import { escenaSig } from './escenas.js';
import { enviarEscena } from './fondo.js';

const ANCHO_MAPA = 500;
const ALTO_MAPA = 340;

export function iniciarSig(contenedor) {
  const capas = contenedor.querySelectorAll('[data-capa]');
  const interruptores = contenedor.querySelectorAll('.interruptor input');
  const puntos = contenedor.querySelectorAll('.mapa-sig__punto');
  const nombre = contenedor.querySelector('.mapa-sig__nombre');
  const detalle = contenedor.querySelector('.mapa-sig__detalle');

  function mostrarCapas() {
    for (const interruptor of interruptores) {
      for (const capa of capas) {
        if (capa.dataset.capa === interruptor.name) capa.classList.toggle('capa--oculta', !interruptor.checked);
      }
    }
    enviarEscena(contenedor, escenaSig([...interruptores].filter((interruptor) => interruptor.checked).length));
  }

  for (const punto of puntos) {
    // Los puntos se ubican sobre el esquema en porcentaje, para que sigan en su lugar al cambiar de tamano.
    punto.style.left = `${(Number(punto.dataset.x) / ANCHO_MAPA) * 100}%`;
    punto.style.top = `${(Number(punto.dataset.y) / ALTO_MAPA) * 100}%`;

    punto.addEventListener('click', () => {
      puntos.forEach((otro) => otro.classList.toggle('mapa-sig__punto--activo', otro === punto));
      nombre.textContent = punto.dataset.nombre;
      detalle.textContent = punto.dataset.detalle;
    });
  }

  interruptores.forEach((interruptor) => interruptor.addEventListener('change', mostrarCapas));
  mostrarCapas();
}

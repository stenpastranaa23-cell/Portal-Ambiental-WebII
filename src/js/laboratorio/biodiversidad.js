// Explorador de bioindicadores (area Biodiversidad y fauna).

import { calidadPorBioindicadores } from './modelos.js';
import { escenaBiodiversidad } from './escenas.js';
import { enviarEscena } from './fondo.js';

const MENSAJES = {
  buena: { chip: 'Agua limpia', texto: 'Hay organismos muy sensibles: el río está bien oxigenado y sano.' },
  regular: { chip: 'Alterada', texto: 'Faltan los más sensibles: el río tiene algo de contaminación.' },
  mala: { chip: 'Contaminada', texto: 'Solo sobreviven los tolerantes: hay mucha materia orgánica y poco oxígeno.' },
};

export function iniciarBiodiversidad(contenedor) {
  const formulario = contenedor.querySelector('form');
  const relleno = contenedor.querySelector('.medidor__relleno');
  const chip = contenedor.querySelector('.estado__chip');
  const texto = contenedor.querySelector('.estado__texto');

  function actualizar() {
    const marcadas = [...formulario.querySelectorAll('input[name="especie"]:checked')].map((casilla) => casilla.value);
    const resultado = calidadPorBioindicadores(marcadas);
    enviarEscena(contenedor, escenaBiodiversidad(resultado ? resultado.puntaje : null));

    if (!resultado) {
      formulario.elements.puntaje.value = '—';
      relleno.style.width = '0%';
      chip.textContent = '';
      chip.removeAttribute('data-estado');
      texto.textContent = 'Marca al menos un organismo.';
      return;
    }

    const estados = { buena: 'optimo', regular: 'estres', mala: 'critico' };
    formulario.elements.puntaje.value = resultado.puntaje.toFixed(1);
    relleno.style.width = `${resultado.puntaje * 10}%`;
    relleno.dataset.estado = estados[resultado.estado];
    chip.dataset.estado = estados[resultado.estado];
    chip.textContent = MENSAJES[resultado.estado].chip;
    texto.textContent = MENSAJES[resultado.estado].texto;
  }

  formulario.addEventListener('change', actualizar);
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  // El reset desmarca despues de este evento: se espera un instante para recalcular.
  formulario.addEventListener('reset', () => window.setTimeout(actualizar));
  actualizar();
}

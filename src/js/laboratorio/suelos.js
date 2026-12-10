// Comparador de infiltracion y erosion (area Suelos).

import { COBERTURAS, balanceSuelo, leerNumero } from './modelos.js';
import { escenaSuelos } from './escenas.js';
import { enviarEscena } from './fondo.js';

function mensaje(cobertura, sedimento) {
  if (cobertura === 'bosque') return 'Las raíces y la hojarasca frenan el agua: casi toda recarga el suelo y los acuíferos.';
  if (sedimento < 10) return 'Parte del agua corre y arrastra tierra fértil. Las barreras vivas y la siembra en curvas ayudan.';
  return 'El agua corre sin freno: arrastra suelo, ensucia los ríos y aumenta el riesgo de inundación.';
}

export function iniciarSuelos(contenedor) {
  const formulario = contenedor.querySelector('form');
  const infiltra = contenedor.querySelector('.barra__relleno--infiltra');
  const escurre = contenedor.querySelector('.barra__relleno--escurre');
  const texto = contenedor.querySelector('.estado__texto');

  function actualizar() {
    const elegida = formulario.elements.cobertura.value;
    const cobertura = Object.hasOwn(COBERTURAS, elegida) ? elegida : 'bosque';
    const lluvia = leerNumero(formulario.elements.lluvia.value, 10, 100);
    const balance = balanceSuelo(cobertura, lluvia);

    formulario.elements.lluviaValor.value = lluvia;
    formulario.elements.infiltra.value = `${balance.infiltra} mm/h`;
    formulario.elements.escurre.value = `${balance.escurre} mm/h`;
    infiltra.style.width = `${(balance.infiltra / lluvia) * 100}%`;
    escurre.style.width = `${(balance.escurre / lluvia) * 100}%`;

    enviarEscena(contenedor, escenaSuelos(cobertura, lluvia, balance));
    texto.textContent = `${mensaje(cobertura, balance.sedimento)} Índice de erosión: ${balance.sedimento}.`;
  }

  formulario.addEventListener('input', actualizar);
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  actualizar();
}

// Simulador de generacion y ahorro (area Energias renovables).

import { energiaGenerada, leerNumero } from './modelos.js';
import { escenaEnergia } from './escenas.js';
import { enviarEscena } from './fondo.js';

const UNIDADES = {
  solar: { nombre: 'Capacidad instalada', sufijo: 'kW' },
  eolica: { nombre: 'Capacidad instalada', sufijo: 'kW' },
  biogas: { nombre: 'Biogás producido al día', sufijo: 'm³' },
};
const numero = new Intl.NumberFormat('es-HN');

export function iniciarEnergia(contenedor) {
  const formulario = contenedor.querySelector('form');
  const { cantidad } = formulario.elements;
  const unidad = contenedor.querySelector('[data-unidad]');

  function actualizar() {
    const fuente = Object.hasOwn(UNIDADES, formulario.elements.fuente.value) ? formulario.elements.fuente.value : 'solar';
    const valor = leerNumero(cantidad.value, 1, 100);
    const resultado = energiaGenerada(fuente, valor);

    unidad.textContent = UNIDADES[fuente].nombre;
    formulario.elements.cantidadValor.value = `${valor} ${UNIDADES[fuente].sufijo}`;
    formulario.elements.kwh.value = numero.format(resultado.kwhAnio);
    formulario.elements.co2.value = numero.format(resultado.co2Evitado);
    formulario.elements.hogares.value = numero.format(resultado.hogares);

    // Una casita encendida por hogar abastecido, hasta un maximo para que quepa en pantalla.
    enviarEscena(contenedor, escenaEnergia(fuente, valor));
  }

  formulario.addEventListener('input', actualizar);
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  actualizar();
}

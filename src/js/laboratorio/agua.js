// Simulador de oxigeno disuelto (area Calidad del agua).

import { estadoOxigeno, leerNumero, oxigenoDisuelto, oxigenoSaturacion, parametrosEscena } from './modelos.js';
import { escenaAgua } from './escenas.js';
import { enviarEscena } from './fondo.js';

const MENSAJES = {
  optimo: { chip: 'Óptimo', texto: 'Los peces respiran sin problema. Un ingeniero vigila que siga así.' },
  estres: { chip: 'Estrés', texto: 'Los peces sufren. Conviene reducir descargas y airear el agua.' },
  critico: { chip: 'Crítico', texto: 'Casi no hay oxígeno: los peces mueren. Urge tratar las aguas residuales.' },
};

export function iniciarAgua(contenedor) {
  const formulario = contenedor.querySelector('form');
  const { temperatura, aireacion, carga } = formulario.elements;
  const relleno = contenedor.querySelector('.medidor__relleno');
  const chip = contenedor.querySelector('.estado__chip');
  const texto = contenedor.querySelector('.estado__texto');

  function actualizar() {
    const valores = {
      temperatura: leerNumero(temperatura.value, 10, 35),
      aireacion: leerNumero(aireacion.value, 0, 100),
      carga: leerNumero(carga.value, 0, 100),
    };
    const oxigeno = oxigenoDisuelto(valores);
    const estado = estadoOxigeno(oxigeno);

    formulario.elements.temperaturaValor.value = valores.temperatura;
    formulario.elements.aireacionValor.value = valores.aireacion;
    formulario.elements.cargaValor.value = valores.carga;
    formulario.elements.oxigeno.value = oxigeno.toFixed(1);

    relleno.style.width = `${(oxigeno / oxigenoSaturacion(10)) * 100}%`;
    relleno.dataset.estado = estado;
    enviarEscena(contenedor, escenaAgua(parametrosEscena({ ...valores, oxigeno }), estado));
    chip.dataset.estado = estado;
    chip.textContent = MENSAJES[estado].chip;
    texto.textContent = MENSAJES[estado].texto;
  }

  formulario.addEventListener('input', actualizar);
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  actualizar();
}

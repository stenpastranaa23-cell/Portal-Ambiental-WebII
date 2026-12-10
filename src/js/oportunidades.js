// Seccion "Oportunidades": carga public/data/oportunidades.json y muestra 5 tarjetas variadas
// (cursos, charlas, congresos, visitas, plazas...) en una fila curva, como una pantalla panoramica.
// Sin filtros: el archivo se regenera solo y la seccion siempre muestra lo que hay hoy.
// Las reglas (que es valido, que sigue abierto, cuales se eligen) estan en oportunidades-logica.js.

import {
  MODALIDADES,
  TIPOS,
  TIPOS_ENLACE,
  diasRestantes,
  elegirDestacadas,
  fechaComoTexto,
  prepararOportunidades,
} from './oportunidades-logica.js';
import { cargarDatos } from './cargar-datos.js';

const CANTIDAD = 5;
const formatoFecha = new Intl.DateTimeFormat('es-HN', { day: 'numeric', month: 'short' });

// Nombres cortos para la etiqueta de la tarjeta (los largos estan en TIPOS).
const TIPO_CORTO = {
  empleo: 'Empleo',
  consultoria: 'Consultoría',
  practica: 'Práctica',
  voluntariado: 'Voluntariado',
  visita: 'Visita técnica',
  evento: 'Congreso',
  charla: 'Charla',
  curso: 'Curso',
  beca: 'Beca',
};

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

const comoFecha = (texto) => {
  const [anio, mes, dia] = texto.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
};

function textoCierre(oportunidad, hoy) {
  if (oportunidad.continuo) return 'Inscripción abierta';
  const dias = diasRestantes(oportunidad.fechaLimite, hoy);
  if (dias === 0) return 'Cierra hoy';
  if (dias === 1) return 'Cierra mañana';
  if (dias <= 7) return `Cierra en ${dias} días`;
  return `Hasta el ${formatoFecha.format(comoFecha(oportunidad.fechaLimite)).replace('.', '')}`;
}

// Todo el texto entra con textContent: lo que venga en el JSON nunca se interpreta como HTML.
function crearTarjeta(oportunidad, hoy) {
  const tarjeta = crear('article', 'oportunidad');
  tarjeta.dataset.tipo = oportunidad.tipo;

  const etiquetas = crear('p', 'oportunidad__etiquetas');
  const tipo = crear('span', 'oportunidad__tipo', TIPO_CORTO[oportunidad.tipo]);
  tipo.title = TIPOS[oportunidad.tipo];
  etiquetas.append(tipo, crear('span', '', MODALIDADES[oportunidad.modalidad]));

  const pie = crear('div', 'oportunidad__pie');
  const cierre = crear('p', 'oportunidad__cierre', textoCierre(oportunidad, hoy));
  const enlace = crear('a', 'oportunidad__enlace', `Ver ${TIPOS_ENLACE[oportunidad.tipoEnlace].toLowerCase()} ↗`);
  enlace.href = oportunidad.enlace;
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';
  pie.append(cierre, enlace);

  tarjeta.append(
    etiquetas,
    crear('h3', 'oportunidad__titulo', oportunidad.titulo),
    crear('p', 'oportunidad__origen', `${oportunidad.organizacion} · ${oportunidad.lugar}`),
    pie
  );
  return tarjeta;
}

export function iniciarOportunidades() {
  const seccion = document.getElementById('oportunidades');
  if (!seccion) return;
  const estado = document.getElementById('oportunidades-estado');
  const lista = document.getElementById('oportunidades-lista');
  const hoy = fechaComoTexto();

  cargarDatos('oportunidades.json')
    .then((datos) => {
      const resultado = prepararOportunidades(datos, hoy);
      resultado.descartadas.forEach(({ id, problemas }) => {
        console.warn(`Oportunidad "${id}" omitida: ${problemas.join('; ')}`);
      });
      const elegidas = elegirDestacadas(resultado.vigentes, CANTIDAD);
      const centro = (elegidas.length - 1) / 2;
      lista.replaceChildren(
        ...elegidas.map((oportunidad, indice) => {
          const elemento = crear('li', 'oportunidades__lugar');
          // Posicion respecto al centro (-2..2): el CSS la usa para curvar la fila.
          elemento.style.setProperty('--posicion', String(indice - centro));
          elemento.append(crearTarjeta(oportunidad, hoy));
          return elemento;
        })
      );
      if (elegidas.length === 0) {
        estado.textContent = 'Hoy no hay convocatorias abiertas. Vuelve pronto: la lista se renueva sola.';
      } else {
        estado.textContent = datos.actualizado
          ? `Actualizado el ${new Intl.DateTimeFormat('es-HN', { day: 'numeric', month: 'long' }).format(new Date(datos.actualizado))}.`
          : '';
      }
    })
    .catch((error) => {
      console.error('No se pudieron cargar las oportunidades:', error);
      estado.textContent = 'No pudimos cargar las oportunidades en este momento.';
    });
}

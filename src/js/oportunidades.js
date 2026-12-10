// Seccion "Oportunidades de empleo": carga public/data/oportunidades.json y la filtra por area de
// trabajo (pestanas), texto y modalidad. Las reglas (que es valido, que sigue abierto, como se filtra) estan en
// oportunidades-logica.js.

import {
  AREAS,
  LARGO_MAXIMO_BUSQUEDA,
  LARGO_MINIMO_BUSQUEDA,
  MODALIDADES,
  TIPOS,
  TIPOS_ENLACE,
  diasRestantes,
  estadoDe,
  fechaComoTexto,
  filtrarOportunidades,
  normalizarBusqueda,
  prepararOportunidades,
} from './oportunidades-logica.js';

const TIEMPO_LIMITE_CARGA = 8000;
const formatoFecha = new Intl.DateTimeFormat('es-HN', { day: 'numeric', month: 'long', year: 'numeric' });
const ESTADOS = { abierta: 'Abierta', 'cierra-pronto': 'Cierra pronto', proximamente: 'Próximamente' };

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

function textoCierre(dias) {
  if (dias === 0) return 'cierra hoy';
  if (dias === 1) return 'cierra mañana';
  return `faltan ${dias} días`;
}

// Todo el texto entra con textContent: lo que venga en el JSON nunca se interpreta como HTML.
function crearTarjeta(oportunidad, hoy) {
  const estado = estadoDe(oportunidad, hoy);
  const tarjeta = crear('article', 'oportunidad');

  const etiquetas = crear('p', 'oportunidad__etiquetas');
  const chipEstado = crear('span', 'oportunidad__estado', ESTADOS[estado]);
  chipEstado.dataset.estado = estado;
  etiquetas.append(
    chipEstado,
    crear('span', 'oportunidad__tipo', TIPOS[oportunidad.tipo]),
    crear('span', '', MODALIDADES[oportunidad.modalidad]),
    crear('span', '', oportunidad.gratis ? 'Gratis' : 'Con costo')
  );

  const cierre = crear('p', 'oportunidad__cierre');
  const fecha = crear('time', '', formatoFecha.format(comoFecha(oportunidad.fechaLimite)));
  fecha.dateTime = oportunidad.fechaLimite;
  cierre.append('Hasta el ', fecha, ` · ${textoCierre(diasRestantes(oportunidad.fechaLimite, hoy))}`);

  const enlace = crear('a', 'oportunidad__enlace', `Ver en ${TIPOS_ENLACE[oportunidad.tipoEnlace].toLowerCase()} ↗`);
  enlace.href = oportunidad.enlace;
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';

  tarjeta.append(
    etiquetas,
    crear('h3', 'oportunidad__titulo', oportunidad.titulo),
    crear('p', 'oportunidad__origen', `${oportunidad.organizacion} · ${oportunidad.lugar} · ${AREAS[oportunidad.area]}`)
  );
  if (oportunidad.descripcion) tarjeta.append(crear('p', 'oportunidad__descripcion', oportunidad.descripcion));
  tarjeta.append(cierre, enlace);
  if (oportunidad.fuente) tarjeta.append(crear('p', 'oportunidad__fuente', `Fuente: ${oportunidad.fuente}`));
  return tarjeta;
}

async function cargarDatos() {
  const respuesta = await fetch(`${import.meta.env.BASE_URL}data/oportunidades.json`, {
    cache: 'no-cache',
    signal: AbortSignal.timeout(TIEMPO_LIMITE_CARGA),
  });
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
  return respuesta.json();
}

export function iniciarOportunidades() {
  const seccion = document.getElementById('oportunidades');
  if (!seccion) return;

  const formulario = seccion.querySelector('.oportunidades__filtros');
  const { busqueda, modalidad } = formulario.elements;
  const aviso = document.getElementById('filtro-aviso');
  const estado = document.getElementById('oportunidades-estado');
  const lista = document.getElementById('oportunidades-lista');

  const hoy = fechaComoTexto();
  let vigentes = [];

  // Solo se aceptan valores que existen en las listas: un valor alterado se ignora.
  const permitido = (valor, opciones) => (Object.hasOwn(opciones, valor) ? valor : '');

  function validarBusqueda() {
    const termino = normalizarBusqueda(busqueda.value);
    let mensaje = '';
    if (busqueda.value.length > LARGO_MAXIMO_BUSQUEDA) {
      mensaje = `La búsqueda admite hasta ${LARGO_MAXIMO_BUSQUEDA} caracteres.`;
    } else if (termino.length > 0 && termino.length < LARGO_MINIMO_BUSQUEDA) {
      mensaje = `Escribe al menos ${LARGO_MINIMO_BUSQUEDA} letras para buscar.`;
    }
    aviso.textContent = mensaje;
    busqueda.setAttribute('aria-invalid', String(mensaje !== ''));
    return termino;
  }

  function mostrar() {
    const filtradas = filtrarOportunidades(vigentes, {
      busqueda: validarBusqueda(),
      area: permitido(formulario.elements.area.value, AREAS),
      modalidad: permitido(modalidad.value, MODALIDADES),
    });

    lista.replaceChildren(
      ...filtradas.map((oportunidad) => {
        const elemento = crear('li');
        elemento.append(crearTarjeta(oportunidad, hoy));
        return elemento;
      })
    );

    if (filtradas.length > 0) {
      const plural = filtradas.length === 1 ? 'oportunidad abierta' : 'oportunidades abiertas';
      estado.textContent = `${filtradas.length} ${plural}.`;
    } else if (vigentes.length === 0) {
      estado.textContent = 'Por ahora no hay convocatorias abiertas. Revisa las búsquedas de abajo: se actualizan a diario.';
    } else {
      estado.textContent = 'Nada coincide con estos filtros. Prueba otra pestaña o las búsquedas de abajo.';
    }
  }

  formulario.addEventListener('input', mostrar);
  formulario.addEventListener('submit', (evento) => evento.preventDefault());

  cargarDatos()
    .then((datos) => {
      const resultado = prepararOportunidades(datos, hoy);
      resultado.descartadas.forEach(({ id, problemas }) => {
        console.warn(`Oportunidad "${id}" omitida: ${problemas.join('; ')}`);
      });
      vigentes = resultado.vigentes;
      // Solo se ven las pestanas de las areas que hoy tienen algo abierto.
      const conPlazas = new Set(vigentes.map((oportunidad) => oportunidad.area));
      formulario.querySelectorAll('[data-area]').forEach((pestana) => {
        pestana.hidden = !conPlazas.has(pestana.dataset.area);
      });
      mostrar();
    })
    .catch((error) => {
      console.error('No se pudieron cargar las oportunidades:', error);
      formulario.hidden = true;
      estado.textContent = 'No pudimos cargar las oportunidades en este momento. Mientras tanto, usa las búsquedas de abajo.';
    });
}

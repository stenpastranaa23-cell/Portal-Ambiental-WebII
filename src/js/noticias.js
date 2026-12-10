// Seccion "Noticias ambientales": la foto de la noticia ocupa todo el fondo, el titular y el resumen van a
// la izquierda y a la derecha una rueda de circulos con las demas noticias que gira al cambiar de una a
// otra (la del medio, mas grande, es la que se lee). Pasan solas cada pocos segundos.
// Los datos los genera scripts/generar-noticias.js en public/data/noticias.json (cada hora al publicar).

import { cargarDatos } from './cargar-datos.js';

// Pase automatico: lo usual en carruseles de noticias es entre 5 y 8 s, el tiempo de leer un titular.
const SEGUNDOS_POR_NOTICIA = 7;
// Circulos de la rueda: dos antes de la actual y tres despues.
const RUEDA_ANTES = 2;
const RUEDA_DESPUES = 3;
const DURACION_GIRO = 800; // ms, igual que la transicion de la rueda en noticias.less
const formatoFecha = new Intl.DateTimeFormat('es-HN', { day: 'numeric', month: 'long', year: 'numeric' });
const AMBITO = { honduras: 'En Honduras', mundial: 'En el mundo' };

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

// Imagen de la noticia; si no hay o falla, queda un fondo verde con el nombre del medio.
function crearImagen(noticia, clase, cargaInmediata) {
  const marco = crear('span', `${clase} ${clase}--sin-imagen`);
  marco.dataset.fuente = noticia.fuente;
  if (!noticia.imagen) return marco;
  const imagen = crear('img');
  imagen.src = noticia.imagen;
  imagen.alt = '';
  imagen.loading = cargaInmediata ? 'eager' : 'lazy';
  imagen.decoding = 'async';
  imagen.referrerPolicy = 'no-referrer';
  imagen.addEventListener('load', () => marco.classList.remove(`${clase}--sin-imagen`), { once: true });
  imagen.addEventListener('error', () => imagen.remove(), { once: true });
  marco.append(imagen);
  return marco;
}

const fecha = (noticia) => {
  const elemento = crear('time', '', formatoFecha.format(new Date(noticia.fecha)));
  elemento.dateTime = noticia.fecha;
  return elemento;
};

const dosCifras = (numero) => String(numero).padStart(2, '0');

export function iniciarNoticias() {
  const seccion = document.querySelector('.noticias');
  if (!seccion) return;
  const visor = seccion.querySelector('.noticias__visor');
  const actualizado = seccion.querySelector('.noticias__actualizado');
  const filtros = [...seccion.querySelectorAll('.noticias__filtro')];

  let todas = [];
  let lista = [];
  let actual = 0;

  // ---- pase automatico ----
  // Se detiene con el mouse encima, con el foco dentro, fuera de pantalla, con la pestana oculta o si
  // la persona pide menos movimiento; el boton de pausa lo detiene del todo (WCAG 2.2.2).
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pausadoPorUsuario = sinMovimiento.matches;
  let encima = false;
  let enfocado = false;
  let enPantalla = false;
  let reloj = null;

  const puedePasar = () =>
    !pausadoPorUsuario && !encima && !enfocado && enPantalla && !document.hidden && lista.length > 1;

  function programar() {
    window.clearTimeout(reloj);
    visor.classList.toggle('noticias__visor--corriendo', puedePasar());
    if (puedePasar()) reloj = window.setTimeout(() => mover(1), SEGUNDOS_POR_NOTICIA * 1000);
  }

  // ---- esqueleto: se arma una vez por filtro y despues solo se actualiza ----
  let piezas = null;

  function armar() {
    const destacada = crear('article', 'destacada');
    destacada.style.setProperty('--segundos', `${SEGUNDOS_POR_NOTICIA}s`);
    const fondos = crear('div', 'destacada__fondos');
    fondos.setAttribute('aria-hidden', 'true');
    const texto = crear('div', 'destacada__texto');

    const controles = crear('div', 'destacada__controles');
    const anterior = crear('button', 'destacada__flecha', '‹');
    anterior.type = 'button';
    anterior.setAttribute('aria-label', 'Noticia anterior');
    anterior.addEventListener('click', () => mover(-1));
    const siguiente = crear('button', 'destacada__flecha', '›');
    siguiente.type = 'button';
    siguiente.setAttribute('aria-label', 'Noticia siguiente');
    siguiente.addEventListener('click', () => mover(1));
    const pausa = crear('button', 'destacada__flecha destacada__pausa');
    pausa.type = 'button';
    const pintarPausa = () => {
      pausa.setAttribute('aria-pressed', String(pausadoPorUsuario));
      pausa.setAttribute('aria-label', pausadoPorUsuario ? 'Pasar las noticias solas' : 'Detener el pase de noticias');
      pausa.textContent = pausadoPorUsuario ? '▶' : '❚❚';
    };
    pintarPausa();
    pausa.addEventListener('click', () => {
      pausadoPorUsuario = !pausadoPorUsuario;
      pintarPausa();
      programar();
    });
    const numero = crear('span', 'destacada__numero');
    controles.append(anterior, siguiente, pausa, numero);

    const rueda = crear('ul', 'destacada__rueda');
    rueda.setAttribute('aria-label', 'Más noticias');

    destacada.append(fondos, crear('div', 'destacada__velo'), texto, controles, rueda);
    visor.replaceChildren(destacada);
    piezas = { destacada, fondos, texto, numero, rueda, circulos: new Map() };
  }

  // Fondo: la foto nueva aparece encima de la anterior y la anterior se quita al terminar.
  function cambiarFondo(noticia) {
    const capa = crearImagen(noticia, 'destacada__fondo', true);
    piezas.fondos.append(capa);
    const viejas = [...piezas.fondos.children].slice(0, -1);
    window.setTimeout(() => viejas.forEach((vieja) => vieja.remove()), 1000);
  }

  function cambiarTexto(noticia, enfocar) {
    const texto = crear('div', 'destacada__texto');
    const etiqueta = crear('p', 'destacada__etiqueta');
    etiqueta.append(crear('span', 'destacada__ambito', AMBITO[noticia.ambito]), crear('span', 'destacada__fuente', noticia.fuente));
    const titular = crear('h3', 'destacada__titular', noticia.titulo);
    titular.tabIndex = -1;
    const meta = crear('p', 'destacada__meta');
    meta.append(fecha(noticia));
    const leer = crear('a', 'destacada__leer', `Leer en ${noticia.fuente}`);
    leer.href = noticia.enlace;
    leer.target = '_blank';
    leer.rel = 'noopener noreferrer';
    texto.append(etiqueta, titular, meta);
    if (noticia.resumen) texto.append(crear('p', 'destacada__resumen', noticia.resumen));
    texto.append(leer);
    piezas.texto.replaceWith(texto);
    piezas.texto = texto;
    if (enfocar) titular.focus({ preventScroll: true });
  }

  // Rueda: cada circulo guarda su noticia; al cambiar solo se mueve su posicion (--k) y el CSS lo
  // hace girar. Los que salen se desvanecen y los que entran aparecen desde el borde.
  function girarRueda(direccion) {
    const { rueda, circulos } = piezas;
    const deseados = new Map();
    const cuantos = Math.min(lista.length, RUEDA_ANTES + RUEDA_DESPUES + 1);
    for (let k = -RUEDA_ANTES; deseados.size < cuantos && k <= RUEDA_DESPUES; k += 1) {
      const indice = (((actual + k) % lista.length) + lista.length) % lista.length;
      if (![...deseados.values()].includes(indice)) deseados.set(k, indice);
    }

    const usados = new Set();
    for (const [k, indice] of deseados) {
      let circulo = circulos.get(indice);
      if (!circulo) {
        const noticia = lista[indice];
        circulo = crear('li', 'circulo');
        const boton = crear('button', 'circulo__boton');
        boton.type = 'button';
        boton.setAttribute('aria-label', noticia.titulo);
        boton.append(crearImagen(noticia, 'circulo__imagen', false));
        boton.addEventListener('click', () => ir(indice, { enfocar: true }));
        const rotulo = crear('span', 'circulo__rotulo');
        rotulo.append(crear('strong', '', noticia.fuente), crear('span', '', AMBITO[noticia.ambito]));
        circulo.append(rotulo, boton);
        // Entra desde el extremo por el que viene la rueda.
        circulo.style.setProperty('--k', String(direccion >= 0 ? RUEDA_DESPUES + 1 : -RUEDA_ANTES - 1));
        rueda.append(circulo);
        circulos.set(indice, circulo);
        circulo.getBoundingClientRect(); // fija la posicion de entrada antes de moverlo
      }
      circulo.classList.remove('circulo--sale');
      circulo.style.setProperty('--k', String(k));
      circulo.classList.toggle('circulo--actual', k === 0);
      circulo.querySelector('button').tabIndex = k === 0 ? -1 : 0;
      usados.add(indice);
    }

    for (const [indice, circulo] of circulos) {
      if (usados.has(indice)) continue;
      circulo.classList.add('circulo--sale');
      circulo.style.setProperty('--k', String(direccion >= 0 ? -RUEDA_ANTES - 1 : RUEDA_DESPUES + 1));
      circulos.delete(indice);
      window.setTimeout(() => circulo.remove(), DURACION_GIRO);
    }
  }

  function pintar({ enfocar = false, direccion = 1 } = {}) {
    if (!lista.length) {
      piezas = null;
      visor.replaceChildren(crear('p', 'noticias__aviso', 'No hay noticias de este tipo por ahora.'));
      return;
    }
    if (!piezas) armar();
    const noticia = lista[actual];
    cambiarFondo(noticia);
    cambiarTexto(noticia, enfocar);
    girarRueda(direccion);
    piezas.numero.textContent = `${dosCifras(actual + 1)} / ${dosCifras(lista.length)}`;
    piezas.numero.setAttribute('aria-label', `Noticia ${actual + 1} de ${lista.length}`);
    programar();
  }

  function ir(indice, opciones = {}) {
    const anterior = actual;
    actual = ((indice % lista.length) + lista.length) % lista.length;
    // Sentido del giro: hacia donde queda la elegida por el camino mas corto.
    const paso = (actual - anterior + lista.length) % lista.length;
    pintar({ ...opciones, direccion: paso <= lista.length / 2 ? 1 : -1 });
  }

  const mover = (paso) => ir(actual + paso);

  function filtrar(ambito) {
    lista = ambito === 'todas' ? todas : todas.filter((noticia) => noticia.ambito === ambito);
    actual = 0;
    piezas = null;
    filtros.forEach((filtro) => filtro.setAttribute('aria-pressed', String(filtro.dataset.ambito === ambito)));
    pintar();
  }

  filtros.forEach((filtro) => filtro.addEventListener('click', () => filtrar(filtro.dataset.ambito)));
  visor.addEventListener('pointerenter', () => { encima = true; programar(); });
  visor.addEventListener('pointerleave', () => { encima = false; programar(); });
  visor.addEventListener('focusin', () => { enfocado = true; programar(); });
  visor.addEventListener('focusout', (evento) => {
    if (visor.contains(evento.relatedTarget)) return;
    enfocado = false;
    programar();
  });
  document.addEventListener('visibilitychange', programar);
  new IntersectionObserver(([entrada]) => {
    enPantalla = entrada.isIntersecting;
    programar();
  }, { threshold: 0.5 }).observe(visor);
  visor.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowLeft') mover(-1);
    if (evento.key === 'ArrowRight') mover(1);
  });

  cargarDatos('noticias.json')
    .then((datos) => {
      todas = Array.isArray(datos.noticias) ? datos.noticias : [];
      if (!todas.length) throw new Error('sin noticias');
      if (datos.actualizado && actualizado) {
        actualizado.dateTime = datos.actualizado;
        actualizado.textContent = formatoFecha.format(new Date(datos.actualizado));
        actualizado.parentElement.hidden = false;
      }
      filtrar('todas');
    })
    .catch((error) => {
      console.warn('No se pudieron cargar las noticias:', error);
      visor.replaceChildren(crear('p', 'noticias__aviso', 'No pudimos cargar las noticias ahora. Puedes leerlas directo en las fuentes de abajo.'));
    });
}

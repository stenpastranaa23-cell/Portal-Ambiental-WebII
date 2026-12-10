// Seccion "Noticias ambientales": una noticia destacada grande (imagen a la izquierda, titular y
// resumen a la derecha) y un carrusel con las siguientes montado sobre la imagen.
// Los datos los genera scripts/generar-noticias.js en public/data/noticias.json (cada hora al publicar).

const TIEMPO_LIMITE_CARGA = 8000;
const EN_CARRUSEL = 8;
// Pase automatico: lo usual en carruseles de noticias es entre 5 y 8 s, el tiempo de leer un titular.
const SEGUNDOS_POR_NOTICIA = 7;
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

  function pintar({ enfocar = false } = {}) {
    if (!lista.length) {
      visor.replaceChildren(crear('p', 'noticias__aviso', 'No hay noticias de este tipo por ahora.'));
      return;
    }
    const noticia = lista[actual];
    const destacada = crear('article', 'destacada');

    // Imagen con medio, flechas, linea de avance y numero.
    const lado = crear('div', 'destacada__lado');
    lado.append(crearImagen(noticia, 'destacada__imagen', true), crear('span', 'destacada__fuente', noticia.fuente));
    const controles = crear('div', 'destacada__controles');
    const anterior = crear('button', 'destacada__flecha', '‹');
    anterior.type = 'button';
    anterior.setAttribute('aria-label', 'Noticia anterior');
    anterior.addEventListener('click', () => mover(-1));
    const siguiente = crear('button', 'destacada__flecha', '›');
    siguiente.type = 'button';
    siguiente.setAttribute('aria-label', 'Noticia siguiente');
    siguiente.addEventListener('click', () => mover(1));
    const linea = crear('span', 'destacada__linea');
    linea.style.setProperty('--avance', `${((actual + 1) / lista.length) * 100}%`);
    const numero = crear('span', 'destacada__numero', String(actual + 1).padStart(2, '0'));
    numero.setAttribute('aria-label', `Noticia ${actual + 1} de ${lista.length}`);
    const pausa = crear('button', 'destacada__pausa');
    pausa.type = 'button';
    pausa.setAttribute('aria-pressed', String(pausadoPorUsuario));
    pausa.setAttribute('aria-label', pausadoPorUsuario ? 'Pasar las noticias solas' : 'Detener el pase de noticias');
    pausa.textContent = pausadoPorUsuario ? '▶' : '❚❚';
    pausa.addEventListener('click', () => {
      pausadoPorUsuario = !pausadoPorUsuario;
      pausa.setAttribute('aria-pressed', String(pausadoPorUsuario));
      pausa.setAttribute('aria-label', pausadoPorUsuario ? 'Pasar las noticias solas' : 'Detener el pase de noticias');
      pausa.textContent = pausadoPorUsuario ? '▶' : '❚❚';
      programar();
    });
    controles.append(anterior, siguiente, pausa, linea, numero);
    lado.append(controles);

    // Titular, medio y fecha, resumen y enlace a la nota completa.
    const texto = crear('div', 'destacada__texto');
    const titular = crear('h3', 'destacada__titular', noticia.titulo);
    titular.tabIndex = -1;
    const meta = crear('p', 'destacada__meta', `${noticia.fuente} · `);
    meta.append(fecha(noticia));
    const leer = crear('a', 'destacada__leer', `Leer en ${noticia.fuente}`);
    leer.href = noticia.enlace;
    leer.target = '_blank';
    leer.rel = 'noopener noreferrer';
    texto.append(crear('p', 'destacada__ambito', AMBITO[noticia.ambito]), titular, meta);
    if (noticia.resumen) texto.append(crear('p', 'destacada__resumen', noticia.resumen));
    texto.append(leer);

    // Carrusel con las que siguen.
    const carrusel = crear('ul', 'destacada__carrusel');
    carrusel.setAttribute('aria-label', 'Más noticias');
    for (let paso = 1; paso <= Math.min(EN_CARRUSEL, lista.length - 1); paso += 1) {
      const indice = (actual + paso) % lista.length;
      const otra = lista[indice];
      const boton = crear('button', 'mini');
      boton.type = 'button';
      boton.append(crearImagen(otra, 'mini__imagen', false), crear('span', 'mini__fuente', otra.fuente), crear('span', 'mini__titular', otra.titulo));
      boton.addEventListener('click', () => ir(indice, { enfocar: true }));
      const elemento = crear('li');
      elemento.append(boton);
      carrusel.append(elemento);
    }

    destacada.append(lado, texto, carrusel);
    visor.replaceChildren(destacada);
    destacada.style.setProperty('--segundos', `${SEGUNDOS_POR_NOTICIA}s`);
    if (enfocar) titular.focus({ preventScroll: true });
    programar();
  }

  function ir(indice, opciones) {
    actual = (indice + lista.length) % lista.length;
    pintar(opciones);
  }

  const mover = (paso) => ir(actual + paso);

  function filtrar(ambito) {
    lista = ambito === 'todas' ? todas : todas.filter((noticia) => noticia.ambito === ambito);
    actual = 0;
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
    if (evento.target.closest('.destacada__carrusel')) return;
    if (evento.key === 'ArrowLeft') mover(-1);
    if (evento.key === 'ArrowRight') mover(1);
  });

  fetch(`${import.meta.env.BASE_URL}data/noticias.json`, { cache: 'no-cache', signal: AbortSignal.timeout(TIEMPO_LIMITE_CARGA) })
    .then((respuesta) => {
      if (!respuesta.ok) throw new Error(`respondió ${respuesta.status}`);
      return respuesta.json();
    })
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

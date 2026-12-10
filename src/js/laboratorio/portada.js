// Portada del blog: carrusel de tarjetas que llevan a cada seccion de la pagina.
// Gira solo cada pocos segundos (se pausa con el mouse encima o con el foco dentro); las flechas y
// los puntos lo mueven a mano. Parece infinito: despues de la ultima sigue la primera, sin regresar.
// En compu gira hacia abajo y en celular de lado (lo decide el CSS: la pista es una columna o una
// fila). Tambien carga las publicaciones de Instagram de "vivencias".

const ESPERA = 4500;

export function iniciarPortada() {
  iniciarCarrusel();
  cargarInsercionesInstagram();
}

function iniciarCarrusel() {
  const carrusel = document.querySelector('.lab-portada__carrusel');
  if (!carrusel) return;
  const pista = carrusel.querySelector('.lab-portada__pista');
  const originales = [...pista.children];
  const total = originales.length;
  const puntos = [...carrusel.querySelectorAll('.lab-portada__punto')];
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Para que parezca infinito, detras de la ultima tarjeta va una copia de todas: al pasar de la
  // ultima se ve llegar la primera, y al terminar de moverse se salta sin animacion a la original.
  for (const tarjeta of originales) {
    const copia = tarjeta.cloneNode(true);
    copia.classList.remove('es-actual');
    copia.setAttribute('aria-hidden', 'true');
    copia.querySelectorAll('a').forEach((enlace) => enlace.setAttribute('tabindex', '-1'));
    pista.append(copia);
  }
  const tarjetas = [...pista.children];

  let actual = 0;
  let pausado = false;
  let reloj = null;

  function colocar(indice, animar) {
    actual = indice;
    const tarjeta = tarjetas[actual];
    const deLado = getComputedStyle(pista).flexDirection === 'row';
    pista.style.transition = animar ? '' : 'none';
    tarjetas.forEach((otra) => { otra.style.transition = animar ? '' : 'none'; });
    pista.style.transform = deLado
      ? `translateX(${tarjetas[0].offsetLeft - tarjeta.offsetLeft}px)`
      : `translateY(${tarjetas[0].offsetTop - tarjeta.offsetTop}px)`;
    tarjetas.forEach((otra, i) => otra.classList.toggle('es-actual', i === actual));
    puntos.forEach((punto, i) => punto.setAttribute('aria-current', String(i === actual % total)));
    if (!animar) {
      pista.getBoundingClientRect(); // aplica el salto antes de devolver la animacion
      pista.style.transition = '';
      tarjetas.forEach((otra) => { otra.style.transition = ''; });
    }
  }

  function mover(paso) {
    const animar = !sinMovimiento.matches;
    // Hacia atras desde la primera: se salta a su copia y desde ahi se anima a la ultima.
    if (actual + paso < 0) colocar(actual + total, false);
    colocar(actual + paso, animar);
    if (!animar && actual >= total) colocar(actual - total, false);
  }

  // Cuando se llega a una copia, se vuelve a la original igual sin que se note.
  pista.addEventListener('transitionend', (evento) => {
    if (evento.target === pista && evento.propertyName === 'transform' && actual >= total) {
      colocar(actual - total, false);
    }
  });

  function programar() {
    window.clearInterval(reloj);
    if (sinMovimiento.matches) return;
    reloj = window.setInterval(() => {
      if (!pausado && !document.hidden) mover(1);
    }, ESPERA);
  }

  carrusel.querySelectorAll('.lab-portada__flecha').forEach((flecha) => {
    flecha.addEventListener('click', () => {
      mover(Number(flecha.dataset.paso));
      programar();
    });
  });
  puntos.forEach((punto) => {
    punto.addEventListener('click', () => {
      colocar(Number(punto.dataset.indice), !sinMovimiento.matches);
      programar();
    });
  });

  // Con el teclado, la tarjeta que recibe el foco pasa al frente.
  pista.addEventListener('focusin', (evento) => {
    const indice = tarjetas.findIndex((tarjeta) => tarjeta.contains(evento.target));
    if (indice >= 0 && indice !== actual) colocar(indice, !sinMovimiento.matches);
  });
  // La ventana recorta la pista: si el navegador la desplazo para mostrar el foco, se regresa.
  pista.parentElement.addEventListener('scroll', (evento) => {
    evento.currentTarget.scrollTop = 0;
    evento.currentTarget.scrollLeft = 0;
  });

  carrusel.addEventListener('pointerenter', () => { pausado = true; });
  carrusel.addEventListener('pointerleave', () => { pausado = false; });
  carrusel.addEventListener('focusin', () => { pausado = true; });
  carrusel.addEventListener('focusout', () => { pausado = false; });
  window.addEventListener('resize', () => colocar(actual % total, false));
  sinMovimiento.addEventListener('change', programar);

  colocar(0, false);
  programar();
}

// El script oficial de Instagram convierte cada <blockquote class="instagram-media"> en la publicacion.
function cargarInsercionesInstagram() {
  if (window.instgrm) {
    window.instgrm.Embeds.process();
    return;
  }
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.instagram.com/embed.js';
  document.body.append(script);
}

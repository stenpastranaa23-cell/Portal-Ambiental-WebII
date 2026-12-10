// Portada del blog: carrusel de tarjetas que llevan a cada seccion de la pagina.
// Gira solo cada pocos segundos (se pausa con el mouse encima o con el foco dentro); las flechas y
// los puntos lo mueven a mano. En compu gira hacia abajo y en celular de lado (lo decide el CSS:
// la pista es una columna o una fila). Tambien carga las publicaciones de Instagram de "vivencias".

const ESPERA = 4500;

export function iniciarPortada() {
  iniciarCarrusel();
  cargarInsercionesInstagram();
}

function iniciarCarrusel() {
  const carrusel = document.querySelector('.lab-portada__carrusel');
  if (!carrusel) return;
  const pista = carrusel.querySelector('.lab-portada__pista');
  const tarjetas = [...pista.children];
  const puntos = [...carrusel.querySelectorAll('.lab-portada__punto')];
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  let actual = 0;
  let pausado = false;
  let reloj = null;

  function mostrar(indice) {
    actual = (indice + tarjetas.length) % tarjetas.length;
    const tarjeta = tarjetas[actual];
    const deLado = getComputedStyle(pista).flexDirection === 'row';
    pista.style.transform = deLado
      ? `translateX(${-tarjeta.offsetLeft + tarjetas[0].offsetLeft}px)`
      : `translateY(${-tarjeta.offsetTop + tarjetas[0].offsetTop}px)`;
    tarjetas.forEach((otra, i) => otra.classList.toggle('es-actual', i === actual));
    puntos.forEach((punto, i) => punto.setAttribute('aria-current', String(i === actual)));
  }

  function programar() {
    window.clearInterval(reloj);
    if (sinMovimiento.matches) return;
    reloj = window.setInterval(() => {
      if (!pausado && !document.hidden) mostrar(actual + 1);
    }, ESPERA);
  }

  carrusel.querySelectorAll('.lab-portada__flecha').forEach((flecha) => {
    flecha.addEventListener('click', () => {
      mostrar(actual + Number(flecha.dataset.paso));
      programar();
    });
  });
  puntos.forEach((punto) => {
    punto.addEventListener('click', () => {
      mostrar(Number(punto.dataset.indice));
      programar();
    });
  });

  // Con el teclado, la tarjeta que recibe el foco pasa al frente.
  pista.addEventListener('focusin', (evento) => {
    const indice = tarjetas.findIndex((tarjeta) => tarjeta.contains(evento.target));
    if (indice >= 0) mostrar(indice);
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
  window.addEventListener('resize', () => mostrar(actual));
  sinMovimiento.addEventListener('change', programar);

  mostrar(0);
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

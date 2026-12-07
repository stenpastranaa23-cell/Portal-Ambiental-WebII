// Comportamiento de la pagina de Inicio: carrusel del hero, carrusel de caminos,
// contadores de cifras y coverflow de Instagram. Sale sin hacer nada si la pagina no es Inicio.

function iniciarCarruselHero() {
  const slides = document.querySelectorAll('.inicio__slide');
  const dots = document.querySelectorAll('.inicio__dot');
  if (slides.length === 0) return;

  let actual = 0;
  const mostrar = (indice) => {
    slides[actual].classList.remove('inicio__slide--activo');
    dots[actual].classList.remove('inicio__dot--activo');
    actual = (indice + slides.length) % slides.length;
    slides[actual].classList.add('inicio__slide--activo');
    dots[actual].classList.add('inicio__dot--activo');
  };

  document.getElementById('flecha-der').addEventListener('click', () => mostrar(actual + 1));
  document.getElementById('flecha-izq').addEventListener('click', () => mostrar(actual - 1));
  dots.forEach((dot) => dot.addEventListener('click', () => mostrar(Number(dot.dataset.index))));

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.setInterval(() => mostrar(actual + 1), 6000);
  }
}

function iniciarZoomHero() {
  const hero = document.querySelector('.inicio__hero');
  const carrusel = document.querySelector('.inicio__carrusel');
  if (!hero || !carrusel) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const escalaMaxima = 0.15;
  const actualizar = () => {
    const progreso = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
    carrusel.style.transform = `scale(${1 + progreso * escalaMaxima})`;
  };

  carrusel.addEventListener(
    'animationend',
    () => {
      carrusel.style.animation = 'none';
      let pendiente = false;
      window.addEventListener(
        'scroll',
        () => {
          if (pendiente) return;
          pendiente = true;
          requestAnimationFrame(() => {
            actualizar();
            pendiente = false;
          });
        },
        { passive: true }
      );
      window.addEventListener('resize', actualizar);
      actualizar();
    },
    { once: true }
  );
}

function iniciarCaminos() {
  const carrusel = document.getElementById('caminos-carrusel');
  if (!carrusel) return;

  const tarjetas = carrusel.querySelectorAll('.caminos__tarjeta');
  const contenedorDots = document.getElementById('caminos-dots');
  const porVista = 4;
  const paginas = Math.ceil(tarjetas.length / porVista);
  let actual = 0;

  const dots = Array.from({ length: paginas }, (_, i) => {
    const dot = document.createElement('span');
    dot.className = 'caminos__dot';
    dot.addEventListener('click', () => irA(i));
    contenedorDots.appendChild(dot);
    return dot;
  });

  function irA(pagina) {
    actual = Math.min(Math.max(pagina, 0), paginas - 1);
    carrusel.scrollTo({ left: (tarjetas[0].offsetWidth + 20) * porVista * actual, behavior: 'smooth' });
    dots.forEach((dot, i) => dot.classList.toggle('caminos__dot--activo', i === actual));
  }

  document.getElementById('caminos-flecha-der').addEventListener('click', () => irA(actual + 1));
  document.getElementById('caminos-flecha-izq').addEventListener('click', () => irA(actual - 1));
  irA(0);
}

function iniciarContadores() {
  const numeros = document.querySelectorAll('.cifras__numero');
  if (numeros.length === 0) return;

  const animar = (elemento) => {
    const hasta = Number(elemento.dataset.hasta);
    const sufijo = elemento.dataset.sufijo || '';
    const inicio = performance.now();
    const paso = (ahora) => {
      const progreso = Math.min((ahora - inicio) / 1800, 1);
      elemento.textContent = Math.floor(progreso * hasta) + sufijo;
      if (progreso < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        animar(entrada.target);
        observador.unobserve(entrada.target);
      });
    },
    { threshold: 0.5 }
  );
  numeros.forEach((numero) => observador.observe(numero));
}

function iniciarInstagram() {
  const tarjetas = document.querySelectorAll('.instagram__tarjeta');
  if (tarjetas.length === 0) return;

  const posiciones = ['izq2', 'izq1', 'activa', 'der1', 'der2'].map((p) => `instagram__tarjeta--${p}`);
  let activa = Math.min(2, tarjetas.length - 1);

  const pintar = () => {
    tarjetas.forEach((tarjeta, i) => {
      tarjeta.classList.remove(...posiciones, 'instagram__tarjeta--oculta');
      const relativa = i - activa;
      tarjeta.classList.add(Math.abs(relativa) <= 2 ? posiciones[relativa + 2] : 'instagram__tarjeta--oculta');
    });
  };

  const irA = (indice) => {
    activa = Math.max(0, Math.min(indice, tarjetas.length - 1));
    pintar();
  };

  document.getElementById('instagram-flecha-der').addEventListener('click', () => irA(activa + 1));
  document.getElementById('instagram-flecha-izq').addEventListener('click', () => irA(activa - 1));
  tarjetas.forEach((tarjeta, i) => {
    tarjeta.addEventListener('click', (evento) => {
      if (i === activa) return;
      evento.preventDefault();
      irA(i);
    });
  });
  pintar();

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.instagram.com/embed.js';
  document.body.appendChild(script);
}

export function iniciarInicio() {
  iniciarCarruselHero();
  iniciarZoomHero();
  iniciarCaminos();
  iniciarContadores();
  iniciarInstagram();
}

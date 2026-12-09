// Comportamiento de la pagina de Inicio: portada con tarjetas que se abren,
// contadores de cifras y coverflow de Instagram. Sale sin hacer nada si la pagina no es Inicio.

const DURACION = 7000;
const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Portada: las tarjetas de la derecha son las siguientes diapositivas. Al avanzar, la
// primera tarjeta se agranda hasta cubrir la pantalla y pasa a ser el fondo.
function iniciarPortada() {
  const portada = document.getElementById('portada');
  if (!portada) return;

  const fondos = portada.querySelectorAll('.portada__fondo');
  const textos = portada.querySelectorAll('.portada__texto');
  const tarjetas = [...portada.querySelectorAll('.portada__tarjeta')];
  const barra = document.getElementById('portada-barra');
  const contador = document.getElementById('portada-contador');
  const total = fondos.length;
  let actual = 0;
  let ocupado = false;
  let temporizador;

  // Coloca cada tarjeta segun cuantos pasos falten para que sea la activa.
  const ordenar = () => {
    const ancho = tarjetas[0].offsetWidth + 18;
    tarjetas.forEach((tarjeta, i) => {
      const paso = (i - actual + total) % total; // 0 = activa
      tarjeta.style.setProperty('--x', `${(paso - 1) * ancho}px`);
      tarjeta.classList.toggle('portada__tarjeta--activa', paso === 0);
      tarjeta.classList.toggle('portada__tarjeta--lejos', paso > 4);
      tarjeta.tabIndex = paso === 0 ? -1 : 0;
    });
  };

  const mostrarTexto = (indice) => {
    textos.forEach((texto, i) => {
      const activo = i === indice;
      texto.classList.toggle('portada__texto--activo', activo);
      texto.toggleAttribute('aria-hidden', !activo);
      texto.querySelector('a').tabIndex = activo ? 0 : -1;
    });
    contador.textContent = String(indice + 1).padStart(2, '0');
  };

  const reiniciarBarra = () => {
    barra.classList.remove('portada__progreso-barra--corriendo');
    void barra.offsetWidth; // reinicia la animacion CSS
    if (!sinMovimiento()) barra.classList.add('portada__progreso-barra--corriendo');
  };

  const programar = () => {
    window.clearTimeout(temporizador);
    reiniciarBarra();
    if (!sinMovimiento()) temporizador = window.setTimeout(() => irA(actual + 1), DURACION);
  };

  // Solo la primera foto viene en el HTML; las demas se piden cuando van a mostrarse, para
  // que la portada no descargue siete fotos grandes al abrir la pagina.
  const cargarFondo = (indice) => {
    const fondo = fondos[indice];
    if (fondo.dataset.src) {
      fondo.srcset = fondo.dataset.srcset;
      fondo.src = fondo.dataset.src;
      delete fondo.dataset.src;
      delete fondo.dataset.srcset;
    }
    return fondo.decode ? fondo.decode().catch(() => {}) : Promise.resolve();
  };
  const cargarSiguiente = () => cargarFondo((actual + 1) % total);

  const cambiarFondo = (de, a) => {
    fondos[de].classList.remove('portada__fondo--activo');
    fondos[a].classList.add('portada__fondo--activo');
  };

  // Agranda la tarjeta elegida hasta el tamano de la portada (tecnica FLIP).
  const abrirTarjeta = (indice) => {
    const marco = portada.getBoundingClientRect();
    const origen = tarjetas[indice].getBoundingClientRect();
    const copia = document.createElement('img');
    copia.src = fondos[indice].currentSrc || fondos[indice].src;
    copia.className = 'portada__expansion';
    portada.appendChild(copia);

    const animacion = copia.animate(
      [
        { top: `${origen.top - marco.top}px`, left: `${origen.left - marco.left}px`, width: `${origen.width}px`, height: `${origen.height}px`, borderRadius: '18px' },
        { top: '0px', left: '0px', width: `${marco.width}px`, height: `${marco.height}px`, borderRadius: '0px' },
      ],
      { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
    );
    return animacion.finished.then(() => copia.remove());
  };

  async function irA(destino, { abrir = true } = {}) {
    const indice = (destino + total) % total;
    if (ocupado || indice === actual) return;
    ocupado = true;
    window.clearTimeout(temporizador);

    const anterior = actual;
    actual = indice;
    mostrarTexto(indice);
    ordenar();

    await cargarFondo(indice);
    if (abrir && !sinMovimiento()) await abrirTarjeta(indice);
    cambiarFondo(anterior, indice);

    ocupado = false;
    programar();
    cargarSiguiente();
  }

  tarjetas.forEach((tarjeta, i) => tarjeta.addEventListener('click', () => irA(i)));
  document.getElementById('portada-siguiente').addEventListener('click', () => irA(actual + 1));
  document.getElementById('portada-anterior').addEventListener('click', () => irA(actual - 1, { abrir: false }));

  // Pausa cuando la pestana no se ve.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.clearTimeout(temporizador);
    else programar();
  });

  window.addEventListener('resize', ordenar);
  ordenar();
  programar();
  // La siguiente foto se adelanta cuando la pagina ya termino de cargar.
  if (document.readyState === 'complete') cargarSiguiente();
  else window.addEventListener('load', cargarSiguiente, { once: true });
}

// Al bajar, la portada se acerca un poco (efecto de profundidad).
function iniciarZoomPortada() {
  const portada = document.getElementById('portada');
  if (!portada || sinMovimiento()) return;
  const fondos = portada.querySelector('.portada__fondos');

  let pendiente = false;
  window.addEventListener(
    'scroll',
    () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => {
        const progreso = Math.min(1, Math.max(0, window.scrollY / portada.offsetHeight));
        fondos.style.transform = `scale(${1 + progreso * 0.12})`;
        pendiente = false;
      });
    },
    { passive: true }
  );
}

// Eje: cada franja tiene "¿Sabías que…?" con datos de Honduras. El boton abre la tarjeta,
// "Otro dato" pasa al siguiente y la X (o Esc) la cierra y devuelve el foco al boton.
function iniciarDatosHonduras() {
  document.querySelectorAll('.eje__franja').forEach((franja) => {
    const boton = franja.querySelector('.eje__sabias');
    const tarjeta = franja.querySelector('.eje__dato');
    if (!boton || !tarjeta) return;
    const items = [...tarjeta.querySelectorAll('.eje__dato-item')];
    const contador = tarjeta.querySelector('.eje__dato-contador');
    let actual = 0;

    const mostrar = (indice) => {
      actual = (indice + items.length) % items.length;
      items.forEach((item, i) => (item.hidden = i !== actual));
      contador.textContent = `${actual + 1} / ${items.length}`;
    };
    const abrir = () => {
      tarjeta.hidden = false;
      boton.setAttribute('aria-expanded', 'true');
      tarjeta.querySelector('.eje__dato-otro').focus({ preventScroll: true });
    };
    const cerrar = () => {
      tarjeta.hidden = true;
      boton.setAttribute('aria-expanded', 'false');
      boton.focus({ preventScroll: true });
    };

    boton.addEventListener('click', () => (tarjeta.hidden ? abrir() : cerrar()));
    tarjeta.querySelector('.eje__dato-cerrar').addEventListener('click', cerrar);
    tarjeta.querySelector('.eje__dato-otro').addEventListener('click', () => mostrar(actual + 1));
    tarjeta.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') cerrar();
    });
  });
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

  // El script de Instagram pesa y abre varios iframes: se baja solo al acercarse al bloque.
  const cargarInstagram = () => {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(script);
  };
  const escenario = document.getElementById('instagram-escenario');
  if (!('IntersectionObserver' in window)) return cargarInstagram();
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      observador.disconnect();
      cargarInstagram();
    },
    { rootMargin: '800px 0px' }
  );
  observador.observe(escenario);
}

export function iniciarInicio() {
  iniciarPortada();
  iniciarZoomPortada();
  iniciarContadores();
  iniciarDatosHonduras();
  iniciarInstagram();
}

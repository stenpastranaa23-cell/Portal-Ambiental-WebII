// Kai, la tortuga guia de Inicio. Entra nadando cuando la persona empieza a bajar
// (asi no tapa la portada) y comenta el bloque que esta en pantalla. Despues de unos segundos
// se queda "asomada" en la esquina; al tocarla vuelve a hablar. "Ahora no" la calla durante
// la visita (sessionStorage). Los textos estan en src/data/inicio.js (guia).

const ESPERA_OCULTAR = 7000; // ms que el globo queda abierto
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function iniciarGuia() {
  const guia = document.getElementById('guia');
  if (!guia) return;

  const $ = (id) => document.getElementById(id);
  const ave = $('guia-ave');
  const texto = $('guia-texto');
  const siguiente = $('guia-siguiente');
  const mensajes = [...guia.querySelectorAll('[data-seccion]')]
    .map((li) => ({ seccion: li.dataset.seccion, texto: li.textContent.trim(), elemento: document.querySelector(`section.${li.dataset.seccion}`) }))
    .filter((m) => m.elemento);
  const portada = document.querySelector('section.portada');

  let actual = null;
  let saludo = guia.dataset.saludo;
  let silenciada = sessionStorage.getItem('guiaSilenciada') === 'si';
  let temporizador = null;
  let escritura = null;

  // Escribe el texto letra por letra (o de golpe si se pidio menos movimiento).
  const escribir = (frase) => {
    window.clearInterval(escritura);
    if (reducirMovimiento) {
      texto.textContent = frase;
      return;
    }
    let i = 0;
    texto.textContent = '';
    escritura = window.setInterval(() => {
      i += 2;
      texto.textContent = frase.slice(0, i);
      if (i >= frase.length) window.clearInterval(escritura);
    }, 22);
  };

  const abrir = (frase, { automatico = false } = {}) => {
    if (automatico && silenciada) return;
    guia.classList.remove('guia--asomada');
    guia.classList.add('guia--abierta', 'guia--hablando');
    ave.setAttribute('aria-expanded', 'true');
    escribir(frase);
    window.setTimeout(() => guia.classList.remove('guia--hablando'), 1400);
    window.clearTimeout(temporizador);
    temporizador = window.setTimeout(cerrar, ESPERA_OCULTAR + frase.length * 25);
  };

  function cerrar() {
    guia.classList.remove('guia--abierta');
    guia.classList.add('guia--asomada');
    ave.setAttribute('aria-expanded', 'false');
  }

  const mensajeActual = () => (actual ? actual.texto : saludo);

  // El texto del boton cambia en el ultimo bloque.
  const actualizarSiguiente = () => {
    const ultimo = actual && mensajes.indexOf(actual) === mensajes.length - 1;
    siguiente.innerHTML = ultimo ? 'Volver arriba <span aria-hidden="true">↑</span>' : 'Siguiente <span aria-hidden="true">↓</span>';
  };

  // Entra la primera vez que la portada deja de ocupar la pantalla.
  const entrar = () => {
    if (!guia.hidden) return;
    guia.hidden = false;
    window.requestAnimationFrame(() => guia.classList.add('guia--visible'));
    window.setTimeout(() => {
      abrir(saludo, { automatico: true });
      // Despues del saludo comenta el bloque que ya esta en pantalla.
      window.setTimeout(() => {
        saludo = null;
        if (actual) abrir(actual.texto, { automatico: true });
      }, 5500);
    }, reducirMovimiento ? 0 : 700);
  };

  if (portada) {
    new IntersectionObserver(([entrada]) => {
      if (entrada.intersectionRatio < 0.55) entrar();
    }, { threshold: [0, 0.55, 1] }).observe(portada);
  } else entrar();

  // Bloque en el centro de la pantalla = bloque actual.
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const mensaje = mensajes.find((m) => m.elemento === entrada.target);
        if (!mensaje || mensaje === actual) return;
        actual = mensaje;
        actualizarSiguiente();
        // En el centro 3D se esconde mas al callar, para no tapar el panel del mapa.
        guia.classList.toggle('guia--discreta', mensaje.seccion === 'centro');
        if (guia.hidden || saludo) return; // aun no entra o esta saludando
        abrir(mensaje.texto, { automatico: true });
      });
    },
    { rootMargin: '-45% 0px -45% 0px' }
  );
  mensajes.forEach((m) => observador.observe(m.elemento));

  ave.addEventListener('click', () => (guia.classList.contains('guia--abierta') ? cerrar() : abrir(mensajeActual())));

  siguiente.addEventListener('click', () => {
    const indice = actual ? mensajes.indexOf(actual) : -1;
    const destino = mensajes[indice + 1];
    if (destino) destino.elemento.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: reducirMovimiento ? 'auto' : 'smooth' });
  });

  $('guia-silenciar').addEventListener('click', () => {
    silenciada = true;
    sessionStorage.setItem('guiaSilenciada', 'si');
    cerrar();
  });

  // Esc cierra el globo.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && guia.classList.contains('guia--abierta')) cerrar();
  });
}

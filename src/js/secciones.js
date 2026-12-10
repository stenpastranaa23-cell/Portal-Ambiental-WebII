// Scroll por secciones en el blog (pagina-06-blog.html), con mouse o trackpad.
// Cada giro de la rueda lleva al inicio de la seccion siguiente (o anterior). Si una seccion es mas
// alta que la pantalla, primero se recorre por dentro y al llegar a su final se pasa a la siguiente.
// En pantallas tactiles se queda el ajuste de CSS (scroll-snap), que con el dedo funciona bien.

const SELECTOR_PARADAS = '.lab-portada, .lab-portada__parada, .laboratorio, .calendario, .noticias, .oportunidades';
// Tras un salto se ignoran los giros hasta que la rueda se quede quieta este tiempo: un deslizamiento
// del trackpad sigue mandando giros (inercia) hasta un par de segundos despues de soltarlo, y cada uno
// haria otro salto (la portada se saltaba la galeria de Instagram y llegaba a las estaciones).
const QUIETUD = 260;
const MARGEN = 4;

export function iniciarSecciones() {
  if (!document.querySelector('.lab-portada')) return;
  const conMouse = window.matchMedia('(hover: hover) and (pointer: fine)');
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const raiz = document.documentElement;

  let ocupado = false;
  let animando = false;
  let reloj = null;

  // Se suelta cuando ya termino el desplazamiento y la rueda lleva un rato quieta.
  function esperarQuietud() {
    window.clearTimeout(reloj);
    reloj = window.setTimeout(() => {
      if (animando) esperarQuietud();
      else ocupado = false;
    }, QUIETUD);
  }

  const activar = () => raiz.classList.toggle('secciones-con-rueda', conMouse.matches);
  activar();
  conMouse.addEventListener('change', activar);

  // Inicio y final de cada tramo, en pixeles desde arriba, ordenados y sin repetidos.
  function tramos() {
    const alto = window.innerHeight;
    const final = raiz.scrollHeight - alto;
    const inicios = [...document.querySelectorAll(SELECTOR_PARADAS)]
      .map((elemento) => Math.min(final, Math.round(elemento.getBoundingClientRect().top + window.scrollY)))
      .concat(final) // el pie de pagina
      .sort((a, b) => a - b)
      .filter((valor, indice, lista) => indice === 0 || valor - lista[indice - 1] > MARGEN);
    // "fin": hasta donde se baja dentro del tramo; en las secciones cortas es su mismo inicio.
    return inicios.map((inicio, indice) => ({ inicio, fin: Math.max(inicio, (inicios[indice + 1] ?? final + alto) - alto) }));
  }

  function ir(destino) {
    ocupado = true;
    animando = Math.abs(window.scrollY - destino) > 1;
    window.scrollTo({ top: destino, behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
    const terminar = () => { animando = false; };
    if ('onscrollend' in window) window.addEventListener('scrollend', terminar, { once: true });
    else window.setTimeout(terminar, 800);
    esperarQuietud();
  }

  window.addEventListener('wheel', (evento) => {
    if (!conMouse.matches || evento.ctrlKey || Math.abs(evento.deltaY) < Math.abs(evento.deltaX)) return;
    // Dentro del lab de una estacion que se desplaza por su cuenta: se respeta su scroll.
    const caja = evento.target.closest?.('.banda__contenido');
    if (caja && caja.scrollHeight > caja.clientHeight + MARGEN) return;
    if (ocupado) {
      evento.preventDefault();
      esperarQuietud(); // la inercia sigue: se alarga la espera
      return;
    }

    const y = window.scrollY;
    const lista = tramos();
    const abajo = evento.deltaY > 0;
    const indice = lista.findLastIndex((tramo) => tramo.inicio <= y + MARGEN);
    const tramo = lista[Math.max(0, indice)];

    if (abajo) {
      // Seccion alta sin terminar: se recorre por dentro, sin pasarse de su final.
      if (y < tramo.fin - MARGEN) {
        if (y + evento.deltaY > tramo.fin) {
          evento.preventDefault();
          ir(tramo.fin);
        }
        return;
      }
      const siguiente = lista[indice + 1];
      if (!siguiente) return;
      evento.preventDefault();
      ir(siguiente.inicio);
    } else {
      if (y > tramo.inicio + MARGEN) {
        // Seccion alta: se sube por dentro hasta su inicio.
        if (tramo.fin - tramo.inicio > MARGEN && y + evento.deltaY > tramo.inicio) return;
        evento.preventDefault();
        ir(tramo.inicio);
        return;
      }
      const anterior = lista[indice - 1];
      if (!anterior) return;
      evento.preventDefault();
      // Si la anterior es alta, se llega a su final (lo ultimo que se vio de ella al bajar).
      ir(anterior.fin);
    }
  }, { passive: false });
}

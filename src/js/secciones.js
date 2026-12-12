// Salto de la portada en el blog (pagina-06-blog.html), con mouse o trackpad.
// Desde la portada, un giro de la rueda hacia abajo lleva de una vez al inicio de la seccion de abajo
// (vivencias), y al estar ahi, un giro hacia arriba regresa a la portada. Del resto de la pagina para
// abajo el scroll es libre, como en cualquier pagina.
// Con el dedo lo hace el CSS (scroll-snap solo entre la portada y vivencias, ver blog-comun.less).

// Tras el salto se ignoran los giros hasta que la rueda se quede quieta este tiempo: un deslizamiento
// del trackpad sigue mandando giros (inercia) hasta un par de segundos despues de soltarlo.
const QUIETUD = 260;
const MARGEN = 4;

export function iniciarSecciones() {
  const portada = document.querySelector('.lab-portada');
  const siguiente = portada?.nextElementSibling;
  if (!portada || !siguiente) return;
  const conMouse = window.matchMedia('(hover: hover) and (pointer: fine)');
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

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
    if (ocupado) {
      evento.preventDefault();
      esperarQuietud(); // la inercia sigue: se alarga la espera
      return;
    }

    const y = window.scrollY;
    const limite = Math.round(siguiente.getBoundingClientRect().top + y); // inicio de la seccion de abajo
    const abajo = evento.deltaY > 0;

    // Todavia se ve la portada: hacia abajo salta a la seccion siguiente y hacia arriba a la portada.
    if (y < limite - MARGEN) {
      if (abajo || y > 0) {
        evento.preventDefault();
        ir(abajo ? limite : 0);
      }
      return;
    }
    // Justo al inicio de la seccion de abajo, un giro hacia arriba regresa a la portada.
    if (!abajo && y <= limite + MARGEN) {
      evento.preventDefault();
      ir(0);
      return;
    }
    // Subiendo rapido no se pasa a media portada: se detiene al inicio de la seccion de abajo.
    if (!abajo && y + evento.deltaY < limite) {
      evento.preventDefault();
      window.scrollTo({ top: limite, behavior: 'auto' });
    }
    // En todo lo demas, scroll libre.
  }, { passive: false });
}

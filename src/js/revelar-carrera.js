// Hace aparecer con suavidad los elementos con data-revelar cuando entran en pantalla,
// y deja que la portada empiece a moverse solo cuando la pantalla de carga ya se fue.
// Sin IntersectionObserver o con "reducir movimiento" no hace nada y todo queda visible.

// Retrasos (ms) de los hijos de un grupo: cada paso es mas corto que el anterior,
// para que se sienta como una ola y no como un metronomo. Pasado el sexto, entran juntos.
const RETRASOS = [0, 60, 105, 140, 165, 180];

// Llama a "cuando" en cuanto la pantalla de carga se oculta (o enseguida si no existe).
function alTerminarCarga(cuando) {
  const carga = document.querySelector('.carga');
  if (!carga || !carga.isConnected || carga.classList.contains('carga--oculta')) {
    cuando();
    return;
  }
  const vigilante = new MutationObserver(() => {
    if (carga.classList.contains('carga--oculta') || !carga.isConnected) {
      vigilante.disconnect();
      cuando();
    }
  });
  vigilante.observe(carga, { attributes: true, attributeFilter: ['class'] });
  window.setTimeout(() => {
    vigilante.disconnect();
    cuando();
  }, 4500); // seguro: nunca dejar la pagina esperando
}

export function iniciarRevelarCarrera() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // La portada espera a la carga: su animacion arranca cuando esta clase se quita.
  const raiz = document.documentElement;
  raiz.classList.add('espera-carga');
  alTerminarCarga(() => raiz.classList.remove('espera-carga'));

  const elementos = document.querySelectorAll('[data-revelar]');
  if (!elementos.length || !('IntersectionObserver' in window)) return;

  document.querySelectorAll('[data-revelar-grupo]').forEach((grupo) => {
    [...grupo.children].forEach((hijo, i) => {
      hijo.style.setProperty('--retraso', `${RETRASOS[Math.min(i, RETRASOS.length - 1)]}ms`);
    });
  });

  raiz.classList.add('js-revelar');

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        // Si la pagina salta mas abajo (ancla, recarga a medio scroll), lo que quedo arriba se muestra tambien.
        const quedoArriba = entrada.boundingClientRect.bottom < 0;
        if (!entrada.isIntersecting && !quedoArriba) continue;
        entrada.target.classList.add('revelar--visible');
        observador.unobserve(entrada.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  alTerminarCarga(() => elementos.forEach((elemento) => observador.observe(elemento)));

  // Red de seguridad: un salto largo (ancla, tecla Fin) puede pasar de largo sin avisar al observador.
  // Lo que ya quedo por encima de la pantalla se muestra de una vez.
  let esperando = false;
  window.addEventListener(
    'scroll',
    () => {
      if (esperando) return;
      esperando = true;
      window.requestAnimationFrame(() => {
        esperando = false;
        elementos.forEach((elemento) => {
          if (elemento.classList.contains('revelar--visible')) return;
          if (elemento.getBoundingClientRect().bottom < 0) {
            elemento.classList.add('revelar--visible');
            observador.unobserve(elemento);
          }
        });
      });
    },
    { passive: true }
  );
}

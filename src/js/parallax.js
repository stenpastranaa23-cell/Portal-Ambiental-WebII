// Parallax suave: los elementos con data-parallax="0.2" se desplazan mas lento que la pagina.
// Solo escribe la variable --desplazo (en px); el CSS la usa con la propiedad "translate".
// Sin "reducir movimiento" y solo mientras el elemento esta en pantalla.

export function iniciarParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const elementos = [...document.querySelectorAll('[data-parallax]')];
  if (!elementos.length) return;

  const visibles = new Set();
  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (isIntersecting) visibles.add(target);
      else visibles.delete(target);
    }
    actualizar();
  });
  elementos.forEach((elemento) => observador.observe(elemento));

  function actualizar() {
    const centro = window.innerHeight / 2;
    visibles.forEach((elemento) => {
      const caja = elemento.getBoundingClientRect();
      const factor = parseFloat(elemento.dataset.parallax) || 0.2;
      const distancia = caja.top + caja.height / 2 - centro;
      elemento.style.setProperty('--desplazo', `${(-distancia * factor).toFixed(1)}px`);
    });
  }

  let esperando = false;
  window.addEventListener(
    'scroll',
    () => {
      if (esperando) return;
      esperando = true;
      window.requestAnimationFrame(() => {
        esperando = false;
        actualizar();
      });
    },
    { passive: true }
  );
}

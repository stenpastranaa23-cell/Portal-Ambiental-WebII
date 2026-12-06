// Pantalla de carga: se muestra un minimo de tiempo y se retira cuando la pagina termina de cargar.

const TIEMPO_MINIMO = 1000;
const TIEMPO_MAXIMO = 4000;

export function iniciarCarga() {
  const carga = document.querySelector('.carga');
  if (!carga) return;

  const ocultar = () => {
    carga.classList.add('carga--oculta');
    carga.addEventListener('transitionend', () => carga.remove(), { once: true });
    window.setTimeout(() => carga.remove(), 1200);
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ocultar();
    return;
  }

  const inicio = Date.now();
  const terminar = () => {
    window.setTimeout(ocultar, Math.max(0, TIEMPO_MINIMO - (Date.now() - inicio)));
  };

  if (document.readyState === 'complete') terminar();
  else window.addEventListener('load', terminar);

  window.setTimeout(ocultar, TIEMPO_MAXIMO);
}

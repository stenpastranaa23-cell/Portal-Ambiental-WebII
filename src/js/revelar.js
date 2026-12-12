// Animacion al hacer scroll: todo elemento con la clase "revelar" aparece al entrar en pantalla.
// Sirve en cualquier pagina; con --retraso: 1, 2… se escalonan los elementos de un grupo.
// "revelar-grupo" marca un contenedor cuyos hijos se animan con su propio CSS (por ejemplo,
// franjas que se abren con clip-path: un elemento recortado por completo no se puede observar).

export function iniciarRevelar() {
  const elementos = document.querySelectorAll('.revelar, .revelar-grupo');
  if (elementos.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    elementos.forEach((elemento) => elemento.classList.add('revelar--visible'));
    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('revelar--visible');
        observador.unobserve(entrada.target);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  elementos.forEach((elemento) => observador.observe(elemento));
}

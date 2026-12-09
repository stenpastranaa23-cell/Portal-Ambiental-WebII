// Galería: abre la foto en grande. Se cierra con ×, clic fuera o Escape.

export function iniciarGaleria() {
  const visor = document.querySelector('.visor');
  if (!visor) return;

  const grande = visor.querySelector('.visor__foto');

  document.querySelectorAll('.galeria__enlace').forEach((enlace) => {
    enlace.addEventListener('click', (evento) => {
      evento.preventDefault();
      const foto = enlace.querySelector('img');
      grande.src = enlace.href;
      grande.alt = foto.alt;
      visor.showModal();
    });
  });

  visor.addEventListener('click', (evento) => {
    if (evento.target === visor || evento.target.closest('.visor__cerrar')) visor.close();
  });
}
// Tarjetas "¿Sabias que?": se dan vuelta al tocarlas (con teclado tambien, porque son botones).

export function iniciarDatosCuriosos() {
  for (const tarjeta of document.querySelectorAll('.dato')) {
    tarjeta.addEventListener('click', () => {
      const volteada = tarjeta.getAttribute('aria-pressed') === 'true';
      tarjeta.setAttribute('aria-pressed', String(!volteada));
    });
  }
}

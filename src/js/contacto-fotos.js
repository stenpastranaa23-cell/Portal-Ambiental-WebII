export function iniciarFotosContacto() {
  const fotos = document.querySelectorAll('.contacto__foto');
  const clase = 'contacto__foto--seleccionada';

  fotos.forEach((foto) => {
    foto.addEventListener('click', () => {
      const yaSeleccionada = foto.classList.contains(clase);
      fotos.forEach((otra) => otra.classList.remove(clase));
      if (!yaSeleccionada) foto.classList.add(clase);
    });
  });
}
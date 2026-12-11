// Acordeon de fotos: un panel abierto a la vez (clic, teclado o pasar el mouse).
// Sirve para cualquier [data-acordeon] de cualquier pagina.

export function iniciarAcordeon() {
  const puedeApuntar = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelectorAll('[data-acordeon]').forEach((acordeon) => {
    const paneles = [...acordeon.querySelectorAll('.acordeon__panel')];

    const abrir = (elegido) => {
      paneles.forEach((panel) => {
        const activo = panel === elegido;
        panel.classList.toggle('acordeon__panel--activo', activo);
        panel.querySelector('.acordeon__boton')?.setAttribute('aria-expanded', String(activo));
      });
    };

    paneles.forEach((panel) => {
      const boton = panel.querySelector('.acordeon__boton');
      boton?.addEventListener('click', () => abrir(panel));
      boton?.addEventListener('focus', () => abrir(panel));
      if (puedeApuntar) panel.addEventListener('mouseenter', () => abrir(panel));
    });
  });
}

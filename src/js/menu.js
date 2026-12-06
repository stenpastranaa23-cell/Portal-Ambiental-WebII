// Menu de hamburguesa: se abre con el boton, se cierra al hacer clic fuera o con Escape.

export function iniciarMenu() {
  const boton = document.getElementById('btn-menu');
  const panel = document.getElementById('menu-panel');
  if (!boton || !panel) return;

  const cerrar = () => {
    panel.classList.remove('menu-panel--abierto');
    boton.setAttribute('aria-expanded', 'false');
  };

  boton.addEventListener('click', () => {
    const abierto = panel.classList.toggle('menu-panel--abierto');
    boton.setAttribute('aria-expanded', abierto);
  });

  document.addEventListener('click', (evento) => {
    if (!panel.contains(evento.target) && !boton.contains(evento.target)) cerrar();
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && panel.classList.contains('menu-panel--abierto')) {
      cerrar();
      boton.focus();
    }
  });
}

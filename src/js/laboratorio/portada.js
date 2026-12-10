// Portada del laboratorio: al bajar, el titulo se va y suben las ultimas publicaciones de Instagram.
// Solo marca data-estado; la animacion la hace el CSS (ver .lab-portada en laboratorio.less).

export function iniciarPortada() {
  const portada = document.querySelector('.lab-portada');
  if (!portada) return;
  let pendiente = false;

  // Basta bajar un poco para que la animacion corra entera; volver arriba la deshace.
  function pintar() {
    pendiente = false;
    const bajado = -portada.getBoundingClientRect().top;
    if (bajado > 40) portada.dataset.estado = 'abierta';
    else if (bajado < 10) portada.dataset.estado = 'cerrada';
  }

  const pedir = () => {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(pintar);
    }
  };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  pintar();

  cargarInsercionesInstagram();
}

// El script oficial de Instagram convierte cada <blockquote class="instagram-media"> en la publicacion.
function cargarInsercionesInstagram() {
  if (window.instgrm) {
    window.instgrm.Embeds.process();
    return;
  }
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.instagram.com/embed.js';
  document.body.append(script);
}

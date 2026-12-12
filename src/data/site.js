// Datos que comparten todas las paginas. Se editan aqui y cambian en todo el sitio.

export const sitio = {
  nombre: 'Ingeniería Ambiental · UNICAH',
  logo: 'img/optimizadas/logo-ambiental.webp',
  whatsapp: 'https://wa.me/50495000315',
  instagram: 'https://www.instagram.com/ambientalunicah',
  carrera: 'https://www.unicah.edu/carrera/ingenieria-ambiental/',
  becas: 'https://www.unicah.edu/becas-pregrado/',
  // Enlace directo a la carrera en el sitio oficial (no a la portada de la UNICAH)
  unicah: 'https://www.unicah.edu/carrera/ingenieria-ambiental/',
};

// Menu de hamburguesa: grupos con sus enlaces. La pagina actual se marca sola.
export const menu = [
  {
    categoria: 'SOBRE LA CARRERA',
    enlaces: [
      { texto: 'Inicio', href: 'index.html' },
      { texto: 'Sobre la Carrera', href: 'pagina-02-carrera.html' },
      { texto: 'Plan de Estudio', href: 'pagina-03-plan-estudio.html' },
      { texto: 'Simulaciones', href: 'pagina-10-simulaciones.html' },
    ],
  },
  {
    categoria: 'COMUNIDAD',
    enlaces: [
      { texto: 'Únete / Vida Estudiantil', href: 'pagina-04-vida-estudiantil.html' },
      { texto: 'Galería', href: 'pagina-05-galeria.html' },
    ],
  },
  {
    categoria: 'RECURSOS',
    enlaces: [
      { texto: 'Blog', href: 'pagina-06-blog.html' },
      { texto: 'Contacto', href: 'pagina-07-contacto.html' },
      { texto: 'Súmate', href: 'pagina-08-sumate.html' },
      { texto: 'Preguntas Frecuentes', href: 'pagina-09-preguntas.html' },
    ],
  },
];

// Redes del pie de pagina.
export const redes = [
  { texto: 'WhatsApp', href: sitio.whatsapp, icono: 'img/optimizadas/red-whatsapp.webp' },
  { texto: 'Instagram', href: sitio.instagram, icono: 'img/optimizadas/red-instagram.webp' },
  { texto: 'UNICAH', href: sitio.unicah, icono: 'img/optimizadas/red-unicah.webp' },
];

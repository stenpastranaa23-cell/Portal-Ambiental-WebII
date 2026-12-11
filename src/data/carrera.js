// Datos de Sobre la Carrera. Lo que la Facultad no ha confirmado queda como [falta el dato].
// Los iconos son trazos SVG de 24x24 (un solo trazo por area), dibujados para este portal.

export const carrera = {
  // Foto de la portada. Para cambiarla, basta con cambiar esta linea.
  // Otras dos opciones del repositorio: 'img/Inicio/IMGHero2.jpg' (estudiante con libros en el campus)
  // y 'img/galeria/galeria-05.jpg' (practica de campo en un rio).
  portada: {
    imagen: 'img/vida-estudiantil/hero.jpg',
    alt: 'Cuatro estudiantes de Ingeniería Ambiental leyendo libros sobre contaminación del aire y residuos sólidos',
    ancho: 1600,
    alto: 1200,
    titulo: 'Sobre la Carrera',
    texto: 'Ingeniería Ambiental en la UNICAH. El desarrollo sostenible es el eje de nuestra carrera.',
    dato: '60 asignaturas',
  },
  areas: [
    { nombre: 'Agua', icono: 'M12 3.5C12 3.5 5.5 10.2 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10.2 12 3.5 12 3.5Z' },
    { nombre: 'Aire', icono: 'M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 14h15a2.5 2.5 0 1 1-2.5 2.5' },
    { nombre: 'Suelo', icono: 'M3 8l9-4 9 4-9 4-9-4ZM3 12.5l9 4 9-4M3 17l9 4 9-4' },
    { nombre: 'Desechos sólidos', icono: 'M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5' },
    { nombre: 'Cuencas', icono: 'M3 16l5.5-8 3.5 4.5 2.5-3L21 16H3ZM3 20c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1' },
    { nombre: 'Energías renovables', icono: 'M12 11V21M9 21h6M12 11V3M12 11l-6.5 3.8M12 11l6.5 3.8' },
  ],
  // Fotos reales de la galeria del repositorio (aporte del equipo, no pedido por la Facultad).
  galeria: [
    { src: 'img/galeria/galeria-13.jpeg', alt: 'Estudiantes de Ingeniería Ambiental frente a paneles solares durante una visita', ancho: 1200, alto: 800 },
    { src: 'img/galeria/galeria-05.jpg', alt: 'Docente dentro de una quebrada durante una práctica de campo', ancho: 1200, alto: 900 },
    { src: 'img/galeria/galeria-04.jpg', alt: 'Estructura de agua rodeada de vegetación', ancho: 1200, alto: 800 },
    { src: 'img/galeria/galeria-15.jpg', alt: 'Grupo de estudiantes con cascos en una visita técnica', ancho: 1200, alto: 800 },
  ],
  campoLaboral: [
    'Instituciones y otras organizaciones',
    'ONG',
    'Organizaciones privadas',
    'Consultoras',
  ],
};

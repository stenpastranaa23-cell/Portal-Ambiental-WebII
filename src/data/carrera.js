// Datos de Sobre la Carrera. Los textos vienen del Proyecto 1 (Portales Web 1).
// Los iconos son trazos SVG de 24x24 (un solo trazo por area), dibujados para este portal.

export const carrera = {
  // Foto de la portada. Para cambiarla, basta con cambiar esta linea.
  // Otras dos opciones del repositorio: 'img/Inicio/IMGHero2.jpg' (estudiante con libros en el campus)
  // y 'img/galeria/galeria-05.jpg' (practica de campo en un rio).
  portada: {
    // Misma foto que la portada del Proyecto 1 (Portales Web 1).
    imagen: 'img/Inicio/inicio-decano-fondo.jpeg',
    alt: 'Grupo de estudiantes de Ingeniería Ambiental frente a una planta de paneles solares durante una gira',
    ancho: 1600,
    alto: 900,
    titulo: 'Ingeniería Ambiental',
    texto: 'Formamos profesionales capaces de prevenir, evaluar y dar solución a los problemas ambientales que enfrenta Honduras, combinando ciencia, ingeniería y gestión responsable de los recursos naturales.',
    dato: '60 asignaturas',
  },
  // Textos tomados del Proyecto 1 (Portales Web 1), que sirve de maqueta.
  queEs: [
    'Es la carrera encargada de estudiar, prevenir y resolver los problemas que la actividad humana genera sobre el aire, el agua, el suelo y los ecosistemas. El ingeniero ambiental diseña soluciones técnicas, desde sistemas de tratamiento de agua hasta planes de gestión de residuos, y evalúa el impacto ambiental de proyectos de construcción, industria y desarrollo urbano antes de que se ejecuten.',
    'En UNICAH, la carrera combina fundamentos de ingeniería con trabajo de campo real: los estudiantes no solo aprenden la teoría en el aula, también visitan laboratorios, plantas de tratamiento y zonas protegidas para entender el problema donde realmente ocurre.',
  ],
  // Perfil oficial, tomado de la pagina de la carrera: https://www.unicah.edu/ingenieria-ambiental
  perfil: {
    intro: 'Estudiar Ingeniería Ambiental en la UNICAH te preparará para ser un profesional altamente capacitado, con las habilidades necesarias para diseñar, implementar y gestionar soluciones que promuevan la sostenibilidad y protejan el medio ambiente.',
    competencias: [
      { titulo: 'Gestión de recursos naturales', texto: 'Desarrolla estrategias para la conservación y uso sostenible de recursos como agua, suelo y biodiversidad, asegurando su disponibilidad para futuras generaciones.' },
      { titulo: 'Evaluación de impacto ambiental', texto: 'Realiza estudios para identificar, evaluar y mitigar los efectos de proyectos y actividades humanas sobre el medio ambiente, cumpliendo con normativas y regulaciones ambientales.' },
      { titulo: 'Diseño de tecnologías limpias', texto: 'Implementa y promueve tecnologías que reducen el impacto ambiental, mejorando la eficiencia energética y minimizando la generación de residuos.' },
      { titulo: 'Gestión de residuos', texto: 'Desarrolla e implementa sistemas de manejo de residuos sólidos y líquidos, fomentando el reciclaje y la reutilización para reducir la contaminación.' },
      { titulo: 'Educación y sensibilización ambiental', texto: 'Diseña programas de educación y concienciación para comunidades y organizaciones, promoviendo prácticas sostenibles y responsables.' },
      { titulo: 'Consultoría ambiental', texto: 'Brinda asesoría a empresas e instituciones en la implementación de políticas y prácticas que favorezcan la sostenibilidad y el cumplimiento normativo.' },
      { titulo: 'Planificación y desarrollo urbano sostenible', texto: 'Colabora en la creación de ciudades que integren principios de sostenibilidad, fomentando la movilidad sostenible y el desarrollo de espacios verdes.' },
      { titulo: 'Investigación y desarrollo', texto: 'Participa en proyectos de investigación para desarrollar nuevas metodologías y tecnologías que contribuyan a la solución de problemas ambientales.' },
    ],
    cierre: 'La formación en la UNICAH te permitirá adquirir las competencias necesarias para enfrentar los desafíos ambientales actuales y futuros, combinando conocimientos técnicos con un compromiso ético y social. Estarás preparado para ser un líder en el campo de la ingeniería ambiental, contribuyendo al bienestar de las comunidades y al equilibrio del entorno natural.',
  },
  duracion: 'La carrera se cursa en 4 años, con 60 asignaturas distribuidas entre Matemáticas, Ciencias Básicas, Ciencias de la Ingeniería, Diseño de la Ingeniería y Formación Complementaria, bajo modalidad presencial con prácticas de laboratorio y giras de campo incluidas en varias asignaturas.',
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
    { titulo: 'Sector público', texto: 'Secretaría de Energía, Recursos Naturales, Ambiente y Minas (MiAmbiente+), alcaldías municipales, ENEE, SANAA.' },
    { titulo: 'Sector privado', texto: 'Empresas de consultoría ambiental, agroindustria, minería, construcción y manufactura que necesitan cumplir normativa ambiental.' },
    { titulo: 'ONG y cooperación internacional', texto: 'Organizaciones de conservación, proyectos de cooperación internacional y organismos multilaterales enfocados en sostenibilidad.' },
    { titulo: 'Investigación y academia', texto: 'Centros de investigación ambiental y docencia universitaria, con posibilidad de continuar estudios de posgrado.' },
  ],
};

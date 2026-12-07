// Contenido de la pagina de Inicio. Se edita aqui; la plantilla y el mapa lo leen de este archivo.

export const hero = {
  titulo: '¿Aceptas el reto?',
  subtitulo: 'Honduras necesita líderes',
  resaltado: 'ambientales.',
  descripcion:
    'Pasa de la preocupación a la acción. Conviértete en el profesional que diseña soluciones de desarrollo sostenible para nuestras comunidades e industrias.',
  boton: 'CONOCE LA CARRERA ↓',
  imagenes: [
    { src: 'img/Inicio/IMGHero2.jpg', alt: 'Estudiante de Ingeniería Ambiental' },
    { src: 'img/Inicio/IMG_INHero).jpg', alt: 'Estudiante de Ingeniería Ambiental en campo' },
  ],
};

// C1: titulo mas invitativo y sin "seis caminos".
export const caminos = {
  etiqueta: 'CONÓCENOS',
  titulo: 'Conoce nuestra carrera',
  tarjetas: [
    { nombre: 'Conoce la carrera', texto: 'Qué aprenderás y cómo la ingeniería ambiental cuida nuestra casa común.', href: 'pagina-02-carrera.html', imagen: 'img/Inicio/camino-01-carrera.png' },
    { nombre: 'Vida estudiantil', texto: 'Giras, prácticas de campo y una comunidad que aprende junta.', href: 'pagina-04-vida-estudiantil.html', imagen: 'img/Inicio/camino-02-unete.jpg' },
    { nombre: 'Plan de estudio', texto: 'La ruta de la carrera, de la teoría a la práctica, período por período.', href: 'pagina-03-plan-estudio.html', imagen: 'img/Inicio/camino-03-plan.jpeg' },
    { nombre: 'Galería', texto: 'Momentos reales de estudiantes en el aula y en el campo.', href: 'pagina-05-galeria.html', imagen: 'img/Inicio/camino-04-galeria.jpg' },
    { nombre: 'Contacto', texto: 'Escríbenos y resuelve tus dudas antes de decidir.', href: 'pagina-07-contacto.html', imagen: 'img/Inicio/camino-05-contacto.jpg' },
    { nombre: 'Súmate', texto: 'Colabora con becas, equipo y alianzas que fortalecen la formación.', href: 'pagina-08-sumate.html', imagen: 'img/Inicio/camino-06-sumate.jpg' },
  ],
};

// C9: el desarrollo sostenible se muestra como eje de la carrera.
export const eje = {
  etiqueta: 'NUESTRO EJE',
  titulo: 'Desarrollo sostenible',
  texto:
    'Todo lo que se estudia en la carrera parte de una idea: atender las necesidades de hoy sin comprometer los recursos de quienes vienen después.',
  pilares: [
    { nombre: 'Ambiente', texto: 'Agua, aire, suelo y biodiversidad bajo cuidado.' },
    { nombre: 'Sociedad', texto: 'Soluciones pensadas con y para las comunidades.' },
    { nombre: 'Economía', texto: 'Proyectos e industrias que producen sin agotar.' },
  ],
};

// C17: mensaje "casa comun".
export const decano = {
  fondo: 'img/Inicio/inicio-decano-fondo.jpeg',
  fondoAlt: 'Estudiantes de Ingeniería Ambiental en gira de campo',
  perfil: 'img/Inicio/inicio-decano-perfil.jpeg',
  perfilAlt: 'Osmer Ponce, Decano',
  cita: 'Formamos a quienes Honduras necesita para cuidar nuestra casa común.',
  autor: 'Osmer Ponce',
  cargo: 'Decano, Facultad de Ingeniería Ambiental',
};

// D3: cada visita lleva lugar, tipo de proyecto y foto. El tipo define el icono del mapa.
// Faltan por agregar las visitas que entregue la Facultad: basta con sumar un objeto a `sitios`.
export const tiposVisita = {
  comunidad: { etiqueta: 'Comunidad y agua potable', simbolo: '💧', color: '#2f80a8' },
  hidroelectrica: { etiqueta: 'Hidroeléctrica', simbolo: '⚡', color: '#c98a4b' },
  municipalidad: { etiqueta: 'Municipalidad', simbolo: '🏛', color: '#6b5b95' },
  parque: { etiqueta: 'Parque nacional', simbolo: '🌲', color: '#3f7d3a' },
};

export const mapa = {
  etiqueta: 'TRABAJO DE CAMPO',
  titulo: 'Dónde hemos estado',
  descripcion:
    'Cada punto es una visita real de la Facultad: toca uno para ver el lugar, el tipo de proyecto y una foto.',
  centro: [14.6, -86.8],
  zoom: 7,
  sitios: [
    {
      lugar: 'Intibucá',
      departamento: 'Intibucá',
      tipo: 'comunidad',
      proyecto: 'Visita a comunidades rurales para conocer proyectos de agua potable.',
      lat: 14.3167,
      lng: -88.1833,
      foto: 'img/Inicio/mapa-intibucua-agua-potable.jpeg',
    },
  ],
};

export const instagram = {
  etiqueta: 'SÍGUENOS',
  titulo: 'Últimas publicaciones',
  perfil: 'https://www.instagram.com/ambientalunicah',
  publicaciones: [
    'https://www.instagram.com/reel/DbeaRHDgZTI/',
    'https://www.instagram.com/reel/DbeSVFfI4uc/',
    'https://www.instagram.com/p/Dba5k9gkfQ7/',
    'https://www.instagram.com/p/DbEKjoelUpY/',
    'https://www.instagram.com/p/DVy5L5fkewZ/',
  ],
};

// C3: cifra oficial de asignaturas = 60.
export const descargas = {
  etiqueta: 'RECURSOS',
  titulo: 'Descarga y comparte',
  archivos: [
    { nombre: 'Folleto de la carrera', texto: 'Resumen visual de la carrera, perfil de egreso y campo laboral.', href: 'docs/Folleto_ING_A.pdf' },
    { nombre: 'Malla curricular', texto: 'Las 60 asignaturas, créditos y períodos en un solo documento.', href: 'docs/malla-curricular.pdf' },
  ],
};

// C4: posicionamiento sin limitarse a Honduras. El numero de egresados (100+) esta
// pendiente del dato que confirme la Facultad: se cambia solo aqui.
export const cifras = {
  etiqueta: 'POSICIONAMIENTO',
  titulo: 'Un referente en Honduras y el mundo',
  items: [
    { hasta: 1993, sufijo: '', texto: 'Una de las primeras carreras de Ingeniería Ambiental del país' },
    { hasta: 30, sufijo: '+', texto: 'Años formando ingenieros ambientales con visión local y global' },
    { hasta: 100, sufijo: '+', texto: 'Egresados trabajando en gestión ambiental en Honduras y el mundo' },
  ],
};

// C5: la lista crece sola; la Facultad enviara mas actores. Se corrigieron dos logos
// que en Web I tenian el nombre cambiado (Amitigra y TECDEA).
export const aliados = {
  etiqueta: 'ALIADOS',
  titulo: 'Con quiénes trabajamos',
  nota: 'Estos son solo algunos de nuestros aliados: trabajamos con muchas más organizaciones e instituciones.',
  lista: [
    { nombre: 'SERNA', logo: 'img/Inicio/aliado-01-serna.png' },
    { nombre: 'Fundación Amitigra', logo: 'img/Inicio/Amitigra.png' },
    { nombre: 'ICF', logo: 'img/Inicio/aliado-02-icf.jpg' },
    { nombre: 'Unidad de Gestión Ambiental Municipal', logo: 'img/Inicio/aliado-03-municipalidad.png' },
    { nombre: 'Cementos Argos', logo: 'img/Inicio/aliado-04-argos.jpg' },
    { nombre: 'ONU', logo: 'img/Inicio/aliado-14-onu.jpg' },
    { nombre: 'Alcaldía Municipal del Distrito Central', logo: 'img/Inicio/AMDC.jpg' },
    { nombre: 'TECDEA', logo: 'img/Inicio/TECDEA.jpg' },
  ],
};

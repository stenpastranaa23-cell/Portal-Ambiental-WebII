// Contenido de la pagina de Inicio. Se edita aqui; la plantilla y el mapa lo leen de este archivo.

// Portada: cada diapositiva es una tarjeta que se abre y llena la pantalla.
// C1: la portada invita a conocer la carrera (sin "seis caminos").
export const portada = {
  etiqueta: 'CONÓCENOS',
  titulo: 'Conoce nuestra carrera',
  diapositivas: [
    {
      lugar: 'Ingeniería Ambiental · UNICAH',
      titulo: '¿Aceptas el reto?',
      subtitulo: 'Honduras y el mundo necesitan líderes',
      resaltado: 'ambientales.',
      texto: 'Pasa de la preocupación a la acción: conviértete en el profesional que diseña soluciones de desarrollo sostenible para comunidades e industrias.',
      boton: 'Conoce la carrera',
      href: 'pagina-02-carrera.html',
      imagen: 'img/Inicio/IMGHero2.jpg',
      corto: 'Inicio',
    },
    {
      lugar: 'Sobre la carrera',
      titulo: 'Conoce la carrera',
      texto: 'Qué aprenderás y cómo la ingeniería ambiental cuida nuestra casa común.',
      boton: 'Ver la carrera',
      href: 'pagina-02-carrera.html',
      imagen: 'img/galeria/IMG_4953.JPG.jpeg',
      corto: 'La carrera',
    },
    {
      lugar: 'Comunidad',
      titulo: 'Vida estudiantil',
      texto: 'Giras, prácticas de campo y una comunidad que aprende junta, de la teoría a la práctica.',
      boton: 'Ver vida estudiantil',
      href: 'pagina-04-vida-estudiantil.html',
      imagen: 'img/galeria/IMG_3057.JPG.jpg',
      corto: 'Vida estudiantil',
    },
    {
      lugar: 'Formación',
      titulo: 'Plan de estudio',
      texto: 'La ruta de la carrera período por período: 60 asignaturas que van del aula al campo.',
      boton: 'Ver el plan',
      href: 'pagina-03-plan-estudio.html',
      imagen: 'img/galeria/IMG_3055.JPG (1).jpg',
      corto: 'Plan de estudio',
    },
    {
      lugar: 'Comunidad',
      titulo: 'Galería',
      texto: 'Momentos reales de estudiantes en plantas, cuencas, parques y laboratorios.',
      boton: 'Ver la galería',
      href: 'pagina-05-galeria.html',
      imagen: 'img/galeria/galeria-15.jpg',
      corto: 'Galería',
    },
    {
      lugar: 'Recursos',
      titulo: 'Súmate',
      texto: 'Colabora con becas, equipo y alianzas que fortalecen la formación ambiental.',
      boton: 'Quiero sumarme',
      href: 'pagina-08-sumate.html',
      imagen: 'img/galeria/galeria-18.jpeg',
      corto: 'Súmate',
    },
    {
      lugar: 'Recursos',
      titulo: 'Contacto',
      texto: 'Escríbenos y resuelve tus dudas antes de decidir.',
      boton: 'Contáctanos',
      href: 'pagina-07-contacto.html',
      imagen: 'img/galeria/IMG_3053.JPG.jpg',
      corto: 'Contacto',
    },
  ],
};

// C9: el desarrollo sostenible se muestra como eje de la carrera.
// `icono` es el trazo SVG (24x24) que se dibuja en cada tarjeta.
export const eje = {
  etiqueta: 'NUESTRO EJE',
  titulo: 'Desarrollo sostenible',
  texto:
    'Todo lo que se estudia en la carrera parte de una idea: atender las necesidades de hoy sin comprometer los recursos de quienes vienen después.',
  fondo: 'img/galeria/galeria-04.jpg',
  pilares: [
    { nombre: 'Ambiente', texto: 'Agua, aire, suelo y biodiversidad: medir, proteger y restaurar.', icono: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z M2 21c0-3 1.85-5.36 5.08-6' },
    { nombre: 'Sociedad', texto: 'Soluciones pensadas con y para las comunidades.', icono: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75' },
    { nombre: 'Economía', texto: 'Proyectos e industrias que producen sin agotar.', icono: 'M22 7 13.5 15.5 8.5 10.5 2 17 M16 7h6v6' },
  ],
};

// Centro de modelacion ambiental: mapa 3D real (terreno + satelite) de Tegucigalpa con
// capas SIG, simulacion de derrame en el rio Choluteca y la estacion de calidad del aire.
// Rios y areas protegidas: OpenStreetMap (src/data/geo/tegucigalpa.json).
export const centro = {
  etiqueta: 'CENTRO DE MODELACIÓN AMBIENTAL',
  titulo: 'Modelamos el territorio',
  texto:
    'Así trabaja un ingeniero ambiental: con mapas, datos y modelos. Explora la cuenca de Tegucigalpa en 3D, simula un derrame en el río Choluteca y consulta el aire del campus.',
  centro: [-87.205, 14.075],
  modos: [
    { clave: 'sig', nombre: 'Capas SIG' },
    { clave: 'derrame', nombre: 'Derrame en el río' },
    { clave: 'aire', nombre: 'Calidad del aire' },
  ],
  capas: [
    { clave: 'satelite', nombre: 'Imagen satelital', color: '#a3b18a', activa: true },
    { clave: 'relieve', nombre: 'Relieve 3D', color: '#d6c7a1', activa: true },
    { clave: 'calles', nombre: 'Calles y carreteras', color: '#f5d48a', activa: true },
    { clave: 'edificios', nombre: 'Edificios 3D', color: '#e8e2d4', activa: true },
    { clave: 'nombres', nombre: 'Nombres de lugares', color: '#ffffff', activa: true },
    { clave: 'rios', nombre: 'Red de ríos', color: '#7dd3fc', activa: true },
    { clave: 'areas', nombre: 'Áreas protegidas', color: '#8bc34a', activa: true },
  ],
  // Lugares para recorrer en el modo SIG (coordenadas de OpenStreetMap).
  // vista: zoom, inclinacion y giro de la camara al llegar.
  recorridos: [
    { nombre: 'Río Choluteca', tipo: 'vuelo' },
    { nombre: 'Centro histórico', lugar: [-87.2042, 14.1055], vista: [16.2, 62, 20] },
    { nombre: 'Campus UNICAH', lugar: [-87.2478, 14.0542], vista: [16, 64, -30] },
    { nombre: 'Represa Los Laureles', lugar: [-87.2407, 14.0677], vista: [14.6, 60, 120] },
    { nombre: 'Represa La Concepción', lugar: [-87.2629, 13.9888], vista: [14.2, 62, -60] },
    { nombre: 'Cerro El Picacho', lugar: [-87.1978, 14.1187], vista: [15, 66, 200] },
    { nombre: 'Parque Nacional La Tigra', lugar: [-87.12, 14.2117], vista: [12.8, 68, 160] },
  ],
  // Derrame instantaneo en el Choluteca frente al centro de Tegucigalpa.
  // masa: kg vertidos; k: decaimiento (1/dia); norma: limite de referencia en mg/L.
  // Valores de ejemplo para el modelo educativo: el modelo esta en src/js/modelo-derrame.js
  // y sus pruebas en test/modelo-derrame.test.js.
  contaminantes: [
    { nombre: 'Aguas residuales sin tratar (DBO₅)', masa: 3000, k: 0.35, norma: 50 },
    { nombre: 'Hidrocarburos (diésel)', masa: 400, k: 0.15, norma: 10 },
    { nombre: 'Químico industrial persistente', masa: 80, k: 0.02, norma: 1 },
  ],
  // Estaciones de monitoreo virtuales, en km rio abajo del vertido.
  estaciones: [5, 15, 30],
};

// D4: estacion de calidad del aire del campus (sensor PurpleAir de la UNICAH en Tegucigalpa).
export const aire = {
  etiqueta: 'EN VIVO',
  titulo: 'Calidad del aire',
  lugar: 'Campus de Tegucigalpa',
  texto:
    'La Facultad mide el aire del campus con su propia estación. Los datos son abiertos y se actualizan solos.',
  sensor: 269846,
  enlace:
    'https://map.purpleair.com/air-quality-standards-us-epa-aqi?opt=%2F1%2Flp%2Fa10%2Fp604800%2FcC0&select=269846#16/14.054234/-87.247828',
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

// D3: cada visita lleva lugar, tipo de proyecto y foto. El tipo define el color del punto
// (el mismo punto con pulso de Web I; las comunidades conservan el dorado original).
// Faltan por agregar las visitas que entregue la Facultad: basta con sumar un objeto a `sitios`.
export const tiposVisita = {
  comunidad: { etiqueta: 'Comunidad y agua potable', color: '#c98a4b' },
  hidroelectrica: { etiqueta: 'Hidroeléctrica', color: '#2f80a8' },
  municipalidad: { etiqueta: 'Municipalidad', color: '#6b5b95' },
  parque: { etiqueta: 'Parque nacional', color: '#3f7d3a' },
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

// Kai, la tortuga marina que guia la pagina de Inicio: aparece al empezar a bajar y comenta
// cada bloque.
// "seccion" es la clase del <section> en index.html.
export const guia = {
  nombre: 'Kai',
  imagen: 'img/Inicio/guia-tortuga.webp',
  saludo: '¡Hola! Soy Kai, una tortuga marina de Honduras. Te acompaño a conocer la carrera.',
  mensajes: [
    { seccion: 'cifras', texto: 'Mira esto: somos una de las primeras carreras de Ingeniería Ambiental del país, ¡desde 1993!' },
    { seccion: 'eje', texto: 'Todo lo que estudiamos gira en torno al desarrollo sostenible: ambiente, sociedad y economía.' },
    { seccion: 'centro', texto: '¡Aquí se pone bueno! Explora Tegucigalpa en 3D, simula un derrame en el río o revisa el aire del campus.' },
    { seccion: 'mapa', texto: 'Estos son lugares donde hemos hecho trabajo de campo. Toca un punto para ver la visita.' },
    { seccion: 'decano', texto: 'Escucha el mensaje de nuestro decano.' },
    { seccion: 'descargas', texto: 'Aquí puedes descargar los programas de las asignaturas.' },
    { seccion: 'instagram', texto: 'Mira lo que hacemos día a día en nuestro Instagram.' },
    { seccion: 'aliados', texto: 'Trabajamos con estas organizaciones. ¿Aceptas el reto? ¡Te esperamos!' },
  ],
};

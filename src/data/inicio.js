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
      imagen: 'img/optimizadas/portada-01.webp',
      miniatura: 'img/optimizadas/portada-01-sm.webp',
      corto: 'Inicio',
    },
    {
      lugar: 'Sobre la carrera',
      titulo: 'Conoce la carrera',
      texto: 'Qué aprenderás y cómo la ingeniería ambiental cuida nuestra casa común.',
      boton: 'Ver la carrera',
      href: 'pagina-02-carrera.html',
      imagen: 'img/optimizadas/portada-02.webp',
      miniatura: 'img/optimizadas/portada-02-sm.webp',
      corto: 'La carrera',
    },
    {
      lugar: 'Comunidad',
      titulo: 'Vida estudiantil',
      texto: 'Giras, prácticas de campo y una comunidad que aprende junta, de la teoría a la práctica.',
      boton: 'Ver vida estudiantil',
      href: 'pagina-04-vida-estudiantil.html',
      imagen: 'img/optimizadas/portada-03.webp',
      miniatura: 'img/optimizadas/portada-03-sm.webp',
      corto: 'Vida estudiantil',
    },
    {
      lugar: 'Formación',
      titulo: 'Plan de estudio',
      texto: 'La ruta de la carrera período por período: 60 asignaturas que van del aula al campo.',
      boton: 'Ver el plan',
      href: 'pagina-03-plan-estudio.html',
      imagen: 'img/optimizadas/portada-04.webp',
      miniatura: 'img/optimizadas/portada-04-sm.webp',
      corto: 'Plan de estudio',
    },
    {
      lugar: 'Comunidad',
      titulo: 'Galería',
      texto: 'Momentos reales de estudiantes en plantas, cuencas, parques y laboratorios.',
      boton: 'Ver la galería',
      href: 'pagina-05-galeria.html',
      imagen: 'img/optimizadas/portada-05.webp',
      miniatura: 'img/optimizadas/portada-05-sm.webp',
      corto: 'Galería',
    },
    {
      lugar: 'Recursos',
      titulo: 'Súmate',
      texto: 'Colabora con becas, equipo y alianzas que fortalecen la formación ambiental.',
      boton: 'Quiero sumarme',
      href: 'pagina-08-sumate.html',
      imagen: 'img/optimizadas/portada-06.webp',
      miniatura: 'img/optimizadas/portada-06-sm.webp',
      corto: 'Súmate',
    },
    {
      lugar: 'Recursos',
      titulo: 'Contacto',
      texto: 'Escríbenos y resuelve tus dudas antes de decidir.',
      boton: 'Contáctanos',
      href: 'pagina-07-contacto.html',
      imagen: 'img/optimizadas/portada-07.webp',
      miniatura: 'img/optimizadas/portada-07-sm.webp',
      corto: 'Contacto',
    },
  ],
};

// C9: el desarrollo sostenible se muestra como eje de la carrera.
// `icono` es el trazo SVG (24x24) que se dibuja en cada tarjeta.
export const eje = {
  etiqueta: 'NUESTRO EJE',
  titulo: 'Desarrollo',
  tituloFuerte: 'sostenible',
  texto:
    'Todo lo que se estudia en la carrera parte de una idea: atender las necesidades de hoy sin comprometer los recursos de quienes vienen después.',
  // Foto de cada franja: fotos de Honduras de Wikimedia Commons, recortadas en img/optimizadas/.
  // credito: autor y licencia (CC BY-SA pide nombrarlo); se muestra al pasar el mouse.
  // datos: "¿Sabías que…?" que se abre al tocar la franja (src/js/inicio.js). Cada dato lleva
  // su fuente; para agregar uno basta sumar un objeto a la lista.
  pilares: [
    {
      nombre: 'Ambiente',
      texto: 'Agua, aire, suelo y biodiversidad: medir, proteger y restaurar.',
      foto: 'img/optimizadas/pilar-ambiente.webp',
      fotoAlt: 'Cascada en el Parque Nacional La Tigra',
      credito: 'Blindc1rca, dominio público, Wikimedia Commons',
      datos: [
        { cifra: '1980', texto: 'La Tigra fue el primer parque nacional de Honduras. Su bosque nublado protege fuentes de agua de las que bebe Tegucigalpa.', fuente: 'Wikipedia', enlace: 'https://es.wikipedia.org/wiki/Parque_nacional_La_Tigra' },
        { cifra: '500 000 ha', texto: 'La Reserva de la Biosfera del Río Plátano es el área protegida más grande del país y Patrimonio Mundial de la UNESCO desde 1982.', fuente: 'UNESCO', enlace: 'https://whc.unesco.org/es/list/196' },
        { cifra: '2.º', texto: 'Las Islas de la Bahía son parte del Sistema Arrecifal Mesoamericano, el segundo arrecife de barrera más grande del mundo.', fuente: 'PNUMA', enlace: 'https://www.unep.org/es/noticias-y-reportajes/reportajes/construir-resiliencia-y-reducir-los-riesgos-para-los-arrecifes-de' },
      ],
    },
    {
      nombre: 'Sociedad',
      texto: 'Soluciones pensadas con y para las comunidades.',
      foto: 'img/optimizadas/pilar-sociedad.webp',
      fotoAlt: 'Reunión comunitaria en Barcelona, El Paraíso',
      credito: 'Masiquiri, CC BY-SA 4.0, Wikimedia Commons',
      datos: [
        { cifra: '9', texto: 'Honduras reconoce nueve pueblos indígenas y afrohondureños: lenca, maya-chortí, tolupán, nahua, tawahka, miskitu, pech, garífuna y negros de habla inglesa.', fuente: 'Gobierno de Honduras (P-PIAH)', enlace: 'https://portalunico.iaip.gob.hn/ver_archivo/MTYzODE3' },
        { cifra: '2001', texto: 'La UNESCO proclamó la lengua, la danza y la música garífunas Obra Maestra del Patrimonio Oral e Inmaterial de la Humanidad.', fuente: 'UNESCO', enlace: 'https://ich.unesco.org/es/RL/lengua-danza-y-musica-de-los-garifunas-00001' },
        { cifra: 'Juntas de agua', texto: 'En muchas aldeas el agua potable la administran los propios vecinos, organizados en juntas de agua reconocidas por la ley.', fuente: 'Wikipedia', enlace: 'https://en.wikipedia.org/wiki/Water_supply_and_sanitation_in_Honduras' },
      ],
    },
    {
      nombre: 'Economía',
      texto: 'Proyectos e industrias que producen sin agotar.',
      foto: 'img/optimizadas/pilar-economia.webp',
      fotoAlt: 'Aerogeneradores del parque eólico cerca de Tegucigalpa',
      credito: 'Fernan bth, CC BY-SA 4.0, Wikimedia Commons',
      datos: [
        { cifra: '1.º', texto: 'Honduras es el mayor productor de café de Centroamérica, y más de 100 000 familias viven de este cultivo.', fuente: 'INE / IHCAFE', enlace: 'https://ine.gob.hn/wp-content/uploads/2026/03/Boletin-Comportamiento-de-las-Exportaciones-e-Importaciones-del-cafe-2021-2025.pdf' },
        { cifra: '+50 %', texto: 'Más de la mitad de la electricidad del país ya sale de fuentes renovables: agua, sol, viento, biomasa y geotermia.', fuente: 'Energía Estratégica', enlace: 'https://www.energiaestrategica.com/honduras-apuesta-a-la-diversificacion-energetica-para-mitigar-los-impactos-del-cambio-climatico/' },
        { cifra: '80 %', texto: 'La meta del país es que el 80 % de la energía que genera sea renovable: un campo de trabajo enorme para la ingeniería ambiental.', fuente: 'Secretaría de Energía', enlace: 'https://sdgs.un.org/sites/default/files/2023-12/9.3%202023_12.%20PRESENTACIO%CC%81N%20TALLER%20SPE%20-%20SEN%20-%20Fernando%20Ramirez.pdf' },
      ],
    },
  ],
};

// Invitacion a la pagina Simulaciones: en Inicio solo va este bloque ligero (sin mapa 3D),
// para que la pagina cargue rapido. Las simulaciones viven en pagina-10-simulaciones.html.
export const laboratorio = {
  etiqueta: 'LABORATORIO VIRTUAL',
  titulo: 'Simulaciones',
  texto:
    'Simulaciones interactivas para aprender ingeniería ambiental en Tegucigalpa: recorre la ciudad en 3D, simula un derrame en el río Choluteca y conoce cómo se mide la calidad del aire.',
  href: 'pagina-10-simulaciones.html',
  boton: 'Abrir el laboratorio',
  // Cada tarjeta abre la pagina Simulaciones en esa herramienta (?modo=...).
  // tipo: que animacion lleva encima de la foto (ver index.html).
  // Fotos de Wikimedia Commons, recortadas y en WebP en img/optimizadas/; credito: autor y
  // licencia, se muestra al pasar el mouse.
  herramientas: [
    {
      tipo: 'mapa',
      modo: 'sig',
      nombre: 'Mapa 3D del territorio',
      texto: 'Satélite, relieve, calles, ríos y áreas protegidas.',
      dato: 'SIG · 14.07° N 87.19° O',
      foto: 'img/optimizadas/sim-mapa.webp',
      fotoAlt: 'Tegucigalpa y sus montañas vistas desde la Estación Espacial Internacional',
      credito: 'NASA, dominio público, Wikimedia Commons',
    },
    {
      tipo: 'derrame',
      modo: 'derrame',
      nombre: 'Derrame en el río',
      texto: 'Mira cómo viaja la mancha y cuándo llega a cada estación.',
      dato: 'MODELO · ADVECCIÓN-DISPERSIÓN',
      foto: 'img/optimizadas/sim-derrame.webp',
      fotoAlt: 'El río Choluteca a su paso por Tegucigalpa',
      credito: 'Luis Alfredo Romero, CC BY-SA 4.0, Wikimedia Commons',
    },
    {
      tipo: 'aire',
      modo: 'aire',
      nombre: 'Calidad del aire',
      texto: 'El sensor del campus y el índice de la EPA, en vivo.',
      dato: 'SENSOR · EN VIVO',
      foto: 'img/optimizadas/sim-aire.webp',
      fotoAlt: 'Edificios de Tegucigalpa con bruma sobre las montañas',
      credito: 'Luis Alfredo Romero, CC BY-SA 4.0, Wikimedia Commons',
    },
  ],
};

// C17: mensaje "casa comun".
export const decano = {
  fondo: 'img/optimizadas/decano-fondo.webp',
  fondoAlt: 'Estudiantes de Ingeniería Ambiental en gira de campo',
  perfil: 'img/optimizadas/decano-perfil.webp',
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
      foto: 'img/optimizadas/mapa-intibuca.webp',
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
    { nombre: 'SERNA', logo: 'img/optimizadas/aliado-serna.webp' },
    { nombre: 'Fundación Amitigra', logo: 'img/optimizadas/aliado-amitigra.webp' },
    { nombre: 'ICF', logo: 'img/optimizadas/aliado-icf.webp' },
    { nombre: 'Unidad de Gestión Ambiental Municipal', logo: 'img/optimizadas/aliado-ugam.webp' },
    { nombre: 'Cementos Argos', logo: 'img/optimizadas/aliado-argos.webp' },
    { nombre: 'ONU', logo: 'img/optimizadas/aliado-onu.webp' },
    { nombre: 'Alcaldía Municipal del Distrito Central', logo: 'img/optimizadas/aliado-amdc.webp' },
    { nombre: 'TECDEA', logo: 'img/optimizadas/aliado-tecdea.webp' },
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
    { seccion: 'laboratorio', texto: '¡Aquí se pone bueno! En Simulaciones recorres Tegucigalpa en 3D y simulas un derrame en el río.' },
    { seccion: 'mapa', texto: 'Estos son lugares donde hemos hecho trabajo de campo. Toca un punto para ver la visita.' },
    { seccion: 'decano', texto: 'Escucha el mensaje de nuestro decano.' },
    { seccion: 'descargas', texto: 'Aquí puedes descargar los programas de las asignaturas.' },
    { seccion: 'instagram', texto: 'Mira lo que hacemos día a día en nuestro Instagram.' },
    { seccion: 'aliados', texto: 'Trabajamos con estas organizaciones. ¿Aceptas el reto? ¡Te esperamos!' },
  ],
};

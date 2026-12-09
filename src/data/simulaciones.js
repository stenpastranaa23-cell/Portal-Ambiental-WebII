// Datos de la pagina Simulaciones (pagina-10-simulaciones.html).
// Se editan aqui; el codigo esta en src/js/centro.js (mapa 3D y derrame) y src/js/aire.js.

export const pagina = {
  etiqueta: 'LABORATORIO VIRTUAL',
  titulo: 'Simulaciones ambientales',
  texto:
    'Herramientas con las que trabaja un ingeniero ambiental: un mapa 3D real de Honduras y del mundo, un modelo de derrame para cualquier río y la calidad del aire del país, con la estación del campus.',
};

// Centro de modelacion ambiental: mapa 3D real (terreno + satelite) de Tegucigalpa con
// capas SIG, simulacion de derrame en el rio Choluteca y la estacion de calidad del aire.
// Rios y areas protegidas: OpenStreetMap (src/data/geo/tegucigalpa.json).
export const centro = {
  etiqueta: 'CENTRO DE MODELACIÓN AMBIENTAL',
  titulo: 'Modelamos el territorio',
  texto:
    'Así trabaja un ingeniero ambiental: con mapas, datos y modelos. Viaja con Kai por Honduras en 3D, simula un derrame en cualquier río y consulta el aire del país.',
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

// Recorrido guiado del modo SIG: Kai (la tortuga de Inicio) vuela por la cuenca y cuenta un
// dato en cada parada. El codigo esta en src/js/centro.js (iniciarRecorridoKai).
// lugar: [lon, lat] (sin lugar = vista general); vista: zoom, inclinacion y giro de la camara.
// Con zoom bajo (vistas de una region) la inclinacion va baja: si no, la camara ve hasta el
// horizonte y el mapa tiene que cargar muchisimo terreno.
// Cada dato lleva su fuente; si cambias un dato, cambia tambien la fuente.
export const kai = {
  nombre: 'Kai',
  imagen: 'img/Inicio/guia-tortuga.webp',
  invitacion: 'Viaja conmigo por Honduras: te muestro 10 lugares clave para la ingeniería ambiental, del bosque nublado al arrecife.',
  paradas: [
    {
      titulo: '¡Bienvenido a Honduras!',
      texto: 'Soy Kai y seré tu guía. Vamos a recorrer el país en 3D: montañas que fabrican agua, un lago en peligro, el valle que se inunda, el arrecife y la selva. En cada lugar hay un problema real que resuelve un ingeniero ambiental.',
      lugar: [-86.6, 14.85],
      vista: [6.9, 0, 0],
    },
    {
      titulo: 'Parque Nacional La Tigra',
      texto: 'Fue el primer parque nacional de Honduras, en 1980. Su bosque nublado atrapa la humedad de las nubes y protege fuentes de agua de las que bebe Tegucigalpa.',
      lugar: [-87.12, 14.2117],
      vista: [12.8, 68, 160],
      fuente: { nombre: 'Wikipedia', enlace: 'https://es.wikipedia.org/wiki/Parque_nacional_La_Tigra' },
    },
    {
      titulo: 'Lago de Yojoa',
      texto: 'Es el lago natural de agua dulce más grande del país, de unos 80 km², y sitio Ramsar desde 2005. Lo contaminan las jaulas industriales de tilapia, la agricultura y la deforestación; en 2023 el gobierno suspendió las licencias de la acuicultura industrial a gran escala.',
      lugar: [-87.985, 14.86],
      vista: [11.4, 50, -20],
      fuente: { nombre: 'AFP / Excélsior', enlace: 'https://www.excelsior.com.mx/global/honduras-lanza-plan-de-rescate-de-su-unico-lago-de-agua-dulce/1589660' },
    },
    {
      titulo: 'Represa El Cajón',
      texto: 'La central hidroeléctrica Francisco Morazán empezó a operar en 1985 y puede generar 300 megavatios. Además de dar energía, su embalse retiene las crecidas que bajarían hacia el Valle de Sula.',
      lugar: [-87.744, 15.03],
      vista: [13, 66, 40],
      fuente: { nombre: 'Wikipedia', enlace: 'https://en.wikipedia.org/wiki/El_Caj%C3%B3n_Dam_(Honduras)' },
    },
    {
      titulo: 'Valle de Sula',
      texto: 'En noviembre de 2020 las tormentas Eta e Iota desbordaron los ríos Ulúa y Chamelecón: se inundaron La Lima, Villanueva, Choloma y El Progreso, y hasta el aeropuerto quedó bajo el agua. Prevenir inundaciones es trabajo de ingeniería.',
      lugar: [-87.92, 15.43],
      vista: [10.6, 45, 10],
      fuente: { nombre: 'La Prensa', enlace: 'https://www.laprensa.hn/honduras/1423510-410/inundaciones-valle-sula-cinco-rios-crecidas-iota-lluvias-honduras' },
    },
    {
      titulo: 'Arrecife Mesoamericano',
      texto: 'Frente a las Islas de la Bahía pasa el segundo sistema de arrecifes más grande del mundo, de casi 1000 km desde México hasta Honduras. Las aguas residuales y el calentamiento del mar lo ponen en riesgo.',
      lugar: [-86.55, 16.33],
      vista: [10.8, 45, -30],
      fuente: { nombre: 'Wikipedia', enlace: 'https://en.wikipedia.org/wiki/Mesoamerican_Barrier_Reef_System' },
    },
    {
      titulo: 'Reserva del Río Plátano',
      texto: 'Es Patrimonio de la Humanidad desde 1982 y protege unas 500 000 hectáreas de selva en La Mosquitia. Desde 2011 está en la lista de patrimonio en peligro por la tala ilegal, la invasión de tierras y el narcotráfico.',
      lugar: [-85.0, 15.65],
      vista: [9.6, 40, 20],
      fuente: { nombre: 'UNESCO', enlace: 'https://whc.unesco.org/en/list/196' },
    },
    {
      titulo: 'Montaña de Celaque',
      texto: 'Aquí está el Cerro Las Minas, el punto más alto de Honduras, a unos 2850 metros. El parque se creó en 1987 y su bosque nublado es fuente de agua para las comunidades de alrededor.',
      lugar: [-88.667, 14.533],
      vista: [12.4, 62, 60],
      fuente: { nombre: 'Wikipedia', enlace: 'https://en.wikipedia.org/wiki/Celaque_National_Park' },
    },
    {
      titulo: 'Golfo de Fonseca',
      texto: 'Sus manglares, lagunas y esteros forman el Sistema de Humedales de la Zona Sur, sitio Ramsar desde 1999. La tala de mangle para hacer camaroneras es una de sus mayores amenazas.',
      lugar: [-87.45, 13.2],
      vista: [9.8, 40, -10],
      fuente: { nombre: 'Ramsar', enlace: 'https://rsis.ramsar.org/ris/1000' },
    },
    {
      titulo: 'Campus UNICAH',
      texto: '¡Llegamos a casa! Aquí estudias Ingeniería Ambiental para cuidar todo lo que acabamos de ver. ¿Qué quieres explorar ahora?',
      lugar: [-87.2478, 14.0542],
      vista: [16, 64, -30],
      final: true,
    },
  ],
};

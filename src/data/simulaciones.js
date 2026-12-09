// Datos de la pagina Simulaciones (pagina-10-simulaciones.html).
// Se editan aqui; el codigo esta en src/js/centro.js (mapa 3D y derrame) y src/js/aire.js.

export const pagina = {
  etiqueta: 'LABORATORIO VIRTUAL',
  titulo: 'Simulaciones ambientales',
  texto:
    'Herramientas con las que trabaja un ingeniero ambiental: un mapa 3D real de Tegucigalpa, un modelo de derrame en el río Choluteca y la estación de calidad del aire del campus.',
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
  // Mapa al estilo PurpleAir: ademas del sensor del campus (dato medido), el aire estimado en
  // las ciudades de Honduras con el modelo CAMS de Copernicus (servicio gratuito Open-Meteo,
  // celdas de unos 10 km). Es una estimacion, no una medicion: el mapa lo marca distinto.
  modelo: {
    nombre: 'Modelo CAMS (Copernicus) vía Open-Meteo',
    enlace: 'https://open-meteo.com/en/docs/air-quality-api',
  },
  // lugar: [lon, lat]
  ciudades: [
    // (Tegucigalpa no va: ahi esta el sensor del campus, que si mide)
    { nombre: 'San Pedro Sula', lugar: [-88.0250, 15.5042] },
    { nombre: 'La Ceiba', lugar: [-86.7822, 15.7597] },
    { nombre: 'Choluteca', lugar: [-87.1917, 13.3007] },
    { nombre: 'Comayagua', lugar: [-87.6375, 14.4514] },
    { nombre: 'El Progreso', lugar: [-87.8000, 15.4000] },
    { nombre: 'Danlí', lugar: [-86.5786, 14.0306] },
    { nombre: 'Juticalpa', lugar: [-86.2192, 14.6664] },
    { nombre: 'Catacamas', lugar: [-85.8994, 14.8481] },
    { nombre: 'Santa Rosa de Copán', lugar: [-88.7794, 14.7667] },
    { nombre: 'Siguatepeque', lugar: [-87.8333, 14.6000] },
    { nombre: 'Puerto Cortés', lugar: [-87.9411, 15.8481] },
    { nombre: 'Tela', lugar: [-87.4553, 15.7739] },
    { nombre: 'Trujillo', lugar: [-85.9572, 15.9150] },
    { nombre: 'Roatán', lugar: [-86.5167, 16.3167] },
    { nombre: 'La Esperanza', lugar: [-88.1767, 14.3111] },
    { nombre: 'Gracias', lugar: [-88.5822, 14.5878] },
    { nombre: 'Nacaome', lugar: [-87.4917, 13.5306] },
    { nombre: 'Olanchito', lugar: [-86.5747, 15.4817] },
    { nombre: 'Yoro', lugar: [-87.1333, 15.1333] },
    { nombre: 'Ocotepeque', lugar: [-89.1828, 14.4361] },
    { nombre: 'Puerto Lempira', lugar: [-83.7833, 15.2667] },
  ],
  enlace:
    'https://map.purpleair.com/air-quality-standards-us-epa-aqi?opt=%2F1%2Flp%2Fa10%2Fp604800%2FcC0&select=269846#16/14.054234/-87.247828',
};

// Recorrido guiado del modo SIG: Kai (la tortuga de Inicio) vuela por la cuenca y cuenta un
// dato en cada parada. El codigo esta en src/js/centro.js (iniciarRecorridoKai).
// lugar: [lon, lat] (sin lugar = vista general); vista: zoom, inclinacion y giro de la camara.
// Cada dato lleva su fuente; si cambias un dato, cambia tambien la fuente.
export const kai = {
  nombre: 'Kai',
  imagen: 'img/Inicio/guia-tortuga.webp',
  invitacion: 'Vuela conmigo por la cuenca de Tegucigalpa: te muestro 8 lugares y lo que un ingeniero ambiental ve en cada uno.',
  paradas: [
    {
      titulo: '¡Bienvenido a Tegucigalpa!',
      texto: 'Soy Kai y seré tu guía. Lo que ves es la ciudad en 3D, con imagen de satélite, relieve, ríos y calles. Fíjate: la capital está en un valle rodeado de montañas, y eso cambia cómo se mueven el agua y el aire.',
    },
    {
      titulo: 'Centro histórico',
      texto: 'Aquí empezó la ciudad. La Catedral de San Miguel Arcángel se inauguró en 1782 y es Monumento Nacional desde 1967.',
      lugar: [-87.2042, 14.1055],
      vista: [16.2, 62, 20],
      fuente: { nombre: 'Wikipedia', enlace: 'https://en.wikipedia.org/wiki/Tegucigalpa_Cathedral' },
    },
    {
      titulo: 'Río Choluteca',
      texto: 'El Choluteca se forma en Tegucigalpa, donde se unen los ríos Guacerique y Grande, y viaja hasta el golfo de Fonseca, en el Pacífico. En 1998 el huracán Mitch lo desbordó y destruyó barrios enteros: por eso se estudian sus crecidas.',
      lugar: [-87.2058, 14.1006],
      vista: [15.2, 64, 150],
      fuente: { nombre: 'USGS', enlace: 'https://pubs.usgs.gov/of/2002/ofr02261/pdf/OFR02261.pdf' },
    },
    {
      titulo: 'Cerro El Picacho',
      texto: 'A unos 6 km del centro está el Parque Naciones Unidas El Picacho, un pulmón verde de la ciudad. Su Cristo, de unos 30 metros, se inauguró en 1998.',
      lugar: [-87.1978, 14.1187],
      vista: [15, 66, 200],
      fuente: { nombre: 'Wikipedia', enlace: 'https://en.wikipedia.org/wiki/Christ_at_El_Picacho' },
    },
    {
      titulo: 'Parque Nacional La Tigra',
      texto: 'Fue el primer parque nacional de Honduras, en 1980. Su bosque nublado atrapa la humedad de las nubes y protege fuentes de agua de las que bebe Tegucigalpa.',
      lugar: [-87.12, 14.2117],
      vista: [12.8, 68, 160],
      fuente: { nombre: 'Wikipedia', enlace: 'https://es.wikipedia.org/wiki/Parque_nacional_La_Tigra' },
    },
    {
      titulo: 'Represa Los Laureles',
      texto: 'Es una de las dos grandes represas que dan agua a la capital. En época seca se pasa agua de aquí a La Concepción por una conducción de unos 10 km.',
      lugar: [-87.2407, 14.0677],
      vista: [14.6, 60, 120],
      fuente: { nombre: 'El Heraldo', enlace: 'https://www.elheraldo.hn/tegucigalpa/pruebas-trasvase-agua-represas-laureles-concepcion-HE32274056' },
    },
    {
      titulo: 'Represa La Concepción',
      texto: 'Se terminó en 1992 pensada para unas 500 000 personas; hoy abastece a más de 1.1 millones. Cuidar su cuenca es un trabajo de ingeniería ambiental.',
      lugar: [-87.2629, 13.9888],
      vista: [14.2, 62, -60],
      fuente: { nombre: 'El Heraldo', enlace: 'https://www.elheraldo.hn/tegucigalpa/represa-la-concepcion-insuficiente-disenada-500-mil-personas-hoy-abastece-millon-JJ30931008' },
    },
    {
      titulo: 'Campus UNICAH',
      texto: '¡Llegamos a casa! Aquí estudias Ingeniería Ambiental y aquí está la estación de calidad del aire de la Facultad. ¿Qué quieres explorar ahora?',
      lugar: [-87.2478, 14.0542],
      vista: [16, 64, -30],
      final: true,
    },
  ],
};

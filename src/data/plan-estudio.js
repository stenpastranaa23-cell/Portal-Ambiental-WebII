// Datos oficiales del Plan de Estudio de Ingeniería Ambiental UNICAH.
// Fuente: Flujograma-Ingenieria-Ambiental_1.pdf (80 asignaturas: 60 de carrera + 11 laboratorios/talleres + 4 módulos de inglés + 4 seminarios + Trabajo Educativo Social en 12 períodos + Período XIII Práctica Profesional Supervisada).
// Editar aquí actualiza automáticamente la página, contadores, requisitos y pruebas.

const periodosBase = [
  {
    numero: 1,
    romano: 'I',
    cursos: [
      { id: 'espanol', codigo: 'ES-101', distribucionHoraria: '3-0', nombre: 'Español', creditos: 3 },
      { id: 'matematicas', codigo: 'MT-101', distribucionHoraria: '4-0', nombre: 'Matemáticas', creditos: 4 },
      { id: 'biologia', codigo: 'BG-101', distribucionHoraria: '3-1', nombre: 'Biología', creditos: 4 },
      { id: 'quimica', codigo: 'QM-101', distribucionHoraria: '3-2', nombre: 'Química', creditos: 5 },
      { id: 'filosofia', codigo: 'FI-101', distribucionHoraria: '3-0', nombre: 'Filosofía', creditos: 3 },
      { id: 'seminario-iniciacion', codigo: '', nombre: 'Seminario de Iniciación', creditos: 0, tipo: 'seminario' },
    ],
    complementos: [
      { id: 'lab-quimica-1', codigo: 'CNLQ 1', nombre: 'Lab. de Química I', creditos: 0, tipo: 'laboratorio' },
      { id: 'lab-biologia-1', codigo: 'CNBM 1', nombre: 'Lab. de Biología', creditos: 0, tipo: 'laboratorio' },
    ],
  },
  {
    numero: 2,
    romano: 'II',
    cursos: [
      { id: 'expresion-oral-escrita', codigo: 'ES-201', distribucionHoraria: '3-0', nombre: 'Expresión Oral y Escrita', creditos: 3, requisitoIds: ['espanol'] },
      { id: 'pre-calculo', codigo: 'MT-201', distribucionHoraria: '4-0', nombre: 'Pre-Cálculo', creditos: 4, requisitoIds: ['matematicas'] },
      { id: 'microbiologia-ambiental', codigo: 'IA-202', distribucionHoraria: '2-1', nombre: 'Microbiología Ambiental', creditos: 3, requisitoIds: ['biologia'] },
      { id: 'quimica-organica', codigo: 'QM-202', distribucionHoraria: '3-2', nombre: 'Química Orgánica', creditos: 5, requisitoIds: ['quimica'] },
      { id: 'hombre-frente-vida', codigo: 'CR-201', distribucionHoraria: '3-0', nombre: 'El Hombre Frente a la Vida', creditos: 3, requisitoIds: ['filosofia'] },
    ],
    complementos: [
      { id: 'lab-quimica-organica', codigo: 'CNLQO 1', nombre: 'Lab. de Química Orgánica', creditos: 0, tipo: 'laboratorio' },
      { id: 'lab-microbiologia-ambiental', codigo: 'CNMA 1', nombre: 'Lab. de Microbiología Ambiental', creditos: 0, tipo: 'laboratorio' },
    ],
  },
  {
    numero: 3,
    romano: 'III',
    cursos: [
      { id: 'electiva-1', codigo: 'EL-101', distribucionHoraria: '3-0', nombre: 'Electiva I', creditos: 3 },
      { id: 'calculo-1', codigo: 'MT-303', distribucionHoraria: '4-0', nombre: 'Cálculo I', creditos: 4, requisitoIds: ['pre-calculo'] },
      { id: 'botanica', codigo: 'BG-201', distribucionHoraria: '2-1', nombre: 'Botánica', creditos: 3, requisitoIds: ['biologia'] },
      { id: 'quimica-analitica-aplicada', codigo: 'QM-201', distribucionHoraria: '2-1', nombre: 'Química Analítica Aplicada', creditos: 3, requisitoIds: ['quimica-organica'] },
      { id: 'sociologia', codigo: 'SC-101', distribucionHoraria: '3-0', nombre: 'Sociología', creditos: 3 },
    ],
    complementos: [
      { id: 'lab-quimica-analitica-aplicada', codigo: 'CNLQA 1', nombre: 'Lab. de Química Analítica Aplicada', creditos: 0, tipo: 'laboratorio' },
      { id: 'lab-botanica', codigo: 'CNLBO 1', nombre: 'Lab. de Botánica', creditos: 0, tipo: 'laboratorio' },
    ],
  },
  {
    numero: 4,
    romano: 'IV',
    cursos: [
      { id: 'administracion', codigo: 'AD-101', distribucionHoraria: '3-0', nombre: 'Administración', creditos: 3 },
      { id: 'calculo-2', codigo: 'MT-401', distribucionHoraria: '4-0', nombre: 'Cálculo II', creditos: 4, requisitoIds: ['calculo-1'] },
      { id: 'zoologia', codigo: 'BG-212', distribucionHoraria: '2-1', nombre: 'Zoología', creditos: 3, requisitoIds: ['microbiologia-ambiental'] },
      { id: 'ecologia-organizaciones-poblacion', codigo: 'IA-211', distribucionHoraria: '2-1', nombre: 'Ecología de Organizaciones y Población', creditos: 3, requisitoIds: ['botanica'] },
      { id: 'gestion-calidad-agua', codigo: 'IA-225', distribucionHoraria: '2-1', nombre: 'Gestión y Calidad del Agua', creditos: 3, requisitoIds: ['quimica-analitica-aplicada'] },
    ],
    complementos: [
      { id: 'lab-zoologia', codigo: 'CNLZ 1', nombre: 'Lab. de Zoología', creditos: 0, tipo: 'laboratorio' },
      { id: 'lab-calidad-agua', codigo: 'CNCA 1', nombre: 'Lab. de Calidad de Agua', creditos: 0, tipo: 'laboratorio' },
    ],
  },
  {
    numero: 5,
    romano: 'V',
    cursos: [
      { id: 'estadistica-1', codigo: 'MT-202', distribucionHoraria: '4-0', nombre: 'Estadística I', creditos: 4, requisitoIds: ['matematicas'] },
      { id: 'fisica-1', codigo: 'FS-201', distribucionHoraria: '2-1', nombre: 'Física I', creditos: 3, requisitoIds: ['matematicas'] },
      { id: 'ecuaciones-diferenciales', codigo: 'MT-501', distribucionHoraria: '3-0', nombre: 'Ecuaciones Diferenciales', creditos: 3, requisitoIds: ['calculo-2'] },
      { id: 'dibujo-1', codigo: 'DB-201', distribucionHoraria: '2-1', nombre: 'Dibujo I', creditos: 3 },
      { id: 'gestion-calidad-aire', codigo: 'IA-235', distribucionHoraria: '2-1', nombre: 'Gestión y Calidad del Aire', creditos: 3, requisitoIds: ['gestion-calidad-agua'] },
    ],
    complementos: [
      { id: 'lab-fisica-1', codigo: 'CNFS 1', nombre: 'Lab. de Física I', creditos: 0, tipo: 'laboratorio' },
      { id: 'ingles-1', codigo: 'IDIN 1', nombre: 'Inglés, Módulo I', creditos: 0, tipo: 'ingles' },
    ],
  },
  {
    numero: 6,
    romano: 'VI',
    cursos: [
      { id: 'metodos-tecnicas-investigacion', codigo: 'AD-302', distribucionHoraria: '2-1', nombre: 'Métodos y Técnicas de Investigación', creditos: 3, requisitoIds: ['estadistica-1'] },
      { id: 'principios-economia', codigo: 'CE-203', distribucionHoraria: '3-0', nombre: 'Principios de Economía', creditos: 3, requisitoIds: ['estadistica-1'] },
      { id: 'dibujo-tecnico', codigo: 'DB-301', distribucionHoraria: '2-1', nombre: 'Dibujo Técnico', creditos: 3, requisitoIds: ['dibujo-1'] },
      { id: 'gestion-calidad-suelo', codigo: 'IA-315', distribucionHoraria: '2-1', nombre: 'Gestión y Calidad del Suelo', creditos: 3, requisitoIds: ['gestion-calidad-aire'] },
      { id: 'etica-profesional', codigo: 'FI-501', distribucionHoraria: '3-0', nombre: 'Ética Profesional', creditos: 3, requisitoIds: ['hombre-frente-vida'] },
    ],
    complementos: [
      { id: 'seminario-madurez', codigo: 'ESVU 2', nombre: 'Seminario de Madurez', creditos: 0, tipo: 'seminario' },
      { id: 'ingles-2', codigo: 'IDIN 2', nombre: 'Inglés, Módulo II', creditos: 0, tipo: 'ingles', requisitoIds: ['ingles-1'] },
    ],
  },
  {
    numero: 7,
    romano: 'VII',
    cursos: [
      { id: 'electiva-2', codigo: 'EL-102', distribucionHoraria: '3-0', nombre: 'Electiva II', creditos: 3 },
      { id: 'fisica-2', codigo: 'FS-301', distribucionHoraria: '2-1', nombre: 'Física II', creditos: 3, requisitoIds: ['fisica-1'] },
      { id: 'topografia', codigo: 'IG-301', distribucionHoraria: '2-1', nombre: 'Topografía', creditos: 3, requisitoIds: ['dibujo-tecnico'] },
      { id: 'economia-ambiental', codigo: 'IA-345', distribucionHoraria: '2-1', nombre: 'Economía Ambiental', creditos: 3, requisitoIds: ['principios-economia'] },
      { id: 'historia-honduras', codigo: 'HS-101', distribucionHoraria: '3-0', nombre: 'Historia de Honduras', creditos: 3 },
    ],
    complementos: [
      { id: 'lab-fisica-2', codigo: 'CNFS 2', nombre: 'Lab. de Física II', creditos: 0, tipo: 'laboratorio' },
      { id: 'taller-topografia-1', codigo: 'IGTT 1', nombre: 'Taller de Topografía I', creditos: 0, tipo: 'laboratorio' },
    ],
  },
  {
    numero: 8,
    romano: 'VIII',
    cursos: [
      { id: 'ingenieria-hidraulica-ambiental', codigo: 'IA-322', distribucionHoraria: '2-1', nombre: 'Ingeniería Hidráulica Ambiental', creditos: 3, requisitoIds: ['fisica-2'] },
      { id: 'energia-ambiente', codigo: 'IA-317', distribucionHoraria: '2-1', nombre: 'Energía y Ambiente', creditos: 3, requisitoIds: ['fisica-2'] },
      { id: 'gestion-cuencas-hidrograficas', codigo: 'IA-316', distribucionHoraria: '2-1', nombre: 'Gestión de Cuencas Hidrográficas', creditos: 3, requisitoIds: ['topografia'] },
      { id: 'gestion-tratamiento-desechos-solidos', codigo: 'IA-318', distribucionHoraria: '2-1', nombre: 'Gestión y Tratamiento de Desechos Sólidos', creditos: 3, requisitoIds: ['topografia'] },
      { id: 'electiva-3', codigo: 'EL-103', distribucionHoraria: '3-0', nombre: 'Electiva III', creditos: 3 },
    ],
    complementos: [
      { id: 'ingles-3', codigo: 'IDIN 3', nombre: 'Inglés, Módulo III', creditos: 0, tipo: 'ingles', requisitoIds: ['ingles-2'] },
      { id: 'seminario-padres', codigo: 'ESPF 1', nombre: 'Seminario de Padres de Familia', creditos: 0, tipo: 'seminario' },
    ],
  },
  {
    numero: 9,
    romano: 'IX',
    cursos: [
      { id: 'hidrogeologia', codigo: 'IA-306', distribucionHoraria: '2-1', nombre: 'Hidrogeología', creditos: 3, requisitoIds: ['ingenieria-hidraulica-ambiental'] },
      { id: 'ingenieria-sanitaria-1', codigo: 'IA-319', distribucionHoraria: '2-1', nombre: 'Ingeniería Sanitaria I', creditos: 3, requisitoIds: ['fisica-2'] },
      { id: 'gestion-recursos-naturales', codigo: 'IA-314', distribucionHoraria: '2-1', nombre: 'Gestión de Recursos Naturales Renovables y No Renovables', creditos: 3, requisitoIds: ['ecologia-organizaciones-poblacion'] },
      { id: 'sistemas-informacion-geografica', codigo: 'IA-320', distribucionHoraria: '2-1', nombre: 'Sistemas de Información Geográfica', creditos: 3 },
      { id: 'gestion-calidad-total', codigo: 'AD-104', distribucionHoraria: '2-1', nombre: 'Gestión de la Calidad Total', creditos: 3 },
    ],
    complementos: [
      { id: 'ingles-4', codigo: 'IDIN 4', nombre: 'Inglés, Módulo IV', creditos: 0, tipo: 'ingles', requisitoIds: ['ingles-3'] },
    ],
  },
  {
    numero: 10,
    romano: 'X',
    cursos: [
      { id: 'planeacion-administracion-ambiental', codigo: 'IA-330', distribucionHoraria: '2-1', nombre: 'Planeación y Administración Ambiental', creditos: 3, requisitoIds: ['administracion'] },
      { id: 'ingenieria-sanitaria-2', codigo: 'IA-329', distribucionHoraria: '2-1', nombre: 'Ingeniería Sanitaria II', creditos: 3, requisitoIds: ['ingenieria-sanitaria-1'] },
      { id: 'legislacion-ambiental', codigo: 'IA-312', distribucionHoraria: '2-1', nombre: 'Legislación Ambiental', creditos: 3 },
      { id: 'doctrina-social-iglesia', codigo: 'CR-501', distribucionHoraria: '3-0', nombre: 'Doctrina Social de la Iglesia', creditos: 3, requisitoIds: ['etica-profesional'] },
      { id: 'control-estadistico-calidad', codigo: 'MT-304', distribucionHoraria: '2-1', nombre: 'Control Estadístico de la Calidad', creditos: 3, requisitoIds: ['gestion-calidad-total'] },
    ],
    complementos: [
      { id: 'seminario-vida-profesional', codigo: 'ESVU 3', nombre: 'Seminario de la Vida Profesional', creditos: 0, tipo: 'seminario' },
    ],
  },
  {
    numero: 11,
    romano: 'XI',
    cursos: [
      { id: 'manejo-contaminantes', codigo: 'IA-358', distribucionHoraria: '2-1', nombre: 'Manejo de Contaminantes', creditos: 3 },
      { id: 'evaluacion-impacto-ambiental-1', codigo: 'IA-350', distribucionHoraria: '2-1', nombre: 'Evaluación de Impacto Ambiental I', creditos: 3, requisitoIds: ['legislacion-ambiental'] },
      {
        id: 'gestion-riesgo-vulnerabilidad',
        codigo: 'IA-348',
        distribucionHoraria: '2-1',
        nombre: 'Gestión del Riesgo y Vulnerabilidad',
        creditos: 3,
        requisitoIds: ['sistemas-informacion-geografica', 'legislacion-ambiental'],
      },
      { id: 'produccion-limpia', codigo: 'IA-355', distribucionHoraria: '2-1', nombre: 'Producción Limpia', creditos: 3, requisitoIds: ['gestion-tratamiento-desechos-solidos'] },
      { id: 'planeacion-diseno-modelo-calidad', codigo: 'AD-402', distribucionHoraria: '2-1', nombre: 'Planeación y Diseño de un Modelo de Calidad', creditos: 3, requisitoIds: ['control-estadistico-calidad'] },
    ],
    complementos: [
      {
        id: 'trabajo-educativo-social',
        codigo: 'FMTS 1',
        nombre: 'Trabajo Educativo Social',
        creditos: 0,
        tipo: 'trabajo-social',
        requisitoIds: ['doctrina-social-iglesia'],
      },
    ],
  },
  {
    numero: 12,
    romano: 'XII',
    cursos: [
      { id: 'formulacion-evaluacion-proyectos', codigo: 'IA-380', distribucionHoraria: '1-2', nombre: 'Formulación y Evaluación de Proyectos Ambientales', creditos: 3, requisitoIds: ['metodos-tecnicas-investigacion'] },
      { id: 'evaluacion-impacto-ambiental-2', codigo: 'IA-360', distribucionHoraria: '2-1', nombre: 'Evaluación de Impacto Ambiental II', creditos: 3, requisitoIds: ['evaluacion-impacto-ambiental-1'] },
      { id: 'remediacion-ambiental', codigo: 'IA-365', distribucionHoraria: '2-1', nombre: 'Remediación Ambiental', creditos: 3, requisitoIds: ['gestion-riesgo-vulnerabilidad'] },
      { id: 'gestion-ambiental-municipal', codigo: 'IA-370', distribucionHoraria: '2-1', nombre: 'Gestión Ambiental Municipal', creditos: 3, requisitoIds: ['planeacion-administracion-ambiental'] },
      { id: 'toxicologia-salud', codigo: 'IA-385', distribucionHoraria: '2-1', nombre: 'Toxicología y Salud', creditos: 3, requisitoIds: ['manejo-contaminantes'] },
    ],
    complementos: [],
  },
];

const practicaBase = {
  id: 'practica-profesional-supervisada',
  codigo: '',
  distribucionHoraria: '',
  nombre: 'Práctica Profesional Supervisada',
  periodo: 13,
  periodoRomano: 'XIII',
  creditos: null,
  tipo: 'practica',
  esPractica: true,
  descripcion:
    'Etapa culminante de la carrera donde aplicas tus conocimientos de gestión, evaluación y diseño ambiental en un entorno institucional o productivo real.',
};

const correquisitosPares = [
  ['hombre-frente-vida', 'seminario-padres'],
  ['etica-profesional', 'seminario-madurez'],
  ['doctrina-social-iglesia', 'seminario-vida-profesional'],
  ['quimica', 'lab-quimica-1'],
  ['biologia', 'lab-biologia-1'],
  ['quimica-organica', 'lab-quimica-organica'],
  ['microbiologia-ambiental', 'lab-microbiologia-ambiental'],
  ['quimica-analitica-aplicada', 'lab-quimica-analitica-aplicada'],
  ['botanica', 'lab-botanica'],
  ['zoologia', 'lab-zoologia'],
  ['gestion-calidad-agua', 'lab-calidad-agua'],
  ['fisica-1', 'lab-fisica-1'],
  ['fisica-2', 'lab-fisica-2'],
  ['topografia', 'taller-topografia-1'],
];

// Índice de asignaturas y complementos para resolver requisitos, correquisitos y desbloqueos sin duplicar datos.
const indiceCursos = new Map();
const dependientesPorCurso = new Map();
const correquisitoPorCurso = new Map();

for (const periodo of periodosBase) {
  for (const item of [...periodo.cursos, ...periodo.complementos]) {
    indiceCursos.set(item.id, {
      ...item,
      periodo: periodo.numero,
      periodoRomano: periodo.romano,
    });
  }
}

for (const [idA, idB] of correquisitosPares) {
  const cursoA = indiceCursos.get(idA);
  const cursoB = indiceCursos.get(idB);
  if (!cursoA || !cursoB) continue;
  correquisitoPorCurso.set(idA, {
    id: cursoB.id,
    nombre: cursoB.nombre,
    periodoRomano: cursoB.periodoRomano,
  });
  correquisitoPorCurso.set(idB, {
    id: cursoA.id,
    nombre: cursoA.nombre,
    periodoRomano: cursoA.periodoRomano,
  });
}

for (const periodo of periodosBase) {
  for (const item of [...periodo.cursos, ...periodo.complementos]) {
    for (const reqId of item.requisitoIds || []) {
      if (!dependientesPorCurso.has(reqId)) {
        dependientesPorCurso.set(reqId, []);
      }
      dependientesPorCurso.get(reqId).push({
        id: item.id,
        nombre: item.nombre,
        periodoRomano: periodo.romano,
      });
    }
  }
}

function enriquecerAsignatura(item, periodo, enComplementos = false) {
  const tipo = item.tipo || 'curso';
  const requisitos = (item.requisitoIds || [])
    .map((reqId) => indiceCursos.get(reqId))
    .filter(Boolean)
    .map((req) => ({
      id: req.id,
      nombre: req.nombre,
      periodoRomano: req.periodoRomano,
    }));
  const correquisito = correquisitoPorCurso.get(item.id) || null;
  const desbloquea = dependientesPorCurso.get(item.id) || [];

  return {
    id: item.id,
    codigo: item.codigo || '',
    tieneCodigo: Boolean(item.codigo),
    distribucionHoraria: item.distribucionHoraria || '',
    tieneDistribucionHoraria: Boolean(item.distribucionHoraria),
    nombre: item.nombre,
    creditos: item.creditos,
    creditosEtiqueta: Number(item.creditos) === 0 ? 'Sin créditos' : `${item.creditos} créditos`,
    creditosCorto: Number(item.creditos) === 0 ? 'Sin créditos' : `${item.creditos} cr`,
    periodo: periodo.numero,
    periodoRomano: periodo.romano,
    tipo,
    esComplemento: Boolean(enComplementos),
    esPractica: false,
    esLaboratorio: tipo === 'laboratorio',
    esIngles: tipo === 'ingles',
    esSeminario: tipo === 'seminario',
    esTrabajoSocial: tipo === 'trabajo-social',
    requisitos,
    requisitoIds: requisitos.map((r) => r.id),
    requisitoIdsCsv: requisitos.map((r) => r.id).join(','),
    requisitoNombres: requisitos.map((r) => r.nombre).join(', '),
    requisitosJson: JSON.stringify(requisitos),
    tieneRequisito: requisitos.length > 0,
    correquisitoId: correquisito ? correquisito.id : '',
    correquisitoNombre: correquisito ? correquisito.nombre : '',
    correquisitoPeriodo: correquisito ? correquisito.periodoRomano : '',
    tieneCorrequisito: Boolean(correquisito),
    desbloquea,
    tieneDesbloqueos: desbloquea.length > 0,
    cantidadDesbloquea: desbloquea.length,
    desbloqueaJson: JSON.stringify(desbloquea),
  };
}

export const periodos = periodosBase.map((periodo) => {
  const cursos = periodo.cursos.map((curso) => enriquecerAsignatura(curso, periodo, false));
  const complementos = periodo.complementos.map((comp) => enriquecerAsignatura(comp, periodo, true));
  const creditosPeriodo = [...cursos, ...complementos].reduce((suma, item) => suma + item.creditos, 0);

  return {
    numero: periodo.numero,
    romano: periodo.romano,
    etiqueta: `Período ${periodo.romano}`,
    creditosPeriodo,
    esSeisColumnas: cursos.length === 6,
    cursos,
    complementos,
    tieneComplementos: complementos.length > 0,
  };
});

export const practica = {
  ...practicaBase,
  tieneCodigo: false,
  tieneDistribucionHoraria: false,
  creditosEtiqueta: 'Etapa final',
  creditosCorto: 'Etapa final',
  esComplemento: false,
  esLaboratorio: false,
  esIngles: false,
  esSeminario: false,
  esTrabajoSocial: false,
  requisitos: [],
  requisitoIds: [],
  requisitoIdsCsv: '',
  requisitoNombres: 'Haber aprobado las asignaturas del plan académico',
  requisitosJson: '[]',
  tieneRequisito: true,
  correquisitoId: '',
  correquisitoNombre: '',
  correquisitoPeriodo: '',
  tieneCorrequisito: false,
  desbloquea: [],
  tieneDesbloqueos: false,
  cantidadDesbloquea: 0,
  desbloqueaJson: '[]',
};

const totalAsignaturas = periodos.reduce(
  (suma, periodo) => suma + periodo.cursos.length + periodo.complementos.length,
  0
);
const totalCreditos = periodos.reduce((suma, periodo) => suma + periodo.creditosPeriodo, 0);

export const timeline = [
  ...periodos.map((periodo) => ({
    numero: periodo.numero,
    romano: periodo.romano,
    etiqueta: `Período ${periodo.romano}`,
    esPractica: false,
  })),
  {
    numero: practica.periodo,
    romano: practica.periodoRomano,
    etiqueta: 'Período XIII · Práctica Profesional',
    esPractica: true,
  },
];

export const resumen = {
  titulo: 'Plan de Estudio',
  descripcion:
    'Ruta oficial de Ingeniería Ambiental en la UNICAH: de las ciencias básicas al diseño de soluciones de desarrollo sostenible, período por período.',
  heroImagen: 'img/galeria/galeria-04.jpg',
  heroImagenAlt: 'Infraestructura hidráulica rodeada de vegetación y cauce de agua',
  instruccion:
    'Toca una asignatura para ver sus créditos, requisitos y qué materias desbloquea. Usa el círculo para registrar tu avance.',
  totalAsignaturas,
  totalCreditos,
  totalPeriodosAcademicos: periodos.length,
  totalPeriodos: periodos.length + 1,
  duracionAnios: 4,
  cifras: [
    { valor: totalAsignaturas, etiqueta: 'Asignaturas oficiales' },
    { valor: totalCreditos, etiqueta: 'Créditos académicos' },
    { valor: '12 + I', etiqueta: 'Períodos y práctica' },
    { valor: '4 años', etiqueta: 'Duración estimada' },
  ],
};

export const planEstudio = {
  resumen,
  periodos,
  practica,
  timeline,
};

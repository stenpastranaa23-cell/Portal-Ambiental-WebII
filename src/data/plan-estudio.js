// Datos oficiales del Plan de Estudio de Ingeniería Ambiental UNICAH.
// Fuente: malla-curricular.pdf oficial (72 asignaturas: 60 de carrera + 4 niveles de lengua externa + 4 seminarios + 3 coprogramáticas + Trabajo Educativo Social en 12 períodos + Período XIII Práctica Profesional Supervisada).
// Editar aquí actualiza automáticamente la página, contadores, requisitos y pruebas.

const periodosBase = [
  {
    numero: 1,
    romano: 'I',
    cursos: [
      { id: 'espanol', nombre: 'Español', creditos: 3 },
      { id: 'matematicas', nombre: 'Matemáticas', creditos: 4 },
      { id: 'biologia', nombre: 'Biología', creditos: 4 },
      { id: 'quimica', nombre: 'Química', creditos: 5 },
      { id: 'filosofia', nombre: 'Filosofía', creditos: 3 },
      { id: 'seminario-iniciacion', nombre: 'Seminario de Iniciación', creditos: 0 },
    ],
  },
  {
    numero: 2,
    romano: 'II',
    cursos: [
      { id: 'expresion-oral-escrita', nombre: 'Expresión Oral y Escrita', creditos: 3, requisitoId: 'espanol' },
      { id: 'pre-calculo', nombre: 'Pre-Cálculo', creditos: 4, requisitoId: 'matematicas' },
      { id: 'microbiologia-ambiental', nombre: 'Microbiología Ambiental', creditos: 3, requisitoId: 'biologia' },
      { id: 'quimica-organica', nombre: 'Química Orgánica', creditos: 5, requisitoId: 'quimica' },
      { id: 'hombre-frente-vida', nombre: 'El Hombre Frente a la Vida', creditos: 3 },
      { id: 'lengua-externa-1', nombre: 'Lengua Externa I', creditos: 6 },
      { id: 'seminario-padres', nombre: 'Seminario de Padres', creditos: 0 },
      { id: 'coprogramatica-1', nombre: 'Coprogramática I', creditos: 0, esCoprogramatica: true },
    ],
  },
  {
    numero: 3,
    romano: 'III',
    cursos: [
      { id: 'electiva-1', nombre: 'Electiva I', creditos: 3 },
      { id: 'calculo-1', nombre: 'Cálculo I', creditos: 4, requisitoId: 'pre-calculo' },
      { id: 'botanica', nombre: 'Botánica', creditos: 3 },
      { id: 'quimica-analitica-aplicada', nombre: 'Química Analítica Aplicada', creditos: 3, requisitoId: 'quimica-organica' },
      { id: 'sociologia', nombre: 'Sociología', creditos: 3 },
      { id: 'lengua-externa-2', nombre: 'Lengua Externa II', creditos: 6, requisitoId: 'lengua-externa-1' },
      { id: 'coprogramatica-2', nombre: 'Coprogramática II', creditos: 0, esCoprogramatica: true },
    ],
  },
  {
    numero: 4,
    romano: 'IV',
    cursos: [
      { id: 'administracion', nombre: 'Administración', creditos: 3 },
      { id: 'calculo-2', nombre: 'Cálculo II', creditos: 4, requisitoId: 'calculo-1' },
      { id: 'zoologia', nombre: 'Zoología', creditos: 3 },
      { id: 'ecologia-organizaciones-poblacion', nombre: 'Ecología de Organizaciones y Población', creditos: 3 },
      { id: 'gestion-calidad-agua', nombre: 'Gestión y Calidad del Agua', creditos: 3 },
      { id: 'lengua-externa-3', nombre: 'Lengua Externa III', creditos: 6, requisitoId: 'lengua-externa-2' },
      { id: 'coprogramatica-3', nombre: 'Coprogramática III', creditos: 0, esCoprogramatica: true },
    ],
  },
  {
    numero: 5,
    romano: 'V',
    cursos: [
      { id: 'estadistica-1', nombre: 'Estadística I', creditos: 4 },
      { id: 'fisica-1', nombre: 'Física I', creditos: 3, requisitoId: 'matematicas' },
      { id: 'ecuaciones-diferenciales', nombre: 'Ecuaciones Diferenciales', creditos: 3, requisitoId: 'calculo-2' },
      { id: 'dibujo-1', nombre: 'Dibujo I', creditos: 3 },
      { id: 'gestion-calidad-aire', nombre: 'Gestión y Calidad del Aire', creditos: 3 },
      { id: 'lengua-externa-4', nombre: 'Lengua Externa IV', creditos: 6, requisitoId: 'lengua-externa-3' },
    ],
  },
  {
    numero: 6,
    romano: 'VI',
    cursos: [
      { id: 'metodos-tecnicas-investigacion', nombre: 'Métodos y Técnicas de Investigación', creditos: 3 },
      { id: 'principios-economia', nombre: 'Principios de Economía', creditos: 3 },
      { id: 'dibujo-tecnico', nombre: 'Dibujo Técnico', creditos: 3, requisitoId: 'dibujo-1' },
      { id: 'gestion-calidad-suelo', nombre: 'Gestión y Calidad del Suelo', creditos: 3 },
      { id: 'etica-profesional', nombre: 'Ética Profesional', creditos: 3 },
      { id: 'seminario-madurez', nombre: 'Seminario de Madurez', creditos: 0 },
    ],
  },
  {
    numero: 7,
    romano: 'VII',
    cursos: [
      { id: 'electiva-2', nombre: 'Electiva II', creditos: 3 },
      { id: 'fisica-2', nombre: 'Física II', creditos: 3, requisitoId: 'fisica-1' },
      { id: 'topografia', nombre: 'Topografía', creditos: 3, requisitoId: 'dibujo-tecnico' },
      { id: 'economia-ambiental', nombre: 'Economía Ambiental', creditos: 3, requisitoId: 'principios-economia' },
      { id: 'historia-honduras', nombre: 'Historia de Honduras', creditos: 3 },
    ],
  },
  {
    numero: 8,
    romano: 'VIII',
    cursos: [
      { id: 'ingenieria-hidraulica-ambiental', nombre: 'Ingeniería Hidráulica Ambiental', creditos: 3, requisitoId: 'fisica-2' },
      { id: 'energia-ambiente', nombre: 'Energía y Ambiente', creditos: 3, requisitoId: 'fisica-2' },
      { id: 'gestion-cuencas-hidrograficas', nombre: 'Gestión de Cuencas Hidrográficas', creditos: 3, requisitoId: 'topografia' },
      { id: 'gestion-tratamiento-desechos-solidos', nombre: 'Gestión y Tratamiento de Desechos Sólidos', creditos: 3 },
      { id: 'electiva-3', nombre: 'Electiva III', creditos: 3 },
    ],
  },
  {
    numero: 9,
    romano: 'IX',
    cursos: [
      { id: 'hidrogeologia', nombre: 'Hidrogeología', creditos: 3, requisitoId: 'ingenieria-hidraulica-ambiental' },
      { id: 'ingenieria-sanitaria-1', nombre: 'Ingeniería Sanitaria I', creditos: 3 },
      { id: 'gestion-recursos-naturales', nombre: 'Gestión de Recursos Naturales Renovables y No Renovables', creditos: 3 },
      { id: 'sistemas-informacion-geografica', nombre: 'Sistemas de Información Geográfica', creditos: 3 },
      { id: 'gestion-calidad-total', nombre: 'Gestión de la Calidad Total', creditos: 3 },
    ],
  },
  {
    numero: 10,
    romano: 'X',
    cursos: [
      { id: 'planeacion-administracion-ambiental', nombre: 'Planeación y Administración Ambiental', creditos: 3 },
      { id: 'ingenieria-sanitaria-2', nombre: 'Ingeniería Sanitaria II', creditos: 3, requisitoId: 'ingenieria-sanitaria-1' },
      { id: 'legislacion-ambiental', nombre: 'Legislación Ambiental', creditos: 3 },
      { id: 'doctrina-social-iglesia', nombre: 'Doctrina Social de la Iglesia', creditos: 3, requisitoId: 'etica-profesional' },
      { id: 'seminario-vida-profesional', nombre: 'Seminario de la Vida Profesional', creditos: 0 },
      { id: 'control-estadistico-calidad', nombre: 'Control Estadístico de la Calidad', creditos: 3, requisitoId: 'gestion-calidad-total' },
    ],
  },
  {
    numero: 11,
    romano: 'XI',
    cursos: [
      { id: 'manejo-contaminantes', nombre: 'Manejo de Contaminantes', creditos: 3 },
      { id: 'evaluacion-impacto-ambiental-1', nombre: 'Evaluación de Impacto Ambiental I', creditos: 3 },
      { id: 'gestion-riesgo-vulnerabilidad', nombre: 'Gestión del Riesgo y Vulnerabilidad', creditos: 3 },
      { id: 'produccion-limpia', nombre: 'Producción Limpia', creditos: 3 },
      {
        id: 'trabajo-educativo-social',
        nombre: 'Trabajo Educativo Social',
        creditos: 0,
        requisitoId: 'doctrina-social-iglesia',
        esTrabajoSocial: true,
      },
      { id: 'planeacion-diseno-modelo-calidad', nombre: 'Planeación y Diseño de un Modelo de Calidad', creditos: 3, requisitoId: 'control-estadistico-calidad' },
    ],
  },
  {
    numero: 12,
    romano: 'XII',
    cursos: [
      { id: 'formulacion-evaluacion-proyectos', nombre: 'Formulación y Evaluación de Proyectos Ambientales', creditos: 3 },
      { id: 'evaluacion-impacto-ambiental-2', nombre: 'Evaluación de Impacto Ambiental II', creditos: 3, requisitoId: 'evaluacion-impacto-ambiental-1' },
      { id: 'remediacion-ambiental', nombre: 'Remediación Ambiental', creditos: 3 },
      { id: 'gestion-ambiental-municipal', nombre: 'Gestión Ambiental Municipal', creditos: 3 },
      { id: 'toxicologia-salud', nombre: 'Toxicología y Salud', creditos: 3 },
    ],
  },
];

const practicaBase = {
  id: 'practica-profesional-supervisada',
  nombre: 'Práctica Profesional Supervisada',
  periodo: 13,
  periodoRomano: 'XIII',
  creditos: null,
  esPractica: true,
  esCoprogramatica: false,
  esTrabajoSocial: false,
  descripcion:
    'Etapa culminante de la carrera donde aplicas tus conocimientos de gestión, evaluación y diseño ambiental en un entorno institucional o productivo real.',
};

const correquisitosPares = [
  ['hombre-frente-vida', 'seminario-padres'],
  ['etica-profesional', 'seminario-madurez'],
  ['doctrina-social-iglesia', 'seminario-vida-profesional'],
];

// Índice de cursos para resolver nombres de requisitos, correquisitos y materias desbloqueadas sin duplicar datos.
const indiceCursos = new Map();
const dependientesPorCurso = new Map();
const correquisitoPorCurso = new Map();

for (const periodo of periodosBase) {
  for (const curso of periodo.cursos) {
    indiceCursos.set(curso.id, {
      ...curso,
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
  for (const curso of periodo.cursos) {
    if (!curso.requisitoId) continue;
    if (!dependientesPorCurso.has(curso.requisitoId)) {
      dependientesPorCurso.set(curso.requisitoId, []);
    }
    dependientesPorCurso.get(curso.requisitoId).push({
      id: curso.id,
      nombre: curso.nombre,
      periodoRomano: periodo.romano,
    });
  }
}

export const periodos = periodosBase.map((periodo) => {
  const cursos = periodo.cursos.map((curso) => {
    const requisito = curso.requisitoId ? indiceCursos.get(curso.requisitoId) : null;
    const correquisito = correquisitoPorCurso.get(curso.id) || null;
    const desbloquea = dependientesPorCurso.get(curso.id) || [];

    return {
      id: curso.id,
      nombre: curso.nombre,
      creditos: curso.creditos,
      creditosEtiqueta: Number(curso.creditos) === 0 ? 'Sin créditos' : `${curso.creditos} créditos`,
      periodo: periodo.numero,
      periodoRomano: periodo.romano,
      esPractica: false,
      esCoprogramatica: Boolean(curso.esCoprogramatica),
      esTrabajoSocial: Boolean(curso.esTrabajoSocial),
      requisitoId: requisito ? requisito.id : '',
      requisitoNombre: requisito ? requisito.nombre : '',
      requisitoPeriodo: requisito ? requisito.periodoRomano : '',
      tieneRequisito: Boolean(requisito),
      correquisitoId: correquisito ? correquisito.id : '',
      correquisitoNombre: correquisito ? correquisito.nombre : '',
      correquisitoPeriodo: correquisito ? correquisito.periodoRomano : '',
      tieneCorrequisito: Boolean(correquisito),
      desbloquea,
      tieneDesbloqueos: desbloquea.length > 0,
      cantidadDesbloquea: desbloquea.length,
      desbloqueaJson: JSON.stringify(desbloquea),
    };
  });

  const creditosPeriodo = cursos.reduce((suma, curso) => suma + curso.creditos, 0);

  return {
    numero: periodo.numero,
    romano: periodo.romano,
    etiqueta: `Período ${periodo.romano}`,
    creditosPeriodo,
    esSeisColumnas: cursos.length === 6,
    esSieteColumnas: cursos.length === 7,
    esOchoColumnas: cursos.length === 8,
    cursos,
  };
});

export const practica = {
  ...practicaBase,
  creditosEtiqueta: 'Etapa final',
  requisitoId: '',
  requisitoNombre: 'Haber aprobado las asignaturas del plan académico',
  requisitoPeriodo: 'I–XII',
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

const totalAsignaturas = periodos.reduce((suma, periodo) => suma + periodo.cursos.length, 0);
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

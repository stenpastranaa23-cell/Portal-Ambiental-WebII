// Reglas de las oportunidades: que datos son validos, cuales siguen vigentes y como se filtran.
// No toca la pagina: lo usan oportunidades.js (navegador), src/data/blog.js (compilacion) y las pruebas.

export const TIPOS = {
  empleo: 'Empleo',
  consultoria: 'Consultoría',
  practica: 'Práctica',
  voluntariado: 'Voluntariado',
  visita: 'Visita técnica',
  evento: 'Congreso o evento',
  charla: 'Charla o webinar',
  curso: 'Curso o taller',
  beca: 'Beca o convocatoria',
};

// Pestanas de la seccion: cada tipo pertenece a un grupo.
export const GRUPOS = {
  actividades: { texto: 'Actividades y eventos', tipos: ['voluntariado', 'visita', 'evento', 'charla', 'curso', 'beca'] },
  practicas: { texto: 'Prácticas y empleo', tipos: ['practica', 'empleo', 'consultoria'] },
};

export const grupoDe = (tipo) => Object.keys(GRUPOS).find((grupo) => GRUPOS[grupo].tipos.includes(tipo));

export const DIAS_PARA_CIERRE_PRONTO = 7;

// Abierta, cierra pronto o proximamente (si tiene fechaInicio en el futuro).
export function estadoDe(oportunidad, hoy) {
  if (oportunidad.fechaInicio && oportunidad.fechaInicio > hoy) return 'proximamente';
  if (diasRestantes(oportunidad.fechaLimite, hoy) <= DIAS_PARA_CIERRE_PRONTO) return 'cierra-pronto';
  return 'abierta';
}

export const MODALIDADES = {
  presencial: 'Presencial',
  remota: 'Remota',
  hibrida: 'Híbrida',
};

// Areas de trabajo del perfil ambiental: son las pestanas de la seccion. No es solo "ingeniero
// ambiental": tambien SIG y cartografia, gestion de riesgos, salud y seguridad, forestal, etc.
export const AREAS = {
  agua: 'Agua y saneamiento',
  clima: 'Clima y riesgos',
  sig: 'SIG y cartografía',
  bosques: 'Bosques, suelos y agro',
  biodiversidad: 'Biodiversidad y costas',
  energia: 'Energía',
  residuos: 'Residuos',
  seguridad: 'Salud y seguridad',
  general: 'Gestión ambiental',
};

export const TIPOS_ENLACE = {
  web: 'Sitio web',
  pdf: 'PDF',
  'red-social': 'Red social',
};

export const LARGO_MAXIMO_BUSQUEDA = 60;
export const LARGO_MINIMO_BUSQUEDA = 2;

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const CAMPOS_DE_TEXTO = ['id', 'titulo', 'organizacion', 'lugar'];

const esTextoLleno = (valor) => typeof valor === 'string' && valor.trim() !== '';
const esOpcion = (opciones, valor) => typeof valor === 'string' && Object.hasOwn(opciones, valor);

// "2026-12-31" existe; "2026-02-30" no.
export function esFechaValida(texto) {
  if (typeof texto !== 'string' || !FORMATO_FECHA.test(texto)) return false;
  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
}

function esEnlaceSeguro(texto) {
  try {
    return new URL(texto).protocol === 'https:';
  } catch {
    return false;
  }
}

// Devuelve los problemas de una oportunidad; una lista vacia significa que es valida.
export function validarOportunidad(oportunidad) {
  if (!oportunidad || typeof oportunidad !== 'object') return ['no es un objeto'];

  const problemas = CAMPOS_DE_TEXTO.filter((campo) => !esTextoLleno(oportunidad[campo])).map(
    (campo) => `falta ${campo}`
  );

  if (!esOpcion(TIPOS, oportunidad.tipo)) problemas.push(`tipo debe ser: ${Object.keys(TIPOS).join(', ')}`);
  if (!esOpcion(MODALIDADES, oportunidad.modalidad)) {
    problemas.push(`modalidad debe ser: ${Object.keys(MODALIDADES).join(', ')}`);
  }
  if (!esOpcion(AREAS, oportunidad.area)) problemas.push(`area debe ser: ${Object.keys(AREAS).join(', ')}`);
  if (!esOpcion(TIPOS_ENLACE, oportunidad.tipoEnlace)) {
    problemas.push(`tipoEnlace debe ser: ${Object.keys(TIPOS_ENLACE).join(', ')}`);
  }
  if (typeof oportunidad.gratis !== 'boolean') problemas.push('gratis debe ser true o false');
  if (!esFechaValida(oportunidad.fechaLimite)) problemas.push('fechaLimite debe ser una fecha AAAA-MM-DD');
  if (oportunidad.fechaInicio !== undefined && !esFechaValida(oportunidad.fechaInicio)) {
    problemas.push('fechaInicio debe ser una fecha AAAA-MM-DD');
  }
  if (!esEnlaceSeguro(oportunidad.enlace)) problemas.push('enlace debe empezar con https://');
  if (oportunidad.continuo !== undefined && typeof oportunidad.continuo !== 'boolean') {
    problemas.push('continuo debe ser true o false');
  }
  for (const campo of ['descripcion', 'fuente']) {
    if (oportunidad[campo] !== undefined && typeof oportunidad[campo] !== 'string') {
      problemas.push(`${campo} debe ser texto`);
    }
  }

  return problemas;
}

// Fecha local de hoy como "AAAA-MM-DD", el mismo formato de fechaLimite.
export function fechaComoTexto(fecha = new Date()) {
  const dosCifras = (numero) => String(numero).padStart(2, '0');
  return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;
}

// Una oportunidad sigue abierta hasta el final de su fecha limite.
export const estaVigente = (oportunidad, hoy) => oportunidad.fechaLimite >= hoy;

export function diasRestantes(fechaLimite, hoy) {
  const enDias = (texto) => {
    const [anio, mes, dia] = texto.split('-').map(Number);
    return Date.UTC(anio, mes - 1, dia) / 86_400_000;
  };
  return enDias(fechaLimite) - enDias(hoy);
}

// Minusculas y sin tildes, para que "practica" encuentre "Práctica".
export function sinTildes(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

// Limpia lo que escribe el usuario: espacios repetidos fuera y largo maximo.
export function normalizarBusqueda(texto) {
  return sinTildes(texto).replace(/\s+/g, ' ').trim().slice(0, LARGO_MAXIMO_BUSQUEDA);
}

export function filtrarOportunidades(lista, { busqueda = '', tipo = '', modalidad = '', grupo = '', area = '' } = {}) {
  const termino = normalizarBusqueda(busqueda);
  const buscarTexto = termino.length >= LARGO_MINIMO_BUSQUEDA;

  return lista.filter((oportunidad) => {
    if (grupo && grupoDe(oportunidad.tipo) !== grupo) return false;
    if (area && oportunidad.area !== area) return false;
    if (tipo && oportunidad.tipo !== tipo) return false;
    if (modalidad && oportunidad.modalidad !== modalidad) return false;
    if (!buscarTexto) return true;

    const textoCompleto = [
      oportunidad.titulo,
      oportunidad.organizacion,
      oportunidad.lugar,
      oportunidad.descripcion,
      AREAS[oportunidad.area],
      TIPOS[oportunidad.tipo],
    ].join(' ');
    return sinTildes(textoCompleto).includes(termino);
  });
}

// Recibe el JSON tal como llega y devuelve solo lo valido y abierto, lo que cierra antes primero.
export function prepararOportunidades(datos, hoy) {
  if (!datos || !Array.isArray(datos.oportunidades)) {
    throw new Error('El archivo de oportunidades no tiene la lista "oportunidades".');
  }

  const validas = [];
  const descartadas = [];
  const idsVistos = new Set();

  for (const oportunidad of datos.oportunidades) {
    const problemas = validarOportunidad(oportunidad);
    if (problemas.length === 0 && idsVistos.has(oportunidad.id)) problemas.push('id repetido');

    if (problemas.length > 0) {
      descartadas.push({ id: oportunidad?.id ?? '(sin id)', problemas });
      continue;
    }

    idsVistos.add(oportunidad.id);
    if (estaVigente(oportunidad, hoy)) validas.push(oportunidad);
  }

  validas.sort((a, b) => a.fechaLimite.localeCompare(b.fechaLimite));
  return { vigentes: validas, descartadas };
}

// Las tarjetas que se muestran: pocas y variadas. Se alternan actividades (cursos, charlas, congresos,
// visitas, voluntariados) y plazas (empleos, consultorias, practicas); dentro de cada grupo va primero
// lo que se carga a mano y despues lo que cierra antes. Si un grupo se acaba, se completa con el otro.
export function elegirDestacadas(vigentes, cantidad = 5) {
  const orden = (a, b) => Number(Boolean(a.fuente)) - Number(Boolean(b.fuente)) || a.fechaLimite.localeCompare(b.fechaLimite);
  const actividades = vigentes.filter(({ tipo }) => grupoDe(tipo) === 'actividades').sort(orden);
  const plazas = vigentes.filter(({ tipo }) => grupoDe(tipo) !== 'actividades').sort(orden);
  const elegidas = [];
  while (elegidas.length < cantidad && (actividades.length || plazas.length)) {
    const turno = elegidas.length % 2 === 0 ? actividades : plazas;
    elegidas.push((turno.length ? turno : actividades.length ? actividades : plazas).shift());
  }
  return elegidas;
}

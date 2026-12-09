// Interactividad del Plan de Estudio: progreso persistente, filtros dinamicos,
// buscador, timeline sticky, cadena de requisitos en SVG y modal accesible.

const STORAGE_KEY = 'plan-estudio-avance-v2';
const LEGACY_STORAGE_KEY = 'plan-estudio-avance';
const STORAGE_VISTA = 'plan-estudio-ambiental-vista-v1';
const ANCHO_MINIMO_LINEAS = 1081;

// Paleta editorial de alto contraste sobre fondo claro para flechas de clases aprobadas.
const COLORES_ARISTA = {
  rojo: '#c9413b',
  azul: '#246eb9',
  amarillo: '#d4940a',
  verde: '#2d8a4e',
  violeta: '#7b4ca0',
  turquesa: '#14828c',
  coral: '#d95f24',
  indigo: '#4856c9',
};

// Color variado por tramo individual (sin repetir en tramos consecutivos ni vecinos).
const COLOR_POR_ARISTA = {
  'espanol->expresion-oral-escrita': 'rojo',
  'matematicas->pre-calculo': 'azul',
  'matematicas->fisica-1': 'amarillo',
  'matematicas->estadistica-1': 'coral',
  'biologia->microbiologia-ambiental': 'verde',
  'biologia->botanica': 'turquesa',
  'quimica->quimica-organica': 'violeta',
  'filosofia->hombre-frente-vida': 'indigo',
  'pre-calculo->calculo-1': 'turquesa',
  'microbiologia-ambiental->zoologia': 'amarillo',
  'quimica-organica->quimica-analitica-aplicada': 'coral',
  'hombre-frente-vida->etica-profesional': 'rojo',
  'calculo-1->calculo-2': 'indigo',
  'botanica->ecologia-organizaciones-poblacion': 'verde',
  'quimica-analitica-aplicada->gestion-calidad-agua': 'azul',
  'administracion->planeacion-administracion-ambiental': 'violeta',
  'calculo-2->ecuaciones-diferenciales': 'rojo',
  'ecologia-organizaciones-poblacion->gestion-recursos-naturales': 'turquesa',
  'gestion-calidad-agua->gestion-calidad-aire': 'indigo',
  'estadistica-1->metodos-tecnicas-investigacion': 'verde',
  'estadistica-1->principios-economia': 'azul',
  'fisica-1->fisica-2': 'verde',
  'dibujo-1->dibujo-tecnico': 'azul',
  'gestion-calidad-aire->gestion-calidad-suelo': 'coral',
  'metodos-tecnicas-investigacion->formulacion-evaluacion-proyectos': 'amarillo',
  'principios-economia->economia-ambiental': 'violeta',
  'dibujo-tecnico->topografia': 'coral',
  'etica-profesional->doctrina-social-iglesia': 'indigo',
  'fisica-2->ingenieria-hidraulica-ambiental': 'rojo',
  'fisica-2->energia-ambiente': 'azul',
  'fisica-2->ingenieria-sanitaria-1': 'violeta',
  'topografia->gestion-cuencas-hidrograficas': 'amarillo',
  'topografia->gestion-tratamiento-desechos-solidos': 'turquesa',
  'ingenieria-hidraulica-ambiental->hidrogeologia': 'turquesa',
  'gestion-tratamiento-desechos-solidos->produccion-limpia': 'rojo',
  'ingenieria-sanitaria-1->ingenieria-sanitaria-2': 'verde',
  'sistemas-informacion-geografica->gestion-riesgo-vulnerabilidad': 'azul',
  'gestion-calidad-total->control-estadistico-calidad': 'coral',
  'planeacion-administracion-ambiental->gestion-ambiental-municipal': 'amarillo',
  'legislacion-ambiental->evaluacion-impacto-ambiental-1': 'turquesa',
  'legislacion-ambiental->gestion-riesgo-vulnerabilidad': 'verde',
  'control-estadistico-calidad->planeacion-diseno-modelo-calidad': 'azul',
  'manejo-contaminantes->toxicologia-salud': 'indigo',
  'evaluacion-impacto-ambiental-1->evaluacion-impacto-ambiental-2': 'violeta',
  'gestion-riesgo-vulnerabilidad->remediacion-ambiental': 'coral',
  'doctrina-social-iglesia->trabajo-educativo-social': 'turquesa',
};

const MIGRACION_IDS = {
  'lengua-externa-1': 'ingles-1',
  'lengua-externa-2': 'ingles-2',
  'lengua-externa-3': 'ingles-3',
  'lengua-externa-4': 'ingles-4',
};

const CLAVES_COLOR = Object.keys(COLORES_ARISTA);

function obtenerColorArista(desde, hacia) {
  const clave = COLOR_POR_ARISTA[`${desde}->${hacia}`];
  if (clave && COLORES_ARISTA[clave]) return { clave, hex: COLORES_ARISTA[clave] };

  let hash = 0;
  const par = `${desde}->${hacia}`;
  for (let i = 0; i < par.length; i += 1) {
    hash = par.charCodeAt(i) + ((hash << 5) - hash);
  }
  const respaldo = CLAVES_COLOR[Math.abs(hash) % CLAVES_COLOR.length];
  return { clave: respaldo, hex: COLORES_ARISTA[respaldo] };
}

const normalizarTexto = (texto) =>
  String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

function leerAvance(cursosPorLegacy) {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) {
      const avanceGuardado = JSON.parse(guardado);
      let cambio = false;
      for (const [viejo, nuevo] of Object.entries(MIGRACION_IDS)) {
        if (avanceGuardado[viejo]) {
          avanceGuardado[nuevo] = true;
          delete avanceGuardado[viejo];
          cambio = true;
        }
      }
      if (cambio) localStorage.setItem(STORAGE_KEY, JSON.stringify(avanceGuardado));
      return avanceGuardado;
    }

    // Migra progreso anterior de Web I ("1-Español": true) si existe.
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const anterior = JSON.parse(legacy);
      const migrado = {};
      for (const [clave, valor] of Object.entries(anterior)) {
        if (valor && cursosPorLegacy.has(clave)) {
          migrado[cursosPorLegacy.get(clave)] = true;
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrado));
      return migrado;
    }
  } catch {
    return {};
  }
  return {};
}

function guardarAvance(avance) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(avance));
  } catch {
    // Sin acceso a localStorage (navegacion privada estricta).
  }
}

export function iniciarPlanEstudio() {
  const malla = document.getElementById('plan-malla');
  if (!malla) return;

  const totalAsignaturas = Number(malla.dataset.totalAsignaturas) || 80;
  const totalCreditos = Number(malla.dataset.totalCreditos) || 190;

  const controles = document.getElementById('plan-controles');
  const barraRol = document.getElementById('plan-barra-rol');
  const barraFill = document.getElementById('plan-barra-fill');
  const porcentajeEl = document.getElementById('plan-porcentaje');
  const detalleEl = document.getElementById('plan-avance-detalle');
  const botonReiniciar = document.getElementById('plan-reiniciar');

  const inputBusqueda = document.getElementById('plan-busqueda');
  const botonLimpiarBusqueda = document.getElementById('plan-busqueda-limpiar');
  const botonesFiltro = Array.from(document.querySelectorAll('.plan-filtro'));
  const filtroAprobadas = document.getElementById('filtro-aprobadas');
  const conteoTodas = document.getElementById('conteo-todas');
  const conteoDisponibles = document.getElementById('conteo-disponibles');
  const conteoAprobadas = document.getElementById('conteo-aprobadas');

  const timelineFill = document.getElementById('plan-timeline-fill');
  const puntosTimeline = Array.from(document.querySelectorAll('.plan-timeline__punto'));
  const seccionesPeriodo = Array.from(document.querySelectorAll('.plan-periodo'));

  const svgLineas = document.getElementById('plan-lineas-svg');
  const grupoLineas = document.getElementById('plan-lineas-grupo');
  const estadoVacio = document.getElementById('plan-vacio');
  const estadoVacioTexto = document.getElementById('plan-vacio-texto');
  const botonVacioLimpiar = document.getElementById('plan-vacio-limpiar');

  const modal = document.getElementById('plan-modal');
  const modalDialogo = modal.querySelector('.plan-modal__dialogo');
  const modalCerrar = document.getElementById('plan-modal-cerrar');
  const modalPeriodo = document.getElementById('plan-modal-periodo');
  const modalEstado = document.getElementById('plan-modal-estado');
  const modalNombre = document.getElementById('plan-modal-nombre');
  const modalCreditos = document.getElementById('plan-modal-creditos');
  const modalRequisito = document.getElementById('plan-modal-requisito');
  const modalBloqueDesbloquea = document.getElementById('plan-modal-bloque-desbloquea');
  const modalDesbloquea = document.getElementById('plan-modal-desbloquea');
  const modalBloqueCorrequisito = document.getElementById('plan-modal-bloque-correquisito');
  const modalCorrequisito = document.getElementById('plan-modal-correquisito');
  const modalToggle = document.getElementById('plan-modal-toggle');
  const avisoEl = document.getElementById('plan-aviso');

  const tarjetas = Array.from(malla.querySelectorAll('.plan-curso'));
  const tarjetaPorId = new Map();
  const cursosPorLegacy = new Map();
  const relaciones = [];
  const dependientesPorId = new Map();

  const requisitosDe = (tarjeta) => {
    const raw = tarjeta?.dataset.requisitoIds || '';
    return raw ? raw.split(',').filter(Boolean) : [];
  };

  for (const tarjeta of tarjetas) {
    const id = tarjeta.dataset.cursoId;
    const nombre = tarjeta.dataset.nombre;
    const periodo = Number(tarjeta.dataset.periodo);
    tarjetaPorId.set(id, tarjeta);
    cursosPorLegacy.set(`${periodo}-${nombre}`, id);
  }

  for (const tarjeta of tarjetas) {
    const id = tarjeta.dataset.cursoId;
    const esComplemento = tarjeta.dataset.complemento === 'true';

    for (const reqId of requisitosDe(tarjeta)) {
      const reqTarjeta = tarjetaPorId.get(reqId);
      // Solo dibujamos lineas SVG entre asignaturas de la grilla principal para no cruzar la columna de complementos.
      if (!esComplemento && reqTarjeta?.dataset.complemento !== 'true') {
        relaciones.push({ desde: reqId, hacia: id });
      }
      if (!dependientesPorId.has(reqId)) dependientesPorId.set(reqId, []);
      dependientesPorId.get(reqId).push(id);
    }
  }

  let avance = leerAvance(cursosPorLegacy);
  let filtroActivo = 'todas';
  let textoBusqueda = '';
  let cursoHoverId = null;
  let cursoModalId = null;
  let disparadorModal = null;

  const esAprobada = (id) => Boolean(avance[id]);

  // ---------- Modo Lista / Mapa (mapa = malla de escritorio con scroll horizontal en pantallas chicas) ----------
  const raizPlan = malla.closest('.plan');
  const botonesVista = Array.from(document.querySelectorAll('.plan-vista__btn'));
  let vistaPreferida = 'lista';
  try {
    vistaPreferida = localStorage.getItem(STORAGE_VISTA) === 'mapa' ? 'mapa' : 'lista';
  } catch {
    vistaPreferida = 'lista';
  }

  const esPantallaChica = () => window.innerWidth < ANCHO_MINIMO_LINEAS;
  const esModoMapa = () => esPantallaChica() && vistaPreferida === 'mapa';
  const lineasHabilitadas = () => !esPantallaChica() || esModoMapa();

  function aplicarVista() {
    raizPlan?.classList.toggle('plan--mapa', esModoMapa());
    for (const boton of botonesVista) {
      const activo = boton.dataset.vista === vistaPreferida;
      boton.classList.toggle('plan-vista__btn--activo', activo);
      boton.setAttribute('aria-pressed', String(activo));
    }
  }

  const academicasAprobadas = () =>
    tarjetas.filter((t) => t.dataset.practica !== 'true' && esAprobada(t.dataset.cursoId));

  const requisitosDirectosCumplidos = (tarjeta) => {
    if (tarjeta.dataset.practica === 'true') {
      return academicasAprobadas().length >= totalAsignaturas;
    }

    return requisitosDe(tarjeta).every(esAprobada);
  };

  const esDisponible = (tarjeta) => {
    const id = tarjeta.dataset.cursoId;
    if (esAprobada(id)) return false;
    if (!requisitosDirectosCumplidos(tarjeta)) return false;

    const correqId = tarjeta.dataset.correquisitoId;
    if (correqId && !esAprobada(correqId)) {
      const correqTarjeta = tarjetaPorId.get(correqId);
      if (correqTarjeta && !requisitosDirectosCumplidos(correqTarjeta)) {
        return false;
      }
    }

    return true;
  };

  function obtenerMotivoBloqueo(tarjeta) {
    const nombre = tarjeta.dataset.nombre;
    if (tarjeta.dataset.practica === 'true') {
      return 'Para marcar Práctica Profesional Supervisada debes aprobar todas las asignaturas del plan.';
    }

    const evaluar = [tarjeta];
    const correqId = tarjeta.dataset.correquisitoId;
    if (correqId && tarjetaPorId.has(correqId)) {
      evaluar.push(tarjetaPorId.get(correqId));
    }

    const faltantes = [];
    for (const item of evaluar) {
      for (const reqId of requisitosDe(item)) {
        if (!esAprobada(reqId)) {
          const reqNombre = tarjetaPorId.get(reqId)?.dataset.nombre || reqId;
          if (!faltantes.includes(reqNombre)) faltantes.push(reqNombre);
        }
      }
    }

    if (faltantes.length > 0) {
      return `Para marcar ${nombre} primero debes aprobar: ${faltantes.join(', ')}.`;
    }
    return `${nombre} requiere aprobar sus requisitos previos.`;
  }

  function limpiarAvanceInvalido(excluirIds = new Set()) {
    const eliminadas = [];
    let cambio = true;
    while (cambio) {
      cambio = false;
      for (const tarjeta of tarjetas) {
        const id = tarjeta.dataset.cursoId;
        if (!esAprobada(id)) continue;

        const correqId = tarjeta.dataset.correquisitoId;
        const faltaCorreq = Boolean(correqId && !esAprobada(correqId));
        if (!requisitosDirectosCumplidos(tarjeta) || faltaCorreq) {
          delete avance[id];
          if (!excluirIds.has(id)) eliminadas.push(tarjeta.dataset.nombre);
          cambio = true;
        }
      }
    }
    return eliminadas;
  }

  // Obtiene toda la cadena de ancestros y descendientes de un curso para resaltar relaciones.
  function obtenerCadena(cursoId) {
    const nodos = new Set([cursoId]);
    const aristas = new Set();

    const colaAncestros = [cursoId];
    while (colaAncestros.length > 0) {
      const actual = colaAncestros.shift();
      const tarjeta = tarjetaPorId.get(actual);
      for (const req of requisitosDe(tarjeta)) {
        aristas.add(`${req}->${actual}`);
        if (!nodos.has(req)) {
          nodos.add(req);
          colaAncestros.push(req);
        }
      }
    }

    const colaDescendientes = [cursoId];
    while (colaDescendientes.length > 0) {
      const origen = colaDescendientes.shift();
      for (const destino of dependientesPorId.get(origen) || []) {
        aristas.add(`${origen}->${destino}`);
        if (!nodos.has(destino)) {
          nodos.add(destino);
          colaDescendientes.push(destino);
        }
      }
    }

    return { nodos, aristas };
  }

  function actualizarEstadosTarjetas() {
    let disponibles = 0;
    let aprobadas = 0;
    let creditosAprobados = 0;

    for (const tarjeta of tarjetas) {
      const id = tarjeta.dataset.cursoId;
      const esPractica = tarjeta.dataset.practica === 'true';
      const aprobada = esAprobada(id);
      const disponible = esDisponible(tarjeta);
      const bloqueada = !aprobada && !disponible;

      tarjeta.classList.toggle('plan-curso--aprobada', aprobada);
      tarjeta.classList.toggle('plan-curso--disponible', disponible);
      tarjeta.classList.toggle('plan-curso--bloqueada', bloqueada);

      const botonCheck = tarjeta.querySelector('.plan-curso__check');
      botonCheck.setAttribute('aria-pressed', String(aprobada));
      botonCheck.setAttribute('aria-disabled', String(bloqueada));
      botonCheck.setAttribute(
        'aria-label',
        aprobada
          ? `Quitar ${tarjeta.dataset.nombre} de aprobadas`
          : bloqueada
            ? `${tarjeta.dataset.nombre} bloqueada: requiere previa`
            : `Marcar ${tarjeta.dataset.nombre} como aprobada`
      );

      if (!esPractica) {
        if (aprobada) {
          aprobadas += 1;
          creditosAprobados += Number(tarjeta.dataset.creditos) || 0;
        } else if (disponible) {
          disponibles += 1;
        }
      }
    }

    const practicaAprobada = esAprobada('practica-profesional-supervisada');
    const practicaDisponible = esDisponible(tarjetaPorId.get('practica-profesional-supervisada'));
    const totalAprobadasFiltro = aprobadas + (practicaAprobada ? 1 : 0);
    const totalDisponiblesFiltro = disponibles + (practicaDisponible ? 1 : 0);
    const hayAprobadas = totalAprobadasFiltro > 0;
    const porcentaje = Math.round((creditosAprobados / totalCreditos) * 100);

    barraFill.style.width = `${porcentaje}%`;
    barraRol.setAttribute('aria-valuenow', String(porcentaje));
    porcentajeEl.textContent = `${porcentaje}%`;
    detalleEl.textContent = `${aprobadas}/${totalAsignaturas} asignaturas · ${creditosAprobados}/${totalCreditos} créditos`;

    // Controles dinamicos: Reiniciar y filtro Aprobadas aparecen al marcar al menos 1 clase.
    botonReiniciar.hidden = !hayAprobadas;
    filtroAprobadas.hidden = !hayAprobadas;
    if (!hayAprobadas && filtroActivo === 'aprobadas') {
      filtroActivo = 'todas';
      sincronizarBotonesFiltro();
    }

    conteoTodas.textContent = String(tarjetas.length);
    conteoDisponibles.textContent = String(totalDisponiblesFiltro);
    conteoAprobadas.textContent = String(totalAprobadasFiltro);

    actualizarTimeline();
  }

  function actualizarTimeline() {
    let ultimoCompletado = 0;

    for (const seccion of seccionesPeriodo) {
      const numero = Number(seccion.dataset.semestre);
      const punto = puntosTimeline.find((p) => Number(p.dataset.semestre) === numero);
      if (!punto) continue;

      const cursosSeccion = Array.from(seccion.querySelectorAll('.plan-curso'));
      const completo = cursosSeccion.length > 0 && cursosSeccion.every((c) => esAprobada(c.dataset.cursoId));

      punto.classList.toggle('plan-timeline__punto--completado', completo);
      if (completo) ultimoCompletado = numero;
    }

    const totalPasos = Math.max(1, puntosTimeline.length - 1);
    const porcentajeLinea = ultimoCompletado > 0 ? ((ultimoCompletado - 1) / totalPasos) * 100 : 0;
    timelineFill.style.width = `${Math.max(0, Math.min(100, porcentajeLinea))}%`;
  }

  function sincronizarBotonesFiltro() {
    for (const boton of botonesFiltro) {
      const activo = boton.dataset.filtro === filtroActivo;
      boton.classList.toggle('plan-filtro--activo', activo);
      boton.setAttribute('aria-pressed', String(activo));
    }
  }

  function aplicarFiltros() {
    const termino = normalizarTexto(textoBusqueda);
    const hayFiltroActivo = filtroActivo !== 'todas' || termino.length > 0;
    malla.classList.toggle('plan-malla--filtrada', hayFiltroActivo);

    let visiblesTotales = 0;

    for (const seccion of seccionesPeriodo) {
      const cursosSeccion = Array.from(seccion.querySelectorAll('.plan-curso'));
      let visiblesEnPeriodo = 0;

      for (const tarjeta of cursosSeccion) {
        const id = tarjeta.dataset.cursoId;
        const nombreNormalizado = normalizarTexto(tarjeta.dataset.nombre);
        const codigoNormalizado = normalizarTexto(tarjeta.dataset.codigo);
        const requisitosNormalizados = normalizarTexto(tarjeta.dataset.requisitoNombres);

        const coincideTexto =
          !termino ||
          nombreNormalizado.includes(termino) ||
          codigoNormalizado.includes(termino) ||
          requisitosNormalizados.includes(termino);
        let coincideEstado = true;

        if (filtroActivo === 'disponibles') {
          coincideEstado = esDisponible(tarjeta);
        } else if (filtroActivo === 'aprobadas') {
          coincideEstado = esAprobada(id);
        }

        const visible = coincideTexto && coincideEstado;
        tarjeta.classList.toggle('plan-curso--oculta', !visible);
        if (visible) {
          visiblesEnPeriodo += 1;
          visiblesTotales += 1;
        }
      }

      seccion.classList.toggle('plan-periodo--oculto', visiblesEnPeriodo === 0);
    }

    if (visiblesTotales === 0) {
      estadoVacio.hidden = false;
      estadoVacioTexto.textContent = termino
        ? `No hay asignaturas que coincidan con "${textoBusqueda.trim()}".`
        : 'No hay asignaturas en esta categoría con tu avance actual.';
    } else {
      estadoVacio.hidden = true;
    }

    redibujarLineas(false);
  }

  // ---------- Lineas SVG de requisitos (desktop, usando <defs> intacto) ----------
  // Convierte una polilinea ortogonal en un path con esquinas redondeadas limpias.
  function construirPathRedondeado(puntos, radioBase = 8) {
    if (puntos.length < 2) return '';
    let d = `M ${puntos[0].x.toFixed(1)} ${puntos[0].y.toFixed(1)}`;

    for (let i = 1; i < puntos.length - 1; i += 1) {
      const anterior = puntos[i - 1];
      const actual = puntos[i];
      const siguiente = puntos[i + 1];

      const dx1 = actual.x - anterior.x;
      const dy1 = actual.y - anterior.y;
      const dx2 = siguiente.x - actual.x;
      const dy2 = siguiente.y - actual.y;

      const len1 = Math.hypot(dx1, dy1);
      const len2 = Math.hypot(dx2, dy2);
      if (len1 < 0.5 || len2 < 0.5) continue;

      const r = Math.min(radioBase, len1 / 2, len2 / 2);
      const p1x = actual.x - (dx1 / len1) * r;
      const p1y = actual.y - (dy1 / len1) * r;
      const p2x = actual.x + (dx2 / len2) * r;
      const p2y = actual.y + (dy2 / len2) * r;

      d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${actual.x.toFixed(1)} ${actual.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
    }

    const ultimo = puntos[puntos.length - 1];
    d += ` L ${ultimo.x.toFixed(1)} ${ultimo.y.toFixed(1)}`;
    return d;
  }

  function obtenerIndiceColumna(tarjeta) {
    const lista = Array.from(tarjeta.parentElement.children);
    return Math.max(0, lista.indexOf(tarjeta));
  }

  function crearRutaOrtogonal(origenEl, destinoEl) {
    const mallaRect = malla.getBoundingClientRect();
    const oRect = origenEl.getBoundingClientRect();
    const dRect = destinoEl.getBoundingClientRect();

    const salidaX = oRect.left + oRect.width / 2 - mallaRect.left;
    const salidaY = oRect.bottom - mallaRect.top;
    const entradaX = dRect.left + dRect.width / 2 - mallaRect.left;
    const entradaY = dRect.top - mallaRect.top - 1;

    const semOrigen = Number(origenEl.dataset.periodo);
    const semDestino = Number(destinoEl.dataset.periodo);
    const distancia = Math.abs(semDestino - semOrigen);

    // Misma columna y periodos consecutivos -> linea recta vertical.
    if (distancia <= 1 && Math.abs(salidaX - entradaX) < 2) {
      return `M ${entradaX.toFixed(1)} ${salidaY.toFixed(1)} L ${entradaX.toFixed(1)} ${entradaY.toFixed(1)}`;
    }

    // Periodos consecutivos con cambio de columna -> quiebre suave en la mitad del espacio libre.
    if (distancia <= 1) {
      const colOrigen = obtenerIndiceColumna(origenEl);
      const colDestino = obtenerIndiceColumna(destinoEl);
      const saltoColumnas = Math.abs(colDestino - colOrigen);
      // Desplaza el nivel horizontal para evitar choques y dejar tramo vertical limpio antes de la punta.
      const factor = saltoColumnas >= 2 ? 0.34 : 0.42;
      const mitadY = salidaY + (entradaY - salidaY) * factor;

      return construirPathRedondeado([
        { x: salidaX, y: salidaY },
        { x: salidaX, y: mitadY },
        { x: entradaX, y: mitadY },
        { x: entradaX, y: entradaY },
      ]);
    }

    // Saltos largos (2+ periodos): usa el corredor libre izquierdo (cols 1-3) o derecho (cols 4-5).
    const seccionOrigen = origenEl.closest('.plan-periodo');
    const seccionDestino = destinoEl.closest('.plan-periodo');
    const cabeceraRect = seccionOrigen.querySelector('.plan-periodo__cabecera').getBoundingClientRect();
    const cursosRect = seccionOrigen.querySelector('.plan-periodo__cursos').getBoundingClientRect();
    const cursosDestinoRect = seccionDestino.querySelector('.plan-periodo__cursos').getBoundingClientRect();

    const colOrigen = obtenerIndiceColumna(origenEl);
    const usaLadoDerecho = colOrigen >= 3;

    let canalX;
    if (usaLadoDerecho) {
      // Corredor limpio entre la columna 5 y la columna de complementos.
      const carril = 8 + (semOrigen % 3) * 4;
      canalX = cursosRect.right - mallaRect.left + carril;
    } else {
      // Corredor libre exacto entre la cabecera romana y la columna 1, con carriles separados por origen.
      const centroCorredor = (cabeceraRect.right + cursosRect.left) / 2 - mallaRect.left;
      const carril = ((semOrigen % 3) - 1) * 4;
      canalX = centroCorredor + carril;
    }

    // Quiebres respecto a la grilla principal para no invadir la altura extra que pueda tener la columna de complementos.
    const ySalida = cursosRect.bottom - mallaRect.top + 8;
    const yEntrada = cursosDestinoRect.top - mallaRect.top - 10;

    return construirPathRedondeado([
      { x: salidaX, y: salidaY },
      { x: salidaX, y: ySalida },
      { x: canalX, y: ySalida },
      { x: canalX, y: yEntrada },
      { x: entradaX, y: yEntrada },
      { x: entradaX, y: entradaY },
    ]);
  }

  // Registra un marcador de flecha por cada color de la paleta dentro de <defs>.
  function registrarMarcadoresColores() {
    const defs = svgLineas?.querySelector('defs');
    if (!defs) return;

    for (const [clave, hex] of Object.entries(COLORES_ARISTA)) {
      const id = `plan-flecha-color-${clave}`;
      if (defs.querySelector(`#${id}`)) continue;

      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
      marker.setAttribute('id', id);
      marker.setAttribute('markerUnits', 'userSpaceOnUse');
      marker.setAttribute('viewBox', '0 0 10 8');
      marker.setAttribute('markerWidth', '10');
      marker.setAttribute('markerHeight', '8');
      marker.setAttribute('refX', '8.5');
      marker.setAttribute('refY', '4');
      marker.setAttribute('orient', 'auto');

      const punta = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      punta.setAttribute('d', 'M 1 1 L 9 4 L 1 7 L 3 4 Z');
      punta.setAttribute('fill', hex);

      marker.appendChild(punta);
      defs.appendChild(marker);
    }
  }

  function redibujarLineas(animarCursoId) {
    grupoLineas.replaceChildren();

    if (!lineasHabilitadas() || malla.classList.contains('plan-malla--filtrada')) {
      return;
    }

    const cadenaHover = cursoHoverId ? obtenerCadena(cursoHoverId) : null;

    for (const { desde, hacia } of relaciones) {
      const aprobada = esAprobada(desde);
      const claveArista = `${desde}->${hacia}`;
      const esParteDeHover = Boolean(cadenaHover?.aristas.has(claveArista));

      if (!aprobada && !esParteDeHover) continue;

      const origenEl = tarjetaPorId.get(desde);
      const destinoEl = tarjetaPorId.get(hacia);
      if (!origenEl || !destinoEl) continue;

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', crearRutaOrtogonal(origenEl, destinoEl));

      const clases = ['plan-malla__linea'];
      let marcador = 'url(#plan-flecha-base)';

      if (esParteDeHover) {
        clases.push('plan-malla__linea--activa');
        marcador = 'url(#plan-flecha-activa)';
      } else if (aprobada) {
        const color = obtenerColorArista(desde, hacia);
        clases.push('plan-malla__linea--aprobada');
        path.style.stroke = color.hex;
        marcador = `url(#plan-flecha-color-${color.clave})`;
        if (cadenaHover) clases.push('plan-malla__linea--atenuada');
      }

      path.setAttribute('class', clases.join(' '));
      path.setAttribute('marker-end', marcador);
      grupoLineas.appendChild(path);

      if (animarCursoId && animarCursoId === desde) {
        const longitud = path.getTotalLength();
        path.style.setProperty('--longitud-linea', String(longitud));
        path.style.strokeDasharray = String(longitud);
        path.style.strokeDashoffset = String(longitud);
        path.getBoundingClientRect();
        path.classList.add('plan-malla__linea--animando');
      }
    }
  }

  function aplicarResaltadoCadena(cursoId) {
    cursoHoverId = cursoId;

    if (!cursoId || !lineasHabilitadas() || malla.classList.contains('plan-malla--filtrada')) {
      for (const tarjeta of tarjetas) {
        tarjeta.classList.remove('plan-curso--cadena', 'plan-curso--atenuada');
      }
      redibujarLineas(false);
      return;
    }

    const { nodos, aristas } = obtenerCadena(cursoId);
    if (aristas.size === 0) {
      cursoHoverId = null;
      return;
    }

    for (const tarjeta of tarjetas) {
      const id = tarjeta.dataset.cursoId;
      const enCadena = nodos.has(id);
      tarjeta.classList.toggle('plan-curso--cadena', enCadena && id !== cursoId);
      tarjeta.classList.toggle('plan-curso--atenuada', !enCadena);
    }

    redibujarLineas(false);
  }

  // ---------- Modal accesible ----------
  function refrescarModal(tarjeta) {
    const id = tarjeta.dataset.cursoId;
    const esPractica = tarjeta.dataset.practica === 'true';
    const tipo = tarjeta.dataset.tipo || 'curso';
    const codigo = tarjeta.dataset.codigo || '';
    const distribucion = tarjeta.dataset.distribucionHoraria || '';
    const aprobada = esAprobada(id);
    const disponible = esDisponible(tarjeta);

    if (esPractica) {
      modalPeriodo.textContent = `Período ${tarjeta.dataset.periodoRomano} · Culminación`;
    } else {
      modalPeriodo.textContent = codigo
        ? `Período ${tarjeta.dataset.periodoRomano} · ${codigo}`
        : `Período ${tarjeta.dataset.periodoRomano}`;
    }

    modalEstado.className = 'plan-modal__estado';
    if (aprobada) {
      modalEstado.textContent = 'Aprobada';
      modalEstado.classList.add('plan-modal__estado--aprobada');
    } else if (disponible) {
      modalEstado.textContent = 'Disponible';
    } else {
      modalEstado.textContent = 'Requiere previa';
      modalEstado.classList.add('plan-modal__estado--bloqueada');
    }

    modalNombre.textContent = tarjeta.dataset.nombre;
    if (esPractica) {
      modalCreditos.textContent = 'Etapa final del plan académico';
    } else if (tipo === 'laboratorio') {
      modalCreditos.textContent = 'Laboratorio / Taller · Sin créditos académicos';
    } else if (tipo === 'ingles') {
      modalCreditos.textContent = 'Módulo de inglés · Sin créditos académicos';
    } else if (tipo === 'trabajo-social') {
      modalCreditos.textContent = 'Requisito institucional · Sin créditos académicos';
    } else if (tipo === 'seminario' || Number(tarjeta.dataset.creditos) === 0) {
      modalCreditos.textContent = 'Seminario · Sin créditos académicos';
    } else {
      modalCreditos.textContent = distribucion
        ? `${tarjeta.dataset.creditos} créditos académicos · Distribución ${distribucion}`
        : `${tarjeta.dataset.creditos} créditos académicos`;
    }

    modalRequisito.replaceChildren();
    const requisitos = JSON.parse(tarjeta.dataset.requisitos || '[]');
    const reqNombresTexto = tarjeta.dataset.requisitoNombres;

    if (requisitos.length > 0) {
      const listaChips = document.createElement('div');
      listaChips.className = 'plan-modal__chips';
      for (const req of requisitos) {
        const etiquetaReq = document.createElement('span');
        etiquetaReq.className = 'plan-modal__chip';
        etiquetaReq.textContent = `${req.nombre} (Período ${req.periodoRomano})`;
        listaChips.appendChild(etiquetaReq);
      }
      modalRequisito.appendChild(listaChips);
    } else if (reqNombresTexto) {
      modalRequisito.textContent = reqNombresTexto;
    } else {
      modalRequisito.textContent = 'Sin requisito previo';
    }

    const desbloquea = JSON.parse(tarjeta.dataset.desbloquea || '[]');
    modalDesbloquea.replaceChildren();

    if (desbloquea.length > 0) {
      modalBloqueDesbloquea.hidden = false;
      for (const item of desbloquea) {
        const chip = document.createElement('span');
        chip.className = 'plan-modal__chip';
        chip.textContent = `${item.nombre} (${item.periodoRomano})`;
        modalDesbloquea.appendChild(chip);
      }
    } else {
      modalBloqueDesbloquea.hidden = true;
    }

    const correqNombre = tarjeta.dataset.correquisitoNombre;
    const correqPeriodo = tarjeta.dataset.correquisitoPeriodo;
    if (modalBloqueCorrequisito && modalCorrequisito) {
      if (correqNombre) {
        modalBloqueCorrequisito.hidden = false;
        const mismoPeriodo = !correqPeriodo || correqPeriodo === tarjeta.dataset.periodoRomano;
        const sufijoPeriodo = mismoPeriodo ? '' : ` (Período ${correqPeriodo})`;
        modalCorrequisito.textContent = `Al llevar ${tarjeta.dataset.nombre} debes llevar también ${correqNombre}${sufijoPeriodo}; al marcar una se selecciona automáticamente la otra.`;
      } else {
        modalBloqueCorrequisito.hidden = true;
      }
    }

    modalToggle.disabled = !aprobada && !disponible;
    modalToggle.textContent = aprobada
      ? 'Quitar de aprobadas'
      : disponible
        ? 'Marcar como aprobada'
        : 'Bloqueada · Requiere previa';
    modalToggle.classList.toggle('plan-modal__toggle--aprobada', aprobada);
    modalToggle.classList.toggle('plan-modal__toggle--bloqueada', !aprobada && !disponible);
  }

  function abrirModal(tarjeta, disparador) {
    cursoModalId = tarjeta.dataset.cursoId;
    disparadorModal = disparador || null;
    refrescarModal(tarjeta);
    modal.hidden = false;
    modalDialogo.focus();
  }

  function cerrarModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    cursoModalId = null;
    if (disparadorModal) {
      disparadorModal.focus();
      disparadorModal = null;
    }
  }

  let avisoTimer;
  function mostrarAviso(mensaje) {
    if (!avisoEl) return;
    window.clearTimeout(avisoTimer);
    avisoEl.textContent = mensaje;
    avisoEl.hidden = false;
    avisoTimer = window.setTimeout(() => {
      avisoEl.hidden = true;
    }, 4500);
  }

  function alternarAprobacion(cursoId) {
    const tarjeta = tarjetaPorId.get(cursoId);
    if (!tarjeta) return;
    const correqId = tarjeta.dataset.correquisitoId;
    const marcando = !esAprobada(cursoId);

    if (marcando) {
      if (!esDisponible(tarjeta)) {
        mostrarAviso(obtenerMotivoBloqueo(tarjeta));
        return;
      }
      avance[cursoId] = true;
      if (correqId) avance[correqId] = true;
    } else {
      delete avance[cursoId];
      if (correqId) delete avance[correqId];
    }

    const excluidas = new Set([cursoId]);
    if (correqId) excluidas.add(correqId);
    const cascada = marcando ? [] : limpiarAvanceInvalido(excluidas);

    guardarAvance(avance);
    actualizarEstadosTarjetas();
    aplicarFiltros();
    redibujarLineas(marcando ? cursoId : false);

    if (marcando && correqId) {
      const nombre = tarjeta.dataset.nombre;
      const correqNombre = tarjeta.dataset.correquisitoNombre;
      mostrarAviso(`Al llevar ${nombre} también debes llevar ${correqNombre} (ambas marcadas).`);
    } else if (!marcando && (correqId || cascada.length > 0)) {
      const nombre = tarjeta.dataset.nombre;
      const partes = [];
      if (correqId) {
        partes.push(`junto con ${tarjeta.dataset.correquisitoNombre}`);
      }
      if (cascada.length > 0) {
        partes.push(`y ${cascada.length} dependiente(s) (${cascada.join(', ')})`);
      }
      mostrarAviso(`Se desmarcó ${nombre} ${partes.join(' ')}.`);
    }

    if (cursoModalId && tarjetaPorId.has(cursoModalId)) {
      refrescarModal(tarjetaPorId.get(cursoModalId));
    }
  }

  // ---------- Eventos ----------
  for (const tarjeta of tarjetas) {
    const id = tarjeta.dataset.cursoId;
    const trigger = tarjeta.querySelector('.plan-curso__trigger');
    const check = tarjeta.querySelector('.plan-curso__check');

    trigger.addEventListener('click', () => abrirModal(tarjeta, trigger));
    check.addEventListener('click', () => alternarAprobacion(id));

    tarjeta.addEventListener('mouseenter', () => aplicarResaltadoCadena(id));
    tarjeta.addEventListener('mouseleave', () => aplicarResaltadoCadena(null));
  }

  for (const boton of botonesVista) {
    boton.addEventListener('click', () => {
      vistaPreferida = boton.dataset.vista === 'mapa' ? 'mapa' : 'lista';
      try {
        localStorage.setItem(STORAGE_VISTA, vistaPreferida);
      } catch {
        // Sin acceso a localStorage.
      }
      aplicarVista();
      redibujarLineas(false);
    });
  }

  for (const boton of botonesFiltro) {
    boton.addEventListener('click', () => {
      filtroActivo = boton.dataset.filtro;
      sincronizarBotonesFiltro();
      aplicarFiltros();
    });
  }

  inputBusqueda.addEventListener('input', () => {
    textoBusqueda = inputBusqueda.value;
    botonLimpiarBusqueda.hidden = textoBusqueda.length === 0;
    aplicarFiltros();
  });

  botonLimpiarBusqueda.addEventListener('click', () => {
    textoBusqueda = '';
    inputBusqueda.value = '';
    botonLimpiarBusqueda.hidden = true;
    aplicarFiltros();
    inputBusqueda.focus();
  });

  botonVacioLimpiar.addEventListener('click', () => {
    filtroActivo = 'todas';
    textoBusqueda = '';
    inputBusqueda.value = '';
    botonLimpiarBusqueda.hidden = true;
    sincronizarBotonesFiltro();
    aplicarFiltros();
  });

  botonReiniciar.addEventListener('click', () => {
    avance = {};
    guardarAvance(avance);
    actualizarEstadosTarjetas();
    aplicarFiltros();
  });

  for (const punto of puntosTimeline) {
    punto.addEventListener('click', () => {
      const numero = punto.dataset.semestre;
      const seccion = document.querySelector(`.plan-periodo[data-semestre="${numero}"]`);
      if (!seccion) return;

      if (seccion.classList.contains('plan-periodo--oculto')) {
        filtroActivo = 'todas';
        textoBusqueda = '';
        inputBusqueda.value = '';
        botonLimpiarBusqueda.hidden = true;
        sincronizarBotonesFiltro();
        aplicarFiltros();
      }

      seccion.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  modalCerrar.addEventListener('click', cerrarModal);
  modal.addEventListener('click', (evento) => {
    if (evento.target === modal) cerrarModal();
  });
  modalToggle.addEventListener('click', () => {
    if (cursoModalId) alternarAprobacion(cursoModalId);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !modal.hidden) cerrarModal();
  });

  // Sombra sutil cuando la barra sticky se despega del hero.
  const actualizarSombraSticky = () => {
    if (!controles) return;
    controles.classList.toggle('plan-controles--fijado', controles.getBoundingClientRect().top <= 1);
  };
  window.addEventListener('scroll', actualizarSombraSticky, { passive: true });

  // Marca en el timeline el periodo visible al hacer scroll.
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.find((e) => e.isIntersecting);
        if (!visible) return;
        const numero = visible.target.dataset.semestre;
        for (const punto of puntosTimeline) {
          punto.classList.toggle('plan-timeline__punto--activo', punto.dataset.semestre === numero);
        }
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0.05 }
    );
    for (const seccion of seccionesPeriodo) observador.observe(seccion);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      aplicarVista();
      redibujarLineas(false);
    }, 140);
  });

  // Inicializacion
  registrarMarcadoresColores();
  let avanceModificado = false;
  for (const id of Object.keys(avance)) {
    if (!tarjetaPorId.has(id)) {
      delete avance[id];
      avanceModificado = true;
    }
  }
  // Si un usuario ya tenia una materia aprobada antes de incorporar los laboratorios, sincroniza su nuevo laboratorio.
  for (const tarjeta of tarjetas) {
    const id = tarjeta.dataset.cursoId;
    const correqId = tarjeta.dataset.correquisitoId;
    if (!esAprobada(id) || !correqId || esAprobada(correqId)) continue;
    const correqTarjeta = tarjetaPorId.get(correqId);
    if (
      correqTarjeta?.dataset.tipo === 'laboratorio' &&
      requisitosDirectosCumplidos(tarjeta) &&
      requisitosDirectosCumplidos(correqTarjeta)
    ) {
      avance[correqId] = true;
      avanceModificado = true;
    }
  }
  if (limpiarAvanceInvalido().length > 0 || avanceModificado) {
    guardarAvance(avance);
  }
  aplicarVista();
  actualizarEstadosTarjetas();
  aplicarFiltros();
  actualizarSombraSticky();
}

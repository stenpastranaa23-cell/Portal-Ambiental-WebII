// Modo "Calidad del aire" del centro de modelacion, al estilo del mapa de PurpleAir:
// el sensor PurpleAir de la Facultad (medido, en vivo) y las ciudades de Honduras estimadas con
// el modelo CAMS (Open-Meteo), cada punto con su ICA en un circulo de color. Se elige el
// promedio de tiempo (ahora, 10 min ... 7 dias) y un punto para ver su detalle en el panel.
// PurpleAir no deja leer sus datos con fetch desde otro sitio (CORS), pero si con JSONP,
// que es lo mismo que usa su widget oficial. Los puntos se anuncian con el evento
// "aire:puntos" para que el mapa (centro.js) los dibuje; al tocar uno, el mapa avisa con
// "aire:elegir". Sale sin hacer nada si no hay panel.

import { aire as datosAire } from '../data/simulaciones.js';

const ACTUALIZAR_CADA = 2 * 60 * 1000;
const ACTUALIZAR_MODELO_CADA = 30 * 60 * 1000; // el modelo cambia cada hora
const OPEN_METEO = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const SENSOR = 'sensor';
const SIN_CONEXION = 60 * 60; // segundos sin reportar para avisar que la estacion esta apagada
const ICA_MAXIMO = 300; // el medidor y el simulador llegan hasta "Muy danina"

// Indice de calidad del aire (ICA / AQI de la EPA de EE. UU., cortes de 2024) a partir de PM2.5.
// `consejos`: ejercicio al aire libre, grupos sensibles y ventanas.
const CORTES = [
  { hasta: 9.0, rango: [0, 50], nombre: 'Buena', color: '#3fbf5a', consejos: ['si', 'si', 'si'] },
  { hasta: 35.4, rango: [51, 100], nombre: 'Moderada', color: '#e3c51b', consejos: ['si', 'cuidado', 'si'] },
  { hasta: 55.4, rango: [101, 150], nombre: 'Dañina para grupos sensibles', color: '#ff8a1f', consejos: ['cuidado', 'no', 'cuidado'] },
  { hasta: 125.4, rango: [151, 200], nombre: 'Dañina', color: '#e8423f', consejos: ['no', 'no', 'no'] },
  { hasta: 225.4, rango: [201, 300], nombre: 'Muy dañina', color: '#9b4fb0', consejos: ['no', 'no', 'no'] },
  { hasta: Infinity, rango: [301, 500], nombre: 'Peligrosa', color: '#8a1131', consejos: ['no', 'no', 'no'] },
];

const CONSEJOS = [
  { tema: 'Ejercicio al aire libre', si: 'Adelante', cuidado: 'Con moderación', no: 'Mejor bajo techo' },
  { tema: 'Grupos sensibles', si: 'Sin riesgo', cuidado: 'Atentos a síntomas', no: 'Eviten salir' },
  { tema: 'Ventanas', si: 'Abiertas', cuidado: 'Ventilar poco', no: 'Cerradas' },
];

// Promedios que PurpleAir guarda en "Stats" (v = ahora ... v6 = una semana) y las horas que
// abarcan, para sacar el mismo promedio de los datos horarios del modelo.
const PROMEDIOS = [
  ['v', 'Ahora', 0],
  ['v1', '10 min', 0],
  ['v2', '30 min', 0],
  ['v3', '1 h', 1],
  ['v4', '6 h', 6],
  ['v5', '24 h', 24],
  ['v6', '7 días', 168],
];

// Texto oscuro sobre los colores claros (verde, amarillo, naranja), blanco sobre los oscuros.
export const textoSobre = (color) => (['#3fbf5a', '#e3c51b', '#ff8a1f'].includes(color) ? '#10210f' : '#ffffff');

// Del JSON de Open-Meteo (una ciudad) saca el PM2.5 de cada promedio.
export function promediosDelModelo(lugar) {
  const { current, hourly } = lugar;
  const ahora = Number(current?.pm2_5);
  // ultima hora ya transcurrida
  let fin = hourly.time.findLastIndex((t) => t <= current.time);
  if (fin < 0) fin = hourly.time.length - 1;
  const media = (horas) => {
    const valores = hourly.pm2_5.slice(Math.max(0, fin - horas + 1), fin + 1).filter((v) => Number.isFinite(v));
    return valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : null;
  };
  const pm = {};
  PROMEDIOS.forEach(([clave, , horas]) => {
    pm[clave] = horas === 0 ? (Number.isFinite(ahora) ? ahora : media(1)) : media(horas);
  });
  return pm;
}

export function categoriaPorIca(ica) {
  return CORTES.find((corte) => ica <= corte.rango[1]) || CORTES.at(-1);
}

export function calcularIca(pm) {
  let desde = 0;
  for (const corte of CORTES) {
    if (pm <= corte.hasta || corte.hasta === Infinity) {
      const [icaMin, icaMax] = corte.rango;
      const tope = corte.hasta === Infinity ? 500.4 : corte.hasta;
      const ica = Math.round(((icaMax - icaMin) / (tope - desde)) * (Math.min(pm, tope) - desde) + icaMin);
      return { ica, ...corte };
    }
    desde = corte.hasta + 0.1;
  }
}

function jsonp(url) {
  return new Promise((resolver, rechazar) => {
    const nombre = `aireRespuesta${Date.now()}`;
    const script = document.createElement('script');
    const limpiar = () => {
      delete window[nombre];
      script.remove();
    };
    window[nombre] = (datos) => {
      limpiar();
      resolver(datos);
    };
    script.onerror = () => {
      limpiar();
      rechazar(new Error('sin respuesta'));
    };
    script.src = `${url}&callback=${nombre}`;
    document.body.appendChild(script);
    window.setTimeout(() => rechazar(new Error('tiempo agotado')), 15000);
  });
}

// Promedio de los canales que PurpleAir no marca como fallidos, para una clave de Stats.
function promedio(canales, clave) {
  const valores = canales
    .map((canal) => {
      try {
        return Number(JSON.parse(canal.Stats)[clave]);
      } catch {
        return clave === 'v' ? Number(canal.PM2_5Value) : NaN;
      }
    })
    .filter((valor) => Number.isFinite(valor));
  if (valores.length === 0) return null;
  return valores.reduce((suma, valor) => suma + valor, 0) / valores.length;
}

const haceCuanto = (segundos) => {
  const minutos = Math.max(0, Math.round((Date.now() / 1000 - segundos) / 60));
  if (minutos < 1) return 'hace un momento';
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 48 * 60) return `hace ${Math.round(minutos / 60)} h`;
  return `hace ${Math.round(minutos / 1440)} días`;
};

// Punto de un arco del medidor: 0 = izquierda, ICA_MAXIMO = derecha.
const SVG = 'http://www.w3.org/2000/svg';
const punto = (ica, radio) => {
  const angulo = Math.PI * (1 - Math.min(ica, ICA_MAXIMO) / ICA_MAXIMO);
  return [110 + radio * Math.cos(angulo), 110 - radio * Math.sin(angulo)];
};

function dibujarMedidor() {
  const segmentos = document.getElementById('aire-segmentos');
  CORTES.filter((corte) => corte.rango[0] < ICA_MAXIMO).forEach((corte) => {
    const [x1, y1] = punto(corte.rango[0], 88);
    const [x2, y2] = punto(Math.min(corte.rango[1] + 1, ICA_MAXIMO), 88);
    const arco = document.createElementNS(SVG, 'path');
    arco.setAttribute('d', `M${x1} ${y1} A88 88 0 0 1 ${x2} ${y2}`);
    arco.setAttribute('stroke', corte.color);
    arco.setAttribute('class', 'medidor__segmento');
    segmentos.appendChild(arco);
  });

  const marcas = document.getElementById('aire-marcas');
  [0, 50, 100, 150, 200, 300].forEach((valor) => {
    const [x, y] = punto(valor, 66);
    const texto = document.createElementNS(SVG, 'text');
    texto.setAttribute('x', x);
    texto.setAttribute('y', y + 3);
    texto.setAttribute('class', 'medidor__marca');
    texto.textContent = valor;
    marcas.appendChild(texto);
  });
}

export function iniciarAire() {
  const consola = document.getElementById('consola');
  if (!consola || !document.getElementById('aire-indice')) return;

  const $ = (id) => document.getElementById(id);
  const simulador = $('aire-simulador');
  const botonReal = $('aire-real');
  const fuente = $('aire-fuente');
  dibujarMedidor();
  let simulando = false;
  let promedioActual = 'v1'; // PurpleAir abre con el promedio de 10 min
  let elegido = SENSOR;

  // Puntos del mapa: el sensor del campus y las ciudades del modelo.
  // pm: PM2.5 por promedio ({ v, v1, ... v6 }); null mientras no hay lectura.
  const puntos = new Map([[SENSOR, { id: SENSOR, nombre: 'UNICAH', lugarNombre: datosAire.lugar, tipo: 'sensor', lugar: [-87.247828, 14.054234], pm: null }]]);
  datosAire.ciudades.forEach((c, i) => puntos.set(`ciudad-${i}`, { id: `ciudad-${i}`, nombre: c.nombre, tipo: 'modelo', lugar: c.lugar, pm: null }));

  const icaDe = (punto, clave = promedioActual) => {
    const pm = punto.pm?.[clave];
    return pm == null ? null : { pm, ...calcularIca(pm) };
  };

  // Botones de promedio (como el selector de PurpleAir)
  const caja = $('aire-promedios');
  caja.innerHTML = PROMEDIOS.map(([clave, etiqueta]) => `<button type="button" role="radio" class="promedios__boton" data-clave="${clave}" aria-checked="${clave === promedioActual}">${etiqueta}</button>`).join('');
  caja.addEventListener('click', (e) => {
    const boton = e.target.closest('[data-clave]');
    if (!boton) return;
    promedioActual = boton.dataset.clave;
    caja.querySelectorAll('[data-clave]').forEach((b) => b.setAttribute('aria-checked', b === boton));
    pintarTodo();
  });

  // Muestra un indice en el medidor y los consejos (real o simulado).
  const mostrar = (ica) => {
    const { nombre, color, consejos } = categoriaPorIca(ica);
    consola.style.setProperty('--aire-color', color);
    consola.dataset.ica = ica;
    $('aire-indice').textContent = ica;
    $('aire-categoria').textContent = nombre;
    $('aire-aguja').style.transform = `rotate(${(Math.min(ica, ICA_MAXIMO) / ICA_MAXIMO) * 180 - 90}deg)`;
    $('aire-sim-valor').textContent = simulando ? `ICA ${ica}` : '';
    $('aire-consejos').innerHTML = CONSEJOS.map(
      (consejo, i) =>
        `<li class="consejos__item consejos__item--${consejos[i]}"><span>${consejo.tema}</span><strong>${consejo[consejos[i]]}</strong></li>`
    ).join('');
  };

  const pintarBarras = (punto) => {
    $('aire-barras').innerHTML = PROMEDIOS.map(([clave, etiqueta]) => {
      const lectura = icaDe(punto, clave);
      if (!lectura) return '';
      const { ica, color, pm } = lectura;
      const alto = Math.max(4, (Math.min(ica, 150) / 150) * 100);
      return `<div class="barras__barra${clave === promedioActual ? ' barras__barra--activa' : ''}" tabindex="0" data-tip="${etiqueta}: ICA ${ica} · PM2.5 ${pm.toFixed(1)} µg/m³">
        <span class="barras__valor">${ica}</span>
        <span class="barras__relleno" style="height:${alto}%;background:${color}"></span>
        <span class="barras__etiqueta">${etiqueta}</span>
      </div>`;
    }).join('');
  };

  // Panel con el punto elegido
  const pintarPanel = () => {
    const punto = puntos.get(elegido);
    const esSensor = punto.tipo === 'sensor';
    consola.dataset.aireTipo = punto.tipo;
    $('aire-titulo').textContent = esSensor ? 'Calidad del aire' : punto.nombre;
    $('aire-barras-titulo').textContent = esSensor ? 'Promedios del sensor (ICA)' : 'Promedios del modelo (ICA)';
    fuente.href = esSensor ? fuente.dataset.sensorEnlace : fuente.dataset.modeloEnlace;
    fuente.textContent = esSensor ? 'Ver en PurpleAir →' : 'Sobre el modelo →';
    if (!esSensor) {
      $('aire-estacion').textContent = 'Estimación del modelo · Honduras';
      $('aire-estado-texto').textContent = 'Modelo CAMS';
      $('aire-hora').textContent = `${datosAire.modelo.nombre}: aire estimado en una celda de unos 10 km, no es una medición.`;
    } else if (punto.estado) {
      $('aire-estacion').textContent = punto.estado.etiqueta;
      $('aire-estado-texto').textContent = punto.estado.texto;
      $('aire-hora').textContent = punto.estado.hora;
    }
    consola.classList.toggle('consola--aire-sin-conexion', esSensor && Boolean(punto.estado?.desconectada));
    const lectura = icaDe(punto);
    $('aire-pm').textContent = lectura ? `${lectura.pm.toFixed(1)} µg/m³` : '--';
    pintarBarras(punto);
    if (!simulando) {
      if (lectura) {
        mostrar(lectura.ica);
        simulador.value = lectura.ica;
      } else {
        $('aire-indice').textContent = '--';
        $('aire-categoria').textContent = esSensor ? 'Leyendo la estación…' : 'Leyendo el modelo…';
      }
    }
  };

  // Avisa al mapa: cada punto con su ICA y color (el elegido, con el valor simulado si lo hay)
  const avisarMapa = () => {
    const lista = [...puntos.values()].map((p) => {
      let lectura = icaDe(p);
      if (simulando && p.id === elegido) lectura = { ica: Number(simulador.value), ...categoriaPorIca(Number(simulador.value)) };
      return {
        id: p.id,
        nombre: p.nombre,
        tipo: p.tipo,
        lugar: p.lugar,
        elegido: p.id === elegido,
        ica: lectura?.ica ?? null,
        categoria: lectura?.nombre ?? '',
        color: lectura?.color ?? '#64748b',
        texto: lectura ? textoSobre(lectura.color) : '#ffffff',
      };
    });
    document.dispatchEvent(new CustomEvent('aire:puntos', { detail: lista }));
  };

  const pintarTodo = () => {
    pintarPanel();
    avisarMapa();
  };

  document.addEventListener('aire:elegir', (e) => {
    if (!puntos.has(e.detail)) return;
    elegido = e.detail;
    simulando = false;
    botonReal.hidden = true;
    pintarTodo();
  });

  // --- sensor PurpleAir ---
  const pintarSensor = (datos) => {
    const canales = datos.results.filter((canal) => !canal.Flag);
    const principal = datos.results.find((canal) => !canal.ParentID) || datos.results[0];
    if (promedio(canales, 'v1') === null) throw new Error('sin lectura valida');
    const sensor = puntos.get(SENSOR);
    sensor.pm = Object.fromEntries(PROMEDIOS.map(([clave]) => [clave, promedio(canales, clave)]));

    if (principal.humidity) $('aire-humedad').textContent = `${principal.humidity} %`;
    // El sensor mide dentro de su carcasa: PurpleAir sugiere restar unos 8 °F.
    if (principal.temp_f) $('aire-temperatura').textContent = `${Math.round(((Number(principal.temp_f) - 8 - 32) * 5) / 9)} °C`;
    if (principal.pressure) $('aire-presion').textContent = `${Math.round(Number(principal.pressure))} hPa`;

    const desconectada = Date.now() / 1000 - principal.LastSeen > SIN_CONEXION;
    sensor.estado = {
      desconectada,
      etiqueta: `Estación ${principal.Label}`,
      texto: desconectada ? `Sin conexión ${haceCuanto(principal.LastSeen)}` : 'En línea',
      hora: desconectada
        ? `La estación no envía datos desde ${haceCuanto(principal.LastSeen)}: se muestra su última lectura.`
        : `Última lectura ${haceCuanto(principal.LastSeen)}.`,
    };
    pintarTodo();
  };

  const leerSensor = () =>
    jsonp(`https://www.purpleair.com/widget.json?show=${consola.dataset.sensor}`)
      .then(pintarSensor)
      .catch(() => {
        puntos.get(SENSOR).estado = { desconectada: true, etiqueta: 'Estación UNICAH', texto: 'Sin lectura', hora: 'No pudimos leer la estación. Intenta más tarde o revísala en PurpleAir.' };
        pintarTodo();
      });

  // --- modelo de las ciudades (una sola consulta para todas) ---
  const leerModelo = async () => {
    const ciudades = [...puntos.values()].filter((p) => p.tipo === 'modelo');
    const parametros = new URLSearchParams({
      latitude: ciudades.map((c) => c.lugar[1].toFixed(3)).join(','),
      longitude: ciudades.map((c) => c.lugar[0].toFixed(3)).join(','),
      current: 'pm2_5',
      hourly: 'pm2_5',
      past_days: '7',
      forecast_days: '1',
      timezone: 'America/Tegucigalpa',
    });
    try {
      const respuesta = await fetch(`${OPEN_METEO}?${parametros}`);
      if (!respuesta.ok) throw new Error(respuesta.status);
      const datos = await respuesta.json();
      (Array.isArray(datos) ? datos : [datos]).forEach((lugar, i) => {
        if (ciudades[i]) ciudades[i].pm = promediosDelModelo(lugar);
      });
      pintarTodo();
    } catch {
      // sin el modelo el mapa sigue con el sensor; los circulos quedan grises
    }
  };

  // Simulador: mueve el medidor y el punto elegido sin tocar el dato real.
  simulador.addEventListener('input', () => {
    simulando = true;
    botonReal.hidden = false;
    mostrar(Number(simulador.value));
    avisarMapa();
  });

  botonReal.addEventListener('click', () => {
    simulando = false;
    botonReal.hidden = true;
    pintarTodo();
  });

  mostrar(0);
  pintarTodo();
  // el mapa puede cargar despues: cuando este listo pide los puntos otra vez
  document.addEventListener('aire:pedir', avisarMapa);
  leerSensor();
  leerModelo();
  window.setInterval(leerSensor, ACTUALIZAR_CADA);
  window.setInterval(leerModelo, ACTUALIZAR_MODELO_CADA);
}

// Logica del calendario ambiental (sin DOM, para poder probarla): ubica cada fecha en el ano
// que se pida, arma las semanas del mes y busca la proxima fecha ambiental.

const DIA_MS = 24 * 60 * 60 * 1000;

// Dia del mes (1-31) en que cae una fecha ambiental en un ano dado.
export function diaEnAno(fecha, ano) {
  if (!fecha.regla) return fecha.dia;
  const { mes, diaSemana, numero } = fecha.regla;
  if (numero > 0) {
    const primero = new Date(ano, mes - 1, 1).getDay();
    return 1 + ((diaSemana - primero + 7) % 7) + (numero - 1) * 7;
  }
  const ultimoDia = new Date(ano, mes, 0).getDate();
  const ultimo = new Date(ano, mes - 1, ultimoDia).getDay();
  return ultimoDia - ((ultimo - diaSemana + 7) % 7);
}

const mesDe = (fecha) => fecha.regla?.mes ?? fecha.mes;

// Fechas ambientales de un mes (mes de 0 a 11, como Date): Map dia -> [fechas].
export function fechasDelMes(fechas, ano, mes) {
  const porDia = new Map();
  for (const fecha of fechas) {
    if (mesDe(fecha) !== mes + 1) continue;
    const dia = diaEnAno(fecha, ano);
    if (!porDia.has(dia)) porDia.set(dia, []);
    porDia.get(dia).push(fecha);
  }
  return porDia;
}

export function fechasDelDia(fechas, dia) {
  return fechasDelMes(fechas, dia.getFullYear(), dia.getMonth()).get(dia.getDate()) ?? [];
}

// Semanas del mes, de domingo a sabado; los huecos antes del dia 1 y despues del ultimo son null.
export function semanasDelMes(ano, mes) {
  const inicio = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  const celdas = [...Array(inicio).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (celdas.length % 7) celdas.push(null);
  const semanas = [];
  for (let i = 0; i < celdas.length; i += 7) semanas.push(celdas.slice(i, i + 7));
  return semanas;
}

// Proxima fecha ambiental despues de "desde" (sin contarlo), aunque sea del ano siguiente.
export function proximaFecha(fechas, desde) {
  let mejor = null;
  for (const fecha of fechas) {
    for (const ano of [desde.getFullYear(), desde.getFullYear() + 1]) {
      const cuando = new Date(ano, mesDe(fecha) - 1, diaEnAno(fecha, ano));
      if (cuando <= soloFecha(desde)) continue;
      if (!mejor || cuando < mejor.cuando) mejor = { fecha, cuando };
      break;
    }
  }
  return mejor;
}

export function soloFecha(dia) {
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate());
}

export function diasEntre(desde, hasta) {
  return Math.round((soloFecha(hasta) - soloFecha(desde)) / DIA_MS);
}

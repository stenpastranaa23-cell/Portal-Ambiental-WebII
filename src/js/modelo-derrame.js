// Modelo del derrame en el rio (sin nada del navegador, para poder probarlo con node --test).
//
// Es la solucion analitica de la ecuacion de adveccion-dispersion 1D con decaimiento de
// primer orden para un vertido instantaneo de masa M en toda la seccion del rio:
//
//   C(x, t) = M / (A · sqrt(4·π·D·t)) · exp(-(x - U·t)² / (4·D·t)) · exp(-k·t)
//
// U: velocidad media, A: area de la seccion, D: coeficiente de dispersion longitudinal,
// k: constante de decaimiento. La hidraulica sale del caudal con relaciones de geometria
// hidraulica (Leopold y Maddock) y D con la formula de Fischer (1975).
// Supuestos: tramo uniforme, mezcla completa en la seccion y sin afluentes.

const G = 9.81;
const PENDIENTE = 0.003; // pendiente media del Choluteca aguas abajo de Tegucigalpa (aprox.)

// Geometria hidraulica a partir del caudal Q (m³/s). La pendiente cambia con el tipo de cauce
// (una quebrada de montaña es mas empinada que un rio grande de llanura).
export function hidraulica(caudal, pendiente = PENDIENTE) {
  const velocidad = 0.25 * caudal ** 0.3; // m/s
  const ancho = 6 * caudal ** 0.5; // m
  const profundidad = caudal / (velocidad * ancho); // continuidad: Q = U·W·h
  const friccion = Math.sqrt(G * profundidad * pendiente); // velocidad de corte u*
  const dispersion = (0.011 * velocidad ** 2 * ancho ** 2) / (profundidad * friccion); // Fischer, m²/s
  return { caudal, velocidad, ancho, profundidad, area: ancho * profundidad, friccion, dispersion };
}

// contaminante: { masa (kg), k (1/dia), norma (mg/L) }
export function crearModelo(contaminante, caudal, { pendiente } = {}) {
  const h = hidraulica(caudal, pendiente);
  const k = contaminante.k / 86400; // 1/s
  const { velocidad: U, dispersion: D, area: A } = h;

  // Concentracion en mg/L a x metros del vertido y t segundos despues.
  const enMetros = (x, t) => {
    if (t <= 0) return 0;
    const kgPorM3 = (contaminante.masa / (A * Math.sqrt(4 * Math.PI * D * t))) * Math.exp(-((x - U * t) ** 2) / (4 * D * t)) * Math.exp(-k * t);
    return kgPorM3 * 1000;
  };

  // Interfaz en km y horas, que es lo que muestra la pagina.
  const concentracion = (km, horas) => enMetros(km * 1000, horas * 3600);
  const pico = (horas) => concentracion((U * horas * 3600) / 1000, horas);
  const llegada = (km) => (km * 1000) / U / 3600; // horas hasta que el centro de la pluma pasa por km

  // Lo que veria una estacion de monitoreo en km: pico, hora del pico y horas sobre la norma.
  const estacion = (km, paso = 0.02) => {
    const fin = llegada(km) * 2 + 6;
    let maximo = 0;
    let horaMaximo = 0;
    let sobreNorma = 0;
    for (let t = paso; t <= fin; t += paso) {
      const c = concentracion(km, t);
      if (c > maximo) {
        maximo = c;
        horaMaximo = t;
      }
      if (c > contaminante.norma) sobreNorma += paso;
    }
    return { km, pico: maximo, hora: horaMaximo, sobreNorma };
  };

  // Masa que queda en el agua (el resto se degrado).
  const masaRestante = (horas) => Math.exp(-k * horas * 3600);

  return { hidraulica: h, concentracion, enMetros, pico, llegada, estacion, masaRestante };
}

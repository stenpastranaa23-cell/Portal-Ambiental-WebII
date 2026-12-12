// Modelos educativos simplificados de las simulaciones del Laboratorio de Areas Ambientales.
// No tocan la pagina: se prueban en test/laboratorio.test.js.
// Son aproximaciones para explicar cada area, no herramientas de diseno.

export const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

// Convierte la entrada de un control a numero dentro de su rango; lo invalido vuelve al minimo.
export function leerNumero(texto, minimo, maximo) {
  const numero = Number(texto);
  return Number.isFinite(numero) ? limitar(numero, minimo, maximo) : minimo;
}

// ---------- Calidad del agua: oxigeno disuelto ----------

// Oxigeno disuelto de saturacion en agua dulce (mg/L) segun la temperatura (0-40 °C).
// Ajuste polinomico de la tabla de solubilidad de APHA (Standard Methods 4500-O); se aleja hasta 0.2 mg/L.
export function oxigenoSaturacion(temperatura) {
  const t = limitar(temperatura, 0, 40);
  return 14.652 - 0.41022 * t + 0.007991 * t ** 2 - 0.000077774 * t ** 3;
}

// carga y aireacion van de 0 a 100. La carga organica consume oxigeno; la aireacion lo repone.
export function oxigenoDisuelto({ temperatura, carga, aireacion }) {
  const saturacion = oxigenoSaturacion(temperatura);
  const consumo = limitar(carga, 0, 100) / 100;
  const reposicion = limitar(aireacion, 0, 100) / 100;
  const fraccion = limitar(1 - consumo * (1 - 0.6 * reposicion), 0, 1);
  return Math.round(saturacion * fraccion * 10) / 10;
}

// Umbrales de referencia para vida acuatica: bajo 2 mg/L hay hipoxia; sobre 5 mg/L la mayoria de peces vive bien.
export function estadoOxigeno(miligramos) {
  if (miligramos >= 5) return 'optimo';
  if (miligramos >= 2) return 'estres';
  return 'critico';
}

// ---------- Energias renovables ----------

export const FUENTES_ENERGIA = {
  // kWh al dia por kW instalado: horas de sol pico (solar) o 24 h por factor de planta (eolica).
  solar: { kwhPorKwDia: 5 },
  eolica: { kwhPorKwDia: 24 * 0.3 },
  // Biogas: kWh electricos por metro cubico de biogas en un generador pequeno.
  biogas: { kwhPorM3: 2 },
};

// Toneladas de CO2 que deja de emitir la red electrica por cada MWh generado limpio (valor educativo).
export const FACTOR_EMISION_RED = 0.5;
// Consumo electrico de referencia de un hogar (kWh al mes), para comparar.
export const CONSUMO_HOGAR_MES = 150;

// cantidad: kW instalados (solar y eolica) o m3 de biogas al dia.
export function energiaGenerada(fuente, cantidad) {
  const datos = FUENTES_ENERGIA[fuente];
  if (!datos) throw new Error(`Fuente desconocida: ${fuente}`);
  const diaria = fuente === 'biogas' ? cantidad * datos.kwhPorM3 : cantidad * datos.kwhPorKwDia;
  const anual = diaria * 365;
  return {
    kwhAnio: Math.round(anual),
    co2Evitado: Math.round((anual / 1000) * FACTOR_EMISION_RED * 10) / 10,
    hogares: Math.round((diaria * 30) / CONSUMO_HOGAR_MES * 10) / 10,
  };
}

// ---------- Suelos: infiltracion y escorrentia ----------

// Coeficientes de escorrentia del metodo racional (fraccion de la lluvia que corre por la superficie).
export const COBERTURAS = {
  bosque: { escorrentia: 0.15, erosion: 1 },
  agricola: { escorrentia: 0.45, erosion: 8 },
  desnudo: { escorrentia: 0.85, erosion: 25 },
};

// lluvia en mm/h. erosion es un indice relativo (bosque = 1) para comparar coberturas.
export function balanceSuelo(cobertura, lluvia) {
  const datos = COBERTURAS[cobertura];
  if (!datos) throw new Error(`Cobertura desconocida: ${cobertura}`);
  const escurre = Math.round(lluvia * datos.escorrentia);
  return {
    escurre,
    infiltra: lluvia - escurre,
    sedimento: Math.round(datos.erosion * (lluvia / 50) * 10) / 10,
  };
}

// ---------- Biodiversidad: bioindicadores de un rio ----------

// Sensibilidad simplificada a la contaminacion (10 = solo vive en agua muy limpia), al estilo del indice BMWP.
export const BIOINDICADORES = {
  plecopteros: { nombre: 'Plecópteros (moscas de piedra)', puntos: 10 },
  efemeropteros: { nombre: 'Efemerópteros (moscas de mayo)', puntos: 8 },
  tricopteros: { nombre: 'Tricópteros', puntos: 7 },
  odonatos: { nombre: 'Libélulas (larvas)', puntos: 6 },
  caracoles: { nombre: 'Caracoles de agua', puntos: 3 },
  quironomidos: { nombre: 'Quironómidos rojos', puntos: 2 },
  oligoquetos: { nombre: 'Lombrices acuáticas', puntos: 1 },
};

// Promedio de sensibilidad de lo encontrado: alto = agua limpia.
export function calidadPorBioindicadores(encontrados) {
  const validos = encontrados.filter((clave) => Object.hasOwn(BIOINDICADORES, clave));
  if (validos.length === 0) return null;
  const promedio = validos.reduce((suma, clave) => suma + BIOINDICADORES[clave].puntos, 0) / validos.length;
  const puntaje = Math.round(promedio * 10) / 10;
  if (puntaje >= 7) return { puntaje, estado: 'buena' };
  if (puntaje >= 4) return { puntaje, estado: 'regular' };
  return { puntaje, estado: 'mala' };
}

// ---------- Escena de fondo del simulador de agua ----------

export const MAXIMO_PECES = 36;

// Traduce las condiciones del rio a lo que se ve en el fondo animado (todo de 0 a 1, salvo peces).
// Con poco oxigeno hay menos peces y nadan mas lento; la carga organica enturbia el agua y tapa la luz.
export function parametrosEscena({ temperatura, aireacion, carga, oxigeno }) {
  const vida = limitar((oxigeno - 1.5) / (7.5 - 1.5), 0, 1);
  const suciedad = limitar(carga, 0, 100) / 100;
  const aire = limitar(aireacion, 0, 100) / 100;
  return {
    peces: Math.round(vida ** 1.2 * MAXIMO_PECES),
    velocidad: 0.3 + 0.7 * vida,
    turbidez: suciedad * (1 - 0.3 * aire),
    burbujas: aire,
    calidez: limitar((temperatura - 10) / 25, 0, 1),
    luz: 1 - 0.65 * suciedad,
  };
}

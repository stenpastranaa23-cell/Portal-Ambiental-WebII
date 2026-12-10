// Como se ve el video de cada franja segun lo que marcan los controles.
// (Sin nada del navegador, para poder probarlo con node --test.)
//
// Cada funcion devuelve una "escena":
//   vars:      filtros del video (brillo, saturacion, contraste, sepia, tono, desenfoque) y el velo
//              de color encima (velo = opacidad, veloColor = color);
//   variante:  video alterno si existe (public/video/lab/{area}-{variante}.mp4); null = el base;
//   velocidad: velocidad del video (1 = normal);
//   efectos:   particulas dibujadas encima, de 0 a 1 (burbujas, sedimento, lluvia, destellos, luciernagas).
// fondo.js aplica la escena poco a poco, asi el paisaje cambia suave.

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

export function mezclarColor(a, b, t) {
  const canal = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const k = limitar(t, 0, 1);
  return `#${[0, 1, 2]
    .map((i) => Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * k).toString(16).padStart(2, '0'))
    .join('')}`;
}

function filtros({ brillo = 1, saturacion = 1, contraste = 1, sepia = 0, tono = 0, desenfoque = 0, velo = 0, veloColor = '#5c5530' }) {
  return {
    brillo: +brillo.toFixed(3),
    saturacion: +saturacion.toFixed(3),
    contraste: +contraste.toFixed(3),
    sepia: +limitar(sepia, 0, 1).toFixed(3),
    tono: `${tono.toFixed(1)}deg`,
    desenfoque: `${limitar(desenfoque, 0, 6).toFixed(2)}px`,
    velo: +limitar(velo, 0, 1).toFixed(3),
    veloColor,
  };
}

// Agua: con carga organica el rio se enturbia (cafe con frio, verde con calor) y casi no se ven
// los peces; con menos oxigeno todo va mas lento; con aireacion suben burbujas.
// `p` viene de parametrosEscena() en modelos.js.
export function escenaAgua(p, estado) {
  const t = limitar(p.turbidez, 0, 1);
  return {
    vars: filtros({
      brillo: 1.05 - t * 0.35 - (1 - p.luz) * 0.25,
      saturacion: 1.1 - t * 0.55,
      contraste: 1 - t * 0.2,
      sepia: t * 0.45,
      tono: -t * 40,
      desenfoque: t * 2.5,
      velo: t * 0.65,
      veloColor: mezclarColor('#7a6a3a', '#4d6a2a', p.calidez),
    }),
    variante: estado === 'optimo' ? null : estado,
    velocidad: 0.45 + 0.55 * limitar(p.velocidad, 0, 1),
    efectos: { burbujas: limitar(p.burbujas, 0, 1), sedimento: t },
  };
}

// Energia: mas capacidad, mas luz y color en el paisaje; la eolica gira mas rapido.
export function escenaEnergia(fuente, valor) {
  const p = limitar(valor / 100, 0, 1);
  return {
    vars: filtros({
      brillo: 0.72 + 0.42 * p,
      saturacion: 0.7 + 0.55 * p,
      contraste: 0.95 + 0.1 * p,
      velo: (1 - p) * 0.4,
      veloColor: '#1c2b3a',
    }),
    variante: fuente === 'solar' ? null : fuente,
    velocidad: fuente === 'eolica' ? 0.5 + 0.9 * p : 1,
    efectos: { destellos: p },
  };
}

// Suelos: mas lluvia, mas gotas y cielo mas oscuro; mas escorrentia, paisaje mas cafe y lavado.
export function escenaSuelos(cobertura, lluvia, balance) {
  const l = limitar(lluvia / 100, 0, 1);
  const e = lluvia > 0 ? limitar(balance.escurre / lluvia, 0, 1) : 0;
  return {
    vars: filtros({
      brillo: 1 - l * 0.32,
      saturacion: 1.05 - e * 0.5 - l * 0.1,
      contraste: 1 + l * 0.05,
      sepia: e * 0.5,
      velo: e * 0.5,
      veloColor: '#6b4a26',
    }),
    variante: cobertura === 'bosque' ? null : cobertura,
    velocidad: 1,
    efectos: { lluvia: l },
  };
}

// SIG: cada capa encendida oscurece un poco el paisaje para que las capas se lean encima.
export function escenaSig(capasEncendidas) {
  const n = Math.max(0, capasEncendidas);
  return {
    vars: filtros({ brillo: 1 - n * 0.07, saturacion: 1 - n * 0.08 }),
    variante: null,
    velocidad: 1,
    efectos: {},
  };
}

// Biodiversidad: un rio sano es verde, luminoso y con vida (luciernagas);
// uno contaminado se ve gris, apagado y con neblina. `puntaje` de 1 a 10, o null sin marcar.
export function escenaBiodiversidad(puntaje) {
  const h = puntaje === null || puntaje === undefined ? 0.6 : limitar(puntaje / 10, 0, 1);
  return {
    vars: filtros({
      brillo: 0.68 + 0.42 * h,
      saturacion: 0.45 + 0.75 * h,
      sepia: (1 - h) * 0.35,
      desenfoque: (1 - h) * 1.5,
      velo: (1 - h) * 0.5,
      veloColor: '#3b3a1e',
    }),
    variante: h < 0.4 ? 'contaminada' : null,
    velocidad: 0.7 + 0.3 * h,
    efectos: { luciernagas: h },
  };
}

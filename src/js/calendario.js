// Calendario ambiental (pagina-06-blog.html): muestra el mes actual con las fechas ambientales
// marcadas y, a la derecha, que se celebra el dia elegido y por que. Se arma con la fecha del
// dispositivo, asi que cambia solo de mes y de ano (2027, 2028...). Datos: src/data/fechas-ambientales.js
import { fechasAmbientales } from '../data/fechas-ambientales.js';
import { diasEntre, fechasDelDia, fechasDelMes, proximaFecha, semanasDelMes, soloFecha } from './calendario-logica.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const ETIQUETA = { honduras: 'Honduras', mundial: 'Mundial' };

const mismoDia = (a, b) => a && b && soloFecha(a).getTime() === soloFecha(b).getTime();
const fechaLarga = (dia) => `${DIAS[dia.getDay()]} ${dia.getDate()} de ${MESES[dia.getMonth()]} de ${dia.getFullYear()}`;
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

export function iniciarCalendario() {
  const raiz = document.querySelector('.calendario');
  if (!raiz) return;
  const cuerpo = raiz.querySelector('.calendario__tabla tbody');
  const nombreMes = raiz.querySelector('.calendario__nombre-mes');
  const detalle = raiz.querySelector('.calendario__detalle');

  let hoy = soloFecha(new Date());
  let elegido = hoy;
  let vista = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

  function pintarMes() {
    const ano = vista.getFullYear();
    const mes = vista.getMonth();
    nombreMes.textContent = `${mayuscula(MESES[mes])} ${ano}`;
    const marcadas = fechasDelMes(fechasAmbientales, ano, mes);
    cuerpo.replaceChildren(...semanasDelMes(ano, mes).map((semana) => {
      const fila = crear('tr');
      for (const numero of semana) {
        const celda = crear('td');
        if (numero) {
          const dia = new Date(ano, mes, numero);
          const fechas = marcadas.get(numero) ?? [];
          const boton = crear('button', 'calendario__dia', String(numero));
          boton.type = 'button';
          boton.dataset.dia = numero;
          boton.classList.toggle('calendario__dia--hoy', mismoDia(dia, hoy));
          if (fechas.length) {
            boton.classList.add(`calendario__dia--${fechas.some((fecha) => fecha.tipo === 'honduras') ? 'honduras' : 'mundial'}`);
          }
          boton.setAttribute('aria-pressed', String(mismoDia(dia, elegido)));
          boton.setAttribute('aria-label', `${numero} de ${MESES[mes]}${fechas.length ? `: ${fechas.map((fecha) => fecha.nombre).join(', ')}` : ''}`);
          celda.append(boton);
        }
        fila.append(celda);
      }
      return fila;
    }));
  }

  function pintarDetalle() {
    const fechas = fechasDelDia(fechasAmbientales, elegido);
    const contenido = [
      crear('p', 'calendario__cuando', mismoDia(elegido, hoy) ? 'Hoy' : mayuscula(DIAS[elegido.getDay()])),
      crear('h3', 'calendario__fecha', mayuscula(fechaLarga(elegido))),
    ];
    if (fechas.length) {
      for (const fecha of fechas) {
        const tarjeta = crear('article', 'efemeride');
        tarjeta.append(
          crear('span', `efemeride__tipo efemeride__tipo--${fecha.tipo}`, ETIQUETA[fecha.tipo]),
          crear('h4', 'efemeride__nombre', fecha.nombre),
          crear('p', 'efemeride__porque', fecha.porque),
        );
        contenido.push(tarjeta);
      }
    } else {
      contenido.push(crear('p', 'calendario__vacio', 'Este día no hay una fecha ambiental.'));
      const proxima = proximaFecha(fechasAmbientales, elegido);
      if (proxima) {
        const faltan = diasEntre(elegido, proxima.cuando);
        const ir = crear('button', 'calendario__proxima');
        ir.type = 'button';
        ir.append(
          crear('span', 'calendario__proxima-etiqueta', `La próxima, ${faltan === 1 ? 'mañana' : `en ${faltan} días`}`),
          crear('span', 'calendario__proxima-nombre', `${proxima.cuando.getDate()} de ${MESES[proxima.cuando.getMonth()]} · ${proxima.fecha.nombre}`),
        );
        ir.addEventListener('click', () => elegir(proxima.cuando));
        contenido.push(ir);
      }
    }
    detalle.replaceChildren(...contenido);
  }

  function elegir(dia) {
    elegido = soloFecha(dia);
    vista = new Date(elegido.getFullYear(), elegido.getMonth(), 1);
    pintarMes();
    pintarDetalle();
  }

  cuerpo.addEventListener('click', (evento) => {
    const boton = evento.target.closest('.calendario__dia');
    if (boton) elegir(new Date(vista.getFullYear(), vista.getMonth(), Number(boton.dataset.dia)));
  });
  raiz.querySelectorAll('[data-mover]').forEach((boton) => boton.addEventListener('click', () => {
    vista = new Date(vista.getFullYear(), vista.getMonth() + Number(boton.dataset.mover), 1);
    pintarMes();
  }));
  raiz.querySelector('.calendario__volver').addEventListener('click', () => elegir(hoy));

  // Si la pagina queda abierta de un dia para otro, al volver a ella se actualiza el "hoy".
  document.addEventListener('visibilitychange', () => {
    const ahora = soloFecha(new Date());
    if (document.hidden || mismoDia(ahora, hoy)) return;
    const seguiaEnHoy = mismoDia(elegido, hoy);
    hoy = ahora;
    if (seguiaEnHoy) elegir(hoy);
    else pintarMes();
  });

  elegir(hoy);
}

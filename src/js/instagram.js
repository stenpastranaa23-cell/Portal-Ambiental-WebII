// Seccion "Mantente al dia": muestra las ultimas publicaciones de Instagram, la mas reciente destacada.
// Los datos los genera scripts/generar-instagram.js en public/data/instagram.json.

import { ordenarPublicaciones } from './instagram-logica.js';

const TIEMPO_LIMITE_CARGA = 8000;
const formatoFecha = new Intl.DateTimeFormat('es-HN', { day: 'numeric', month: 'long', year: 'numeric' });

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function crearTarjeta(publicacion, destacada) {
  const tarjeta = crear('a', destacada ? 'publicacion publicacion--destacada' : 'publicacion');
  tarjeta.href = publicacion.enlace;
  tarjeta.target = '_blank';
  tarjeta.rel = 'noopener noreferrer';

  const figura = crear('span', 'publicacion__imagen');
  const imagen = crear('img');
  imagen.src = `${import.meta.env.BASE_URL}${publicacion.imagen}`;
  imagen.alt = publicacion.texto ? `Publicación de Instagram: ${publicacion.texto}` : 'Publicación de Instagram';
  imagen.loading = destacada ? 'eager' : 'lazy';
  // Si una imagen falla, la tarjeta sigue con su texto y su enlace.
  imagen.addEventListener('error', () => figura.classList.add('publicacion__imagen--sin-imagen'), { once: true });
  figura.append(imagen);
  if (publicacion.tipo === 'video') figura.append(crear('span', 'publicacion__video', '▶ Video'));

  const cuerpo = crear('span', 'publicacion__cuerpo');
  if (destacada) cuerpo.append(crear('span', 'publicacion__etiqueta', 'Más reciente'));
  const fecha = crear('time', 'publicacion__fecha', formatoFecha.format(new Date(publicacion.fecha)));
  fecha.dateTime = publicacion.fecha;
  cuerpo.append(fecha);
  if (publicacion.texto) cuerpo.append(crear('span', 'publicacion__texto', publicacion.texto));
  cuerpo.append(crear('span', 'publicacion__ir', 'Ver en Instagram ↗'));

  tarjeta.append(figura, cuerpo);
  return tarjeta;
}

function mostrarSoloPerfil(contenedor, enlacePerfil) {
  const aviso = crear('a', 'publicacion publicacion--perfil');
  aviso.href = enlacePerfil;
  aviso.target = '_blank';
  aviso.rel = 'noopener noreferrer';
  aviso.append(
    crear('span', 'publicacion__etiqueta', '@ambientalunicah'),
    crear('span', 'publicacion__texto', 'Giras, eventos y vida en la carrera: síguenos para verlo primero.'),
    crear('span', 'publicacion__ir', 'Abrir Instagram ↗')
  );
  contenedor.replaceChildren(aviso);
}

// Una sola descarga para toda la pagina: la usan esta seccion y la portada del laboratorio.
let carga;
export function cargarPublicaciones() {
  carga ??= fetch(`${import.meta.env.BASE_URL}data/instagram.json`, {
    cache: 'no-cache',
    signal: AbortSignal.timeout(TIEMPO_LIMITE_CARGA),
  }).then(async (respuesta) => {
    if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
    return ordenarPublicaciones(await respuesta.json());
  });
  // Si falla, se olvida, para que el proximo intento vuelva a pedirlo.
  carga.catch(() => {
    carga = undefined;
  });
  return carga;
}

export async function iniciarInstagram() {
  const seccion = document.getElementById('mantente-al-dia');
  if (!seccion) return;
  const contenedor = document.getElementById('al-dia-publicaciones');

  try {
    const publicaciones = await cargarPublicaciones();

    if (publicaciones.length === 0) {
      mostrarSoloPerfil(contenedor, seccion.dataset.instagram);
      return;
    }

    const [masReciente, ...anteriores] = publicaciones;
    const fila = crear('div', 'al-dia__fila');
    fila.append(...anteriores.map((publicacion) => crearTarjeta(publicacion, false)));
    contenedor.replaceChildren(crearTarjeta(masReciente, true), fila);
  } catch (error) {
    console.error('No se pudieron cargar las publicaciones de Instagram:', error);
    mostrarSoloPerfil(contenedor, seccion.dataset.instagram);
  }
}

// Fondo de una franja del laboratorio: su video en bucle (como un GIF), un velo de color y un
// lienzo con particulas (burbujas, lluvia, destellos...). Los simuladores mandan una "escena"
// (ver escenas.js) y este modulo la aplica poco a poco.
//
// Videos en public/video/lab/: {area}.mp4 y {area}.jpg (portada). Si ademas existe
// {area}-{variante}.mp4 (por ejemplo agua-critico.mp4), se funde con el base cuando toca;
// si no existe, se usa el base con filtros. Sin video, queda el degradado de respaldo.
// Solo se reproduce mientras la franja se ve en pantalla.

const SUAVIDAD = 0.9; // que tan rapido llegan las particulas a lo pedido (mas alto = mas rapido)
const DURACION_FUNDIDO = 1600;
const EFECTOS = ['burbujas', 'sedimento', 'lluvia', 'destellos', 'luciernagas'];

const lerp = (a, b, t) => a + (b - a) * t;
const azar = (minimo, maximo) => minimo + Math.random() * (maximo - minimo);

export function crearFondo(banda, area) {
  const capa = banda.querySelector('.banda__fondo');
  const lienzo = banda.querySelector('.banda__efectos');
  const ctx = lienzo?.getContext('2d');
  const ruta = `${import.meta.env.BASE_URL}video/lab/`;
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  const videos = new Map(); // nombre del archivo (sin .mp4) -> <video>
  const faltan = new Set();
  let activo = null;
  let pedido = area;
  let velocidad = 1;
  let visible = false;
  let activa = false; // solo la estacion abierta reproduce su video; las angostas muestran su imagen
  let animando = false;
  let ultimoTiempo = 0;

  const objetivo = Object.fromEntries(EFECTOS.map((efecto) => [efecto, 0]));
  const actual = { ...objetivo };

  function crearVideo(nombre) {
    const video = document.createElement('video');
    video.className = 'banda__video';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    // El base no se descarga hasta que la franja se acerca (ver mas abajo): mientras, se ve su poster.
    // Asi los cinco videos no ocupan todas las conexiones al abrir la pagina.
    video.preload = nombre === area ? 'none' : 'metadata';
    if (nombre === area) video.poster = `${ruta}${area}.jpg`;
    video.src = `${ruta}${nombre}.mp4`;
    video.addEventListener('error', () => {
      faltan.add(nombre);
      video.remove();
      videos.delete(nombre);
      // Falta el base: queda el degradado de respaldo. Falta una variante: se sigue con el base.
      if (activo === nombre) activo = null;
    }, { once: true });
    capa.prepend(video);
    videos.set(nombre, video);
    return video;
  }

  const debeReproducir = () => activa && visible && !document.hidden && !sinMovimiento.matches;

  function reproducir() {
    const video = activo ? videos.get(activo) : null;
    if (!video) return;
    video.playbackRate = velocidad;
    if (debeReproducir()) video.play().catch(() => {}); // si el navegador lo bloquea, queda la portada
    else video.pause();
  }

  // Funde el video que se ve con el pedido. Un video nuevo solo entra cuando ya tiene imagen,
  // asi no parpadea mientras carga (ni si al final no existe).
  function mostrar(nombre) {
    if (faltan.has(nombre)) nombre = area;
    if (faltan.has(nombre) || nombre === activo) return;
    const siguiente = videos.get(nombre) ?? crearVideo(nombre);
    siguiente.preload = 'auto';
    if (siguiente.readyState >= 2) return cambiarA(nombre);
    siguiente.addEventListener('loadeddata', () => {
      if (pedido === nombre || (nombre === area && !activo)) cambiarA(nombre);
    }, { once: true });
  }

  function cambiarA(nombre) {
    // Ya es el que se ve (pasa con la estacion que abre de entrada: su video avisa dos veces que
    // cargo). Sin esto, "anterior" y "siguiente" serian el mismo video y se apagaria solo.
    if (nombre === activo) return reproducir();
    const anterior = activo ? videos.get(activo) : null;
    const siguiente = videos.get(nombre);
    if (!siguiente) return;
    activo = nombre;
    if (anterior?.duration) siguiente.currentTime = anterior.currentTime % (siguiente.duration || Infinity) || 0;
    siguiente.classList.add('banda__video--activo');
    if (anterior) {
      anterior.classList.remove('banda__video--activo');
      window.setTimeout(() => {
        if (videos.get(activo) !== anterior) anterior.pause();
      }, DURACION_FUNDIDO);
    }
    reproducir();
  }

  // ---------- particulas ----------
  let ancho = 0;
  let alto = 0;
  let tiempo = 0;
  let acumulado = 0;
  const burbujas = [];
  const gotas = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), largo: azar(10, 22), v: azar(0.9, 1.4) }));
  const motas = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: azar(0.6, 2.2), fase: azar(0, 100) }));

  function prepararTamano() {
    if (!lienzo) return;
    const caja = capa.getBoundingClientRect();
    // En celular, el lienzo de particulas a 1x: se ve igual y pesa mucho menos.
    const densidad = window.matchMedia('(max-width: 767px)').matches ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    ancho = Math.max(1, Math.round(caja.width));
    alto = Math.max(1, Math.round(caja.height));
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = Math.round(alto * densidad);
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
  }

  function avanzar(dt) {
    tiempo += dt;
    const paso = 1 - Math.exp(-dt * SUAVIDAD);
    for (const efecto of EFECTOS) actual[efecto] = lerp(actual[efecto], objetivo[efecto], paso);

    acumulado += actual.burbujas ** 2 * 22 * dt;
    while (acumulado >= 1 && burbujas.length < 90) {
      acumulado -= 1;
      const salida = [0.55, 0.72, 0.9][Math.floor(Math.random() * 3)];
      burbujas.push({ x: ancho * salida + azar(-60, 60), y: alto + azar(0, 30), r: azar(1.2, 5), v: azar(50, 110), fase: azar(0, 10) });
    }
    for (let i = burbujas.length - 1; i >= 0; i -= 1) {
      const b = burbujas[i];
      b.y -= b.v * dt;
      b.x += Math.sin(tiempo * 3 + b.fase) * 14 * dt;
      if (b.y < -10) burbujas.splice(i, 1);
    }
    for (const g of gotas) {
      g.y += g.v * dt * 1.6;
      g.x -= g.v * dt * 0.18;
      if (g.y > 1.05) {
        g.y = -0.05;
        g.x = Math.random() * 1.1;
      }
    }
    for (const m of motas) {
      m.y += Math.sin(tiempo * 0.3 + m.fase) * 0.004 * dt;
      m.x += (0.006 + Math.cos(tiempo * 0.2 + m.fase) * 0.004) * dt;
      if (m.x > 1) m.x = 0;
    }
  }

  function dibujar() {
    if (!ctx) return;
    ctx.clearRect(0, 0, ancho, alto);

    // Materia en suspension (agua turbia).
    const sedimento = Math.round(motas.length * Math.min(1, actual.sedimento * 1.4));
    for (let i = 0; i < sedimento; i += 1) {
      const m = motas[i];
      ctx.fillStyle = `rgba(190, 170, 110, ${0.15 + 0.35 * actual.sedimento})`;
      ctx.beginPath();
      ctx.arc(m.x * ancho, m.y * alto, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const b of burbujas) {
      ctx.strokeStyle = 'rgba(225, 248, 255, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lluvia inclinada.
    const lluvia = Math.round(gotas.length * actual.lluvia);
    if (lluvia > 0) {
      ctx.strokeStyle = `rgba(210, 228, 240, ${0.18 + 0.3 * actual.lluvia})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < lluvia; i += 1) {
        const g = gotas[i];
        const x = g.x * ancho;
        const y = g.y * alto;
        ctx.moveTo(x, y);
        ctx.lineTo(x - g.largo * 0.18, y + g.largo);
      }
      ctx.stroke();
    }

    // Destellos dorados (energia) y luciernagas verdes (biodiversidad): motas que laten.
    for (const [efecto, color] of [['destellos', '255, 214, 140'], ['luciernagas', '214, 255, 150']]) {
      const cantidad = Math.round(motas.length * 0.5 * actual[efecto]);
      for (let i = 0; i < cantidad; i += 1) {
        const m = motas[motas.length - 1 - i];
        const brillo = 0.25 + 0.75 * Math.abs(Math.sin(tiempo * 1.3 + m.fase));
        const radio = m.r * 2.2;
        const halo = ctx.createRadialGradient(m.x * ancho, m.y * alto, 0, m.x * ancho, m.y * alto, radio * 4);
        halo.addColorStop(0, `rgba(${color}, ${0.8 * brillo * actual[efecto]})`);
        halo.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = halo;
        ctx.fillRect(m.x * ancho - radio * 4, m.y * alto - radio * 4, radio * 8, radio * 8);
      }
    }
  }

  function cuadro(ahora) {
    if (!animando) return;
    const dt = Math.min(0.05, (ahora - ultimoTiempo) / 1000 || 0);
    ultimoTiempo = ahora;
    avanzar(dt);
    dibujar();
    requestAnimationFrame(cuadro);
  }

  function revisar() {
    reproducir();
    const hayEfectos = EFECTOS.some((efecto) => objetivo[efecto] > 0.01 || actual[efecto] > 0.01);
    if (debeReproducir() && hayEfectos && !animando) {
      animando = true;
      prepararTamano();
      ultimoTiempo = performance.now();
      requestAnimationFrame(cuadro);
    } else if (!debeReproducir() || !hayEfectos) {
      animando = false;
      if (!hayEfectos) ctx?.clearRect(0, 0, ancho, alto);
    }
  }

  // En celular caben varias franjas en la pantalla y reproducir todas a la vez traba los videos:
  // ahi solo corre la que cruza la franja central de la pantalla (las demas muestran su portada).
  const esCelular = window.matchMedia('(max-width: 767px)').matches;
  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    revisar();
  }, esCelular ? { rootMargin: '-38% 0px -38% 0px' } : {}).observe(banda);
  const cerca = new IntersectionObserver(([entrada]) => {
    if (!entrada.isIntersecting) return;
    cerca.disconnect();
    const base = videos.get(area);
    if (base) base.preload = 'auto';
  }, { rootMargin: '600px 0px' });
  cerca.observe(banda);
  new ResizeObserver(prepararTamano).observe(capa);
  document.addEventListener('visibilitychange', revisar);
  sinMovimiento.addEventListener('change', revisar);

  mostrar(area);

  return {
    activar(valor) {
      activa = valor;
      if (valor) {
        const base = videos.get(area);
        if (base) base.preload = 'auto';
      }
      revisar();
    },
    aplicar(escena) {
      for (const [clave, valor] of Object.entries(escena.vars ?? {})) {
        const nombre = clave === 'veloColor' ? '--velo-color' : `--${clave}`;
        banda.style.setProperty(nombre, String(valor));
      }
      velocidad = escena.velocidad ?? 1;
      for (const efecto of EFECTOS) objetivo[efecto] = escena.efectos?.[efecto] ?? 0;
      if (sinMovimiento.matches) Object.assign(actual, objetivo);
      pedido = escena.variante ? `${area}-${escena.variante}` : area;
      mostrar(pedido);
      revisar();
    },
  };
}

// Los simuladores avisan a su franja como debe verse el video (ver escenas.js).
export function enviarEscena(contenedor, escena) {
  contenedor.dispatchEvent(new CustomEvent('lab:escena', { bubbles: true, detail: escena }));
}

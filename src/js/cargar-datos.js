// Lee un JSON de public/data. Al abrir la pagina, los videos del laboratorio y las publicaciones de
// Instagram pueden ocupar las conexiones del navegador; si el primer intento se pasa de tiempo, se
// prueba una vez mas con mas margen antes de mostrar el aviso de error.

const ESPERAS = [8000, 20000];

export async function cargarDatos(archivo) {
  let ultimoError;
  for (const espera of ESPERAS) {
    try {
      const respuesta = await fetch(`${import.meta.env.BASE_URL}data/${archivo}`, {
        cache: 'no-cache',
        signal: AbortSignal.timeout(espera),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
      return await respuesta.json();
    } catch (error) {
      ultimoError = error;
    }
  }
  throw ultimoError;
}

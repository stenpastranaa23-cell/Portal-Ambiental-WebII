// Mapa "Donde hemos estado" (Leaflet). Los datos vienen de src/data/inicio.js
// a traves del atributo data-mapa del contenedor. Sale sin hacer nada si no hay mapa.

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function iniciarMapa() {
  const contenedor = document.getElementById('mapa');
  if (!contenedor) return;

  const { centro, zoom, sitios, tipos } = JSON.parse(contenedor.dataset.mapa);
  const mapa = L.map(contenedor, { center: centro, zoom, scrollWheelZoom: false });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; colaboradores de OpenStreetMap',
  }).addTo(mapa);

  const marcadores = [];
  sitios.forEach((sitio) => {
    const tipo = tipos[sitio.tipo];
    const icono = L.divIcon({
      className: 'hm-marcador',
      html: `<span class="hm-marcador__punto" style="background:${tipo.color}">${tipo.simbolo}</span><span class="hm-marcador__anillo" style="background:${tipo.color}"></span>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });

    const popup = `
      <div class="hm-popup">
        <img src="${escapar(sitio.foto)}" alt="${escapar(sitio.lugar)}" class="hm-popup__foto">
        <div class="hm-popup__degradado-arriba"></div>
        <div class="hm-popup__degradado-abajo"></div>
        <div class="hm-popup__encabezado">
          <h3 class="hm-popup__nombre">${escapar(sitio.lugar)}</h3>
          <span class="hm-popup__departamento">${escapar(tipo.etiqueta)} · ${escapar(sitio.departamento)}</span>
        </div>
        <div class="hm-popup__info"><p class="hm-popup__descripcion">${escapar(sitio.proyecto)}</p></div>
      </div>`;

    marcadores.push({ tipo: sitio.tipo, marcador: L.marker([sitio.lat, sitio.lng], { icon: icono }).addTo(mapa).bindPopup(popup, { className: 'hm-popup-wrapper' }) });
  });

  // Leyenda: muestra solo los tipos que ya tienen visitas.
  const leyenda = document.getElementById('mapa-leyenda');
  [...new Set(sitios.map((sitio) => sitio.tipo))].forEach((clave) => {
    const tipo = tipos[clave];
    const item = document.createElement('span');
    item.className = 'mapa__leyenda-item';
    item.innerHTML = `<span class="mapa__leyenda-icono" style="background:${tipo.color}">${tipo.simbolo}</span>${escapar(tipo.etiqueta)}`;
    leyenda.appendChild(item);
  });
}

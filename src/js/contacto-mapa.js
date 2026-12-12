export async function iniciarMapaContacto() {
    const contenedor = document.getElementById('contactoMapa');
    if (!contenedor) return;

    const { default: L } = await import('leaflet');
    await import('leaflet/dist/leaflet.css');

    const campus = [14.054121, -87.249344];
    const mapa = L.map(contenedor, { scrollWheelZoom: false }).setView(campus, 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapa);

    L.circleMarker(campus, { radius: 8, color: '#fff', fillColor: '#c98a4b', fillOpacity: 1 })
        .addTo(mapa)
        .bindPopup('<strong>Campus Sagrado Corazón de Jesús</strong><br>Cl. Los Alcaldes, Comayagüela')
        .openPopup();
}
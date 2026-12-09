import { sitio } from './site.js';

const whatsapp = (mensaje) => `${sitio.whatsapp}?text=${encodeURIComponent(mensaje)}`;

export const apoyos = [
  {
    titulo: 'Becas',
    texto: 'Conoce las becas que abren el camino a un futuro profesional ambiental.',
    href: sitio.becas,
    imagen: 'img/Inicio/IMGHero2.jpg',
    alt: 'Estudiante de Ingeniería Ambiental sonriendo con sus libros en el campus',
  },
  {
    titulo: 'Equipo de laboratorio',
    texto: 'Equipa las manos que analizan el agua, el suelo y el aire.',
    href: whatsapp('Hola, quiero apoyar con equipo de laboratorio'),
    imagen: 'img/vida-estudiantil/formacion-academica.jpg',
    alt: 'Estudiantes analizando muestras de rocas, suelo y agua en una exhibición académica',
  },
  {
    titulo: 'Alianzas de investigación',
    texto: 'Une a tu institución con proyectos que cambian comunidades.',
    href: whatsapp('Hola, quiero hacer una alianza de investigación'),
    imagen: 'img/vida-estudiantil/formacion-equipo.jpg',
    alt: 'Grupo de estudiantes y docentes en una gira de campo institucional',
  },
];

export const acciones = [
  {
    titulo: 'Investiga con nosotros',
    texto: 'Propón un proyecto de investigación o extensión junto a la Facultad.',
    boton: 'Proponer un proyecto',
    href: whatsapp('Hola, quiero proponer un proyecto'),
  },
  {
    titulo: 'Visitas de colegios',
    texto: 'Coordina una visita para que tus estudiantes conozcan la carrera.',
    boton: 'Coordinar una visita',
    href: whatsapp('Hola, queremos coordinar una visita de colegio'),
  },
  {
    titulo: 'Dona equipo',
    texto: 'Un sensor u otro equipo ayuda a medir y cuidar nuestra casa común.',
    boton: 'Quiero donar',
    href: whatsapp('Hola, quiero donar equipo'),
  },
  {
    titulo: 'Estudiantes en práctica',
    texto: 'Solicita estudiantes para que realicen prácticas en tu organización.',
    boton: 'Solicitar estudiantes',
    href: whatsapp('Hola, quiero solicitar estudiantes en práctica'),
  },
];
// Datos de Vida Estudiantil, en el orden en que se muestran (Vida Académica primero).
// Los textos que faltaban vienen del Proyecto 1 (Portales Web 1).

export const vidaEstudiantil = {
  // Foto de la portada: grupo de estudiantes en una gira de campo (formacion-equipo.jpg).
  portada: {
    imagen: 'img/vida-estudiantil/formacion-equipo.jpg',
    alt: 'Grupo de estudiantes de Ingeniería Ambiental en una gira de campo, con una montaña verde de fondo',
    ancho: 1200,
    alto: 700,
    titulo: 'Vida Estudiantil',
    texto: 'De la teoría a la práctica.',
  },
  tarjetas: [
    {
      titulo: 'Vida Académica',
      texto: 'De la teoría a la práctica. El conocimiento se comparte con toda la comunidad universitaria.',
      imagen: 'img/vida-estudiantil/formacion-academica.jpg',
      alt: 'Estudiantes en una feria académica con muestras de rocas y minerales',
    },
    {
      titulo: 'Giras y prácticas de campo',
      texto:
        'Complementan lo aprendido en el aula, con análisis crítico y debate: cuencas, aguas residuales, desechos sólidos, saneamiento y las demás áreas de la carrera.',
      // Paneles del acordeon. Textos cortos tomados de la pagina de Portales Web 1 (aporte del equipo).
      paneles: [
        {
          titulo: 'Tela',
          texto: 'La costa atlántica como aula abierta: playa, manglar y el ecosistema costero visto en el sitio.',
          src: 'img/vida-estudiantil/gira-tela.jpg',
          alt: 'Estudiantes de Ingeniería Ambiental durante una gira de campo en Tela',
        },
        {
          titulo: 'Ríos y agua',
          texto: 'Salidas a fuentes de agua para entender cómo se comporta el recurso en el terreno real.',
          src: 'img/vida-estudiantil/gira-hidrogeologia.jpg',
          alt: 'Estudiantes de Ingeniería Ambiental en una gira de campo junto a una fuente de agua',
        },
        {
          titulo: 'Fauna',
          texto: 'Observación de animales en su hábitat, como parte de la formación de la carrera.',
          src: 'img/vida-estudiantil/gira-zoologia.jpg',
          alt: 'Estudiantes observando fauna en su hábitat durante una práctica de campo',
        },
      ],
    },
    {
      titulo: 'Fraternidad',
      texto: 'Los momentos compartidos fuera del aula dejan las amistades que duran toda la carrera.',
      imagen: 'img/vida-estudiantil/formacion-amistad.jpg',
      alt: 'Tres estudiantes conversando y sonriendo durante una actividad al aire libre',
    },
    {
      titulo: 'Deportes',
      texto: 'Fútbol, voleibol, baloncesto y más: una forma de mantenerte activo y competir dentro del campus.',
      imagen: 'img/vida-estudiantil/formacion-deportes.jpg',
      alt: 'Equipo de fútbol sala de estudiantes de Ingeniería Ambiental celebrando un partido',
    },
  ],
};

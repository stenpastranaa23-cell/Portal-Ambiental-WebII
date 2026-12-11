// Datos de Vida Estudiantil, en el orden en que se muestran (Vida Académica primero).
// Lo que la Facultad no ha confirmado queda como [falta el dato].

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
      alt: 'Vida académica',
    },
    {
      titulo: 'Giras y prácticas de campo',
      texto:
        'Complementan lo aprendido en el aula, con análisis crítico y debate: cuencas, aguas residuales, desechos sólidos, saneamiento y las demás áreas de la carrera.',
      fotos: [
        { src: 'img/vida-estudiantil/gira-hidrogeologia.jpg', alt: 'Gira de hidrogeología' },
        { src: 'img/vida-estudiantil/gira-tela.jpg', alt: 'Gira en Tela' },
        { src: 'img/vida-estudiantil/gira-zoologia.jpg', alt: 'Gira de zoología' },
      ],
    },
    {
      titulo: 'Fraternidad',
      texto: '[falta el dato]',
      pendiente: true,
      imagen: 'img/vida-estudiantil/formacion-amistad.jpg',
      alt: 'Fraternidad entre estudiantes',
    },
    {
      titulo: 'Deportes',
      texto: '[falta el dato]',
      pendiente: true,
      imagen: 'img/vida-estudiantil/formacion-deportes.jpg',
      alt: 'Deportes',
    },
  ],
};

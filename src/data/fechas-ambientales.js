// Fechas ambientales que se celebran en Honduras: las propias del pais y las mundiales.
// Cada una se repite cada ano, asi que el calendario se arma solo para el ano que toque (2027...).
//   dia + mes: fecha fija (mes de 1 a 12).
//   regla: fecha que cambia de dia cada ano, p. ej. { mes: 3, diaSemana: 6, numero: -1 } es
//          "el ultimo sabado de marzo" (diaSemana: 0 domingo ... 6 sabado; numero: 1, 2... o -1 = ultimo).
//   tipo: 'honduras' (propia del pais) o 'mundial' (de la ONU u otro organismo, tambien se celebra aqui).
// Para agregar una, basta sumarla aqui con su "porque" en una o dos oraciones.

export const fechasAmbientales = [
  {
    dia: 26, mes: 1, tipo: 'mundial',
    nombre: 'Día Mundial de la Educación Ambiental',
    porque: 'Recuerda que cuidar el ambiente empieza por entenderlo: aprender cómo funcionan los ecosistemas es el primer paso para protegerlos.',
  },
  {
    dia: 2, mes: 2, tipo: 'mundial',
    nombre: 'Día Mundial de los Humedales',
    porque: 'Conmemora la Convención de Ramsar (1971). Los humedales filtran el agua y frenan inundaciones; en Honduras hay sitios Ramsar como el Golfo de Fonseca.',
  },
  {
    dia: 3, mes: 3, tipo: 'mundial',
    nombre: 'Día Mundial de la Vida Silvestre',
    porque: 'Fecha en que se firmó la convención CITES (1973), que regula el comercio de especies amenazadas de fauna y flora.',
  },
  {
    dia: 14, mes: 3, tipo: 'mundial',
    nombre: 'Día Internacional de Acción por los Ríos',
    porque: 'Llama a defender los ríos de la contaminación y de las obras que cortan su cauce, porque de ellos depende el agua de comunidades enteras.',
  },
  {
    dia: 18, mes: 3, tipo: 'mundial',
    nombre: 'Día Mundial del Reciclaje',
    porque: 'Recuerda que los residuos son un recurso: reciclar ahorra materia prima, energía y espacio en los rellenos sanitarios.',
  },
  {
    dia: 21, mes: 3, tipo: 'mundial',
    nombre: 'Día Internacional de los Bosques',
    porque: 'La ONU lo creó para valorar los bosques, que guardan agua, suelo y biodiversidad. Honduras es un país de vocación forestal.',
  },
  {
    dia: 22, mes: 3, tipo: 'mundial',
    nombre: 'Día Mundial del Agua',
    porque: 'La ONU lo celebra desde 1993 para recordar que el agua limpia es un derecho y que hay que cuidar las fuentes y cuencas que la producen.',
  },
  {
    dia: 23, mes: 3, tipo: 'mundial',
    nombre: 'Día Meteorológico Mundial',
    porque: 'Recuerda la creación de la Organización Meteorológica Mundial (1950). Medir el clima ayuda a prevenir desastres y a entender el cambio climático.',
  },
  {
    regla: { mes: 3, diaSemana: 6, numero: -1 }, tipo: 'mundial',
    nombre: 'La Hora del Planeta',
    porque: 'El último sábado de marzo se apagan las luces por una hora en todo el mundo como gesto contra el cambio climático.',
  },
  {
    dia: 22, mes: 4, tipo: 'mundial',
    nombre: 'Día Internacional de la Madre Tierra',
    porque: 'Nació en 1970 como el Día de la Tierra y hoy es de la ONU: invita a vivir en equilibrio con la naturaleza de la que dependemos.',
  },
  {
    regla: { mes: 5, diaSemana: 6, numero: 2 }, tipo: 'mundial',
    nombre: 'Día Mundial de las Aves Migratorias',
    porque: 'Se celebra el segundo sábado de mayo y de octubre, cuando las aves migran. Honduras es paso de muchas especies entre Norte y Sudamérica.',
  },
  {
    dia: 20, mes: 5, tipo: 'mundial',
    nombre: 'Día Mundial de las Abejas',
    porque: 'Las abejas polinizan buena parte de los cultivos que comemos; su disminución pone en riesgo la producción de alimentos.',
  },
  {
    dia: 22, mes: 5, tipo: 'mundial',
    nombre: 'Día Internacional de la Diversidad Biológica',
    porque: 'Recuerda el Convenio sobre la Diversidad Biológica (1992). La variedad de especies y ecosistemas es lo que mantiene la vida en equilibrio.',
  },
  {
    dia: 30, mes: 5, tipo: 'honduras',
    nombre: 'Día del Árbol en Honduras',
    porque: 'Fecha cívica hondureña que honra al pino, árbol nacional, y promueve la reforestación. Coincide con el Día del Profesional Forestal.',
  },
  {
    dia: 5, mes: 6, tipo: 'mundial',
    nombre: 'Día Mundial del Medio Ambiente',
    porque: 'La ONU lo estableció en 1972, en la primera conferencia mundial sobre el ambiente. Es el día ambiental más celebrado del mundo.',
  },
  {
    dia: 8, mes: 6, tipo: 'mundial',
    nombre: 'Día Mundial de los Océanos',
    porque: 'Los océanos producen buena parte del oxígeno y regulan el clima. Honduras tiene costa en el Caribe y en el Pacífico.',
  },
  {
    dia: 17, mes: 6, tipo: 'mundial',
    nombre: 'Día de Lucha contra la Desertificación y la Sequía',
    porque: 'Alerta sobre la pérdida de suelos fértiles. En Honduras el Corredor Seco sufre sequías cada vez más largas.',
  },
  {
    dia: 28, mes: 6, tipo: 'honduras',
    nombre: 'Aniversario de la guara roja y el venado cola blanca',
    porque: 'El 28 de junio de 1993 Honduras declaró a la guara roja ave nacional y al venado cola blanca mamífero nacional, para promover su conservación.',
  },
  {
    dia: 3, mes: 7, tipo: 'mundial',
    nombre: 'Día Internacional Libre de Bolsas de Plástico',
    porque: 'Una bolsa se usa minutos y tarda siglos en degradarse; muchas terminan en ríos y mares.',
  },
  {
    dia: 26, mes: 7, tipo: 'mundial',
    nombre: 'Día Internacional de Conservación del Ecosistema de Manglar',
    porque: 'Los manglares protegen la costa y son criadero de peces. En Honduras destacan los del Golfo de Fonseca.',
  },
  {
    dia: 28, mes: 7, tipo: 'mundial',
    nombre: 'Día Mundial de la Conservación de la Naturaleza',
    porque: 'Recuerda que los recursos naturales son finitos y que conservarlos es la base de un desarrollo que dure.',
  },
  {
    dia: 16, mes: 9, tipo: 'mundial',
    nombre: 'Día Internacional de la Preservación de la Capa de Ozono',
    porque: 'Conmemora el Protocolo de Montreal (1987), el acuerdo ambiental que logró frenar el daño a la capa de ozono.',
  },
  {
    dia: 22, mes: 9, tipo: 'mundial',
    nombre: 'Día Mundial sin Automóvil',
    porque: 'Invita a caminar, ir en bici o en transporte público para reducir la contaminación del aire y el ruido en las ciudades.',
  },
  {
    dia: 29, mes: 9, tipo: 'mundial',
    nombre: 'Día Internacional contra la Pérdida y el Desperdicio de Alimentos',
    porque: 'Cerca de un tercio de los alimentos se pierde o desperdicia, con toda el agua, suelo y energía que costó producirlos.',
  },
  {
    regla: { mes: 10, diaSemana: 6, numero: 1 }, tipo: 'mundial',
    nombre: 'Día Interamericano del Agua',
    porque: 'Se celebra el primer sábado de octubre en América para promover el cuidado y el acceso al agua en la región.',
  },
  {
    dia: 4, mes: 10, tipo: 'mundial',
    nombre: 'Día Mundial de los Animales',
    porque: 'Coincide con el día de San Francisco de Asís y promueve el bienestar y la protección de los animales.',
  },
  {
    regla: { mes: 10, diaSemana: 6, numero: 2 }, tipo: 'mundial',
    nombre: 'Día Mundial de las Aves Migratorias',
    porque: 'Su segunda fecha del año: el segundo sábado de octubre, cuando las aves vuelven al sur y muchas pasan por Honduras.',
  },
  {
    dia: 13, mes: 10, tipo: 'mundial',
    nombre: 'Día Internacional para la Reducción del Riesgo de Desastres',
    porque: 'Promueve prevenir antes que lamentar. Honduras, golpeada por huracanes como Mitch, Eta e Iota, sabe lo que cuesta no estar preparados.',
  },
  {
    dia: 24, mes: 10, tipo: 'mundial',
    nombre: 'Día Internacional contra el Cambio Climático',
    porque: 'Honduras está entre los países más afectados por eventos climáticos extremos: este día llama a reducir emisiones y adaptarse.',
  },
  {
    dia: 19, mes: 11, tipo: 'mundial',
    nombre: 'Día Mundial del Saneamiento',
    porque: 'Millones de personas no tienen un baño seguro. Tratar las aguas residuales protege la salud y los ríos.',
  },
  {
    dia: 5, mes: 12, tipo: 'mundial',
    nombre: 'Día Mundial del Suelo',
    porque: 'El suelo tarda siglos en formarse y se pierde en pocos años con la erosión: de él sale casi todo lo que comemos.',
  },
  {
    dia: 11, mes: 12, tipo: 'mundial',
    nombre: 'Día Internacional de las Montañas',
    porque: 'Las montañas son "torres de agua": en ellas nacen los ríos. En Honduras, sus bosques nublados abastecen a ciudades enteras.',
  },
];

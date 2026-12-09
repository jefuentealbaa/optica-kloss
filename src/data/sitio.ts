// Datos del negocio. Fuente: fichas de Google y descripciones entregadas por el cliente.
// Lo marcado como "por confirmar" debe validarse con Óptica Kloss antes de publicar.

const mapa = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// Horario semanal en hora de Chile. Índice 0 = domingo … 6 = sábado.
// Cada día es una lista de tramos [abre, cierra] (dos tramos = pausa de almuerzo); [] = cerrado.
// Fuente: fichas de Google de cada sucursal.
export type Tramo = readonly [string, string];
export type Horario = readonly (readonly Tramo[])[];

const semana = (lunesAViernes: readonly Tramo[], sabado: readonly Tramo[]): Horario => [
  [], // domingo
  lunesAViernes,
  lunesAViernes,
  lunesAViernes,
  lunesAViernes,
  lunesAViernes,
  sabado,
];

const NOMBRES_DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const CODIGO_DIA = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const horaCorta = (t: string) => t.replace(/^0/, '');
const tramosTexto = (tramos: readonly Tramo[]) =>
  tramos.length ? tramos.map(([a, c]) => `${horaCorta(a)} a ${horaCorta(c)}`).join(' y ') : 'Cerrado';

// Agrupa días seguidos con el mismo horario, de lunes a domingo: "Lunes a viernes", "Sábado", "Domingo"
export function horarioPorDias(h: Horario) {
  const orden = [1, 2, 3, 4, 5, 6, 0];
  const grupos: { desde: number; hasta: number; horas: string }[] = [];
  for (const d of orden) {
    const horas = tramosTexto(h[d]);
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.horas === horas) ultimo.hasta = d;
    else grupos.push({ desde: d, hasta: d, horas });
  }
  return grupos.map((g) => ({
    dias:
      g.desde === g.hasta
        ? NOMBRES_DIA[g.desde]
        : `${NOMBRES_DIA[g.desde]} a ${NOMBRES_DIA[g.hasta].toLowerCase()}`,
    horas: g.horas,
  }));
}

// Para los datos estructurados de Google (schema.org OpeningHoursSpecification)
export const horarioSchema = (h: Horario) =>
  h.flatMap((tramos, d) =>
    tramos.map(([abre, cierra]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${CODIGO_DIA[d]}`,
      opens: abre,
      closes: cierra,
    })),
  );

export const whatsapp = (numero: string, texto: string) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

export const sucursales = [
  {
    id: 'kloss',
    nombre: 'Óptica Kloss',
    corto: 'Kloss · Rengo',
    calle: 'Galería Catedral, Rengo 430, 2.º piso, local 41',
    comuna: 'Concepción',
    region: 'Biobío',
    cp: '4070131',
    telefono: '+56 9 4029 9575',
    tel: '+56940299575',
    wa: '56940299575', // por confirmar que sea WhatsApp
    horario: semana(
      [
        ['09:30', '14:00'],
        ['15:00', '18:30'],
      ],
      [['10:00', '13:30']],
    ),
    foto: '/img/letrero-kloss.webp',
    fotoAlt: 'Letrero naranja de Óptica Kloss en el segundo piso de la Galería Catedral',
    mapa: mapa('Ópticas Kloss, Galería Catedral, Rengo 430, Concepción'),
    nota: 'Dentro de la Galería Catedral, en el segundo piso: sube la escalera y sigue el letrero naranja.',
  },
  {
    id: 'internacional',
    nombre: 'Óptica Internacional',
    corto: 'Internacional · Barros Arana',
    calle: 'Galería Internacional, Barros Arana 565, local 53',
    comuna: 'Concepción',
    region: 'Biobío',
    cp: '4030000',
    telefono: '+56 9 8226 8709',
    tel: '+56982268709',
    wa: '56982268709', // por confirmar que sea WhatsApp
    horario: semana(
      [
        ['10:00', '14:00'],
        ['15:00', '19:00'],
      ],
      [['10:00', '14:00']],
    ),
    foto: '/img/vitrina-internacional.webp',
    fotoAlt: 'Vitrina de Óptica Internacional en la Galería Internacional',
    mapa: mapa('Óptica Internacional, Barros Arana 565, Concepción'),
    nota: 'Dentro de la Galería Internacional, con entrada por Barros Arana.',
  },
] as const;

export const principal = sucursales[0];

export const instagram = 'https://www.instagram.com/optica_kloss/';

export const mensajeExamen = 'Hola, quiero agendar un examen visual.';

export const cristales = [
  {
    id: 'monofocales',
    nombre: 'Monofocales',
    texto: 'Una sola graduación para ver nítido de lejos o de cerca. El cristal más común y el primero de casi todos.',
    img: '/img/productos/monofocales.webp',
  },
  {
    id: 'bifocales',
    nombre: 'Bifocales',
    texto: 'Dos zonas en el mismo cristal: lejos arriba y lectura en un segmento inferior visible.',
    img: '/img/productos/bifocales.webp',
  },
  {
    id: 'multifocales',
    nombre: 'Multifocales',
    texto: 'Lejos, intermedia y cerca sin línea visible. Pasas de la calle al celular sin cambiar de lentes.',
    img: '/img/productos/lentes-opticos.webp',
  },
  {
    id: 'fotocromaticos',
    nombre: 'Fotocromáticos',
    texto: 'Se oscurecen con la luz del sol y vuelven a ser claros bajo techo. Un solo par para todo el día.',
    img: '/img/productos/lentes-fotocromaticos.webp',
  },
  {
    id: 'polarizados',
    nombre: 'Polarizados',
    texto: 'Cortan el reflejo del asfalto mojado, el agua y los parabrisas. Ideales para manejar.',
    img: '/img/productos/lentes-polarizados.webp',
  },
] as const;

// Fichas del catálogo (vitrina, sin venta en línea). Textos generales: confirmar con
// Óptica Kloss marcas y modelos disponibles antes de publicar.
export const armazones = [
  {
    id: 'opticos',
    nombre: 'Lentes ópticos',
    img: '/img/productos/lentes-opticos.webp',
    resumen: 'Marcos para el día a día con cristales hechos a tu receta.',
    descripcion:
      'Eliges el marco en la sucursal y montamos los cristales según tu graduación en nuestro propio taller. Te ayudamos a encontrar la forma y la medida que mejor calzan con tu rostro.',
    detalles: [
      'Cristales monofocales, bifocales o multifocales',
      'Tratamientos antirreflejo y filtro de luz azul a pedido',
      'Listos en 1 día si el cristal está en stock',
      'Ajuste del calce incluido al retirar',
    ],
  },
  {
    id: 'sol',
    nombre: 'Gafas de sol',
    img: '/img/productos/gafas-de-sol.webp',
    resumen: 'Protección para el sol de todo el año, con o sin graduación.',
    descripcion:
      'Gafas de sol listas para usar o con tu graduación incorporada. Si manejas o pasas tiempo cerca del agua, te recomendamos cristales polarizados para cortar el reflejo.',
    detalles: [
      'Con o sin graduación',
      'Opción de cristales polarizados',
      'Protección contra rayos UV',
      'Distintas formas y colores en exhibición',
    ],
  },
  {
    id: 'infantiles',
    nombre: 'Lentes infantiles',
    img: '/img/productos/lentes-infantiles.webp',
    resumen: 'Marcos pensados para el uso diario de niñas y niños.',
    descripcion:
      'Marcos de tallas pequeñas y livianos, para que los lentes acompañen el colegio y el juego. Revisamos la medida y el calce para que queden firmes y cómodos.',
    detalles: [
      'Tallas pequeñas y livianas',
      'Colores para elegir con ellos',
      'Cristales a la receta del especialista',
      'Ajustes y revisiones en sucursal',
    ],
  },
  {
    id: 'marcos',
    nombre: 'Marcos',
    img: '/img/productos/marcos.webp',
    resumen: 'Cientos de marcos en exhibición para renovar tus lentes.',
    descripcion:
      'Si ya tienes tu receta o quieres cambiar solo el marco, tenemos cientos de modelos en los muros de la sucursal. Montamos tus cristales nuevos en el marco que elijas.',
    detalles: [
      'Acetato, metal y modelos al aire',
      'Formas clásicas y actuales',
      'Puedes traer tu propia receta',
      'Asesoría de medida en la sucursal',
    ],
  },
  {
    id: 'deportivas',
    nombre: 'Gafas deportivas',
    img: '/img/productos/gafas-deportivas.webp',
    resumen: 'Gafas envolventes para correr, pedalear o estar al aire libre.',
    descripcion:
      'Diseños envolventes que se mantienen en su lugar en movimiento y protegen del viento y el sol. Consulta por la opción con graduación.',
    detalles: [
      'Diseño envolvente y firme',
      'Protección contra rayos UV',
      'Consulta por opción con graduación',
      'Ajuste en sucursal',
    ],
  },
  {
    id: 'seguridad',
    nombre: 'Lentes de seguridad',
    img: '/img/productos/lentes-de-seguridad.webp',
    resumen: 'Protección ocular para el trabajo y el taller.',
    descripcion:
      'Lentes de protección para faenas, talleres y laboratorios. Consulta por modelos con tu graduación incorporada para no usar dos pares a la vez.',
    detalles: [
      'Protección lateral',
      'Consulta por modelos con graduación',
      'Para trabajo en taller, obra o laboratorio',
      'Te asesoramos según el uso',
    ],
  },
  {
    id: 'accesorios',
    nombre: 'Accesorios y limpieza',
    img: '/img/productos/accesorios.webp',
    resumen: 'Todo para cuidar tus lentes: estuches, paños y limpiadores.',
    descripcion:
      'Estuches, paños de microfibra, líquidos limpiadores y cordones para que tus lentes duren más y se mantengan limpios.',
    detalles: ['Estuches rígidos y blandos', 'Paños de microfibra', 'Líquido limpiador', 'Cordones y repuestos'],
  },
] as const;

const horarioRespuesta = sucursales
  .map((s) => `${s.nombre}: ${horarioPorDias(s.horario).map((g) => `${g.dias.toLowerCase()} ${g.horas.toLowerCase()}`).join('; ')}.`)
  .join(' ');

export const preguntas = [
  {
    q: '¿Qué horario tienen?',
    a: horarioRespuesta,
  },
  {
    q: '¿Cuánto demoran mis lentes?',
    a: 'Si el cristal está en stock, tus lentes quedan listos en 1 día: los cortamos y montamos en nuestro propio taller. Los cristales que se fabrican en laboratorio tienen su propio plazo y te lo confirmamos al encargarlos.',
  },
  {
    q: '¿Hacen examen visual?',
    a: 'Sí. Medimos tu graduación en la óptica para que salgas con una receta actualizada y el cristal correcto. Escríbenos por WhatsApp para coordinar el día.',
  },
  {
    q: '¿Puedo traer mi propia receta?',
    a: 'Claro. Preparamos tus lentes según la receta indicada por tu médico u optómetra. Tráela a cualquiera de las dos sucursales.',
  },
  {
    q: '¿Reparan y ajustan lentes que no compré con ustedes?',
    a: 'Sí. Trae tus lentes, los revisamos en el taller y te decimos si se pueden reparar. Los ajustes de calce también los hacemos en el momento.',
  },
  {
    q: '¿Con qué laboratorios trabajan?',
    a: 'Trabajamos con cristales de Rodenstock y Essilor, dos de los laboratorios ópticos más reconocidos del mundo.',
  },
  {
    q: '¿Tienen convenios?',
    a: 'Tenemos convenio con el Sindicato Santander. Pregunta en sucursal por las condiciones vigentes.',
  },
] as const;

// Reseñas reales de Google (ficha de Óptica Kloss), copiadas tal cual. No agregar reseñas inventadas.
export const resenas = [
  {
    nombre: 'Néstor V.',
    texto: 'Excelente atención. Los lentes me quedaron perfectos. Me solucionaron todas las dudas.',
  },
  {
    nombre: 'Club Ecuestre Pro Equitación',
    texto:
      'Excelente calidad y buenos precios! La atención es muy cordial y son rápidos. Llevo 5 años comprando mis lentes ópticos y solares. Me encanta!!',
  },
  {
    nombre: 'Igor',
    texto: 'Excelente la atención, atendido por su propio dueño y lo mejor los precios muy recomendable',
  },
  {
    nombre: 'Roxana J.',
    texto: 'Excelente atención, excelente los precios',
  },
] as const;

// Enlace a la ficha de Google. Si el cliente comparte el link directo a sus reseñas, reemplazarlo aquí.
export const enlaceResenas = sucursales[0].mapa;

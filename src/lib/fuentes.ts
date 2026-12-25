export type ImagenFuente = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const modelo = "HT100BFS";

/**
 * Las especificaciones completas de este modelo no viven aquí.
 *
 * Están en `src/lib/fichas.ts`, que es la transcripción de la ficha y la única
 * fuente de verdad de los datos técnicos. Duplicarlas en este archivo dejaba
 * dos copias que se podían separar sin que nada fallara: `verifica_fichas.py`
 * audita contra los PDF lo que hay en `fichas.ts`, y una copia aquí quedaría
 * fuera de esa comprobación. Cuando una página de esta línea necesite el
 * detalle, que lo pida con `fichaPorModelo(modelo)`.
 */

/** Los cuatro datos que resuelven la duda de «¿me alcanza?». */
export type DatoFuente = {
  valor: string;
  etiqueta: string;
  detalle: string;
};

export const datosFuente: DatoFuente[] = [
  {
    valor: "8 gal/h",
    etiqueta: "Capacidad de agua fría",
    detalle:
      "Ocho galones por hora de agua fría continua. Es lo que permite que nadie espere en la hora pico.",
  },
  {
    valor: "60",
    etiqueta: "Personas atendidas",
    detalle:
      "El público aproximado que puede beber de una sola fuente sin hacer fila.",
  },
  {
    valor: "1 año",
    etiqueta: "Garantía de fábrica",
    detalle: "Cubre el equipo durante el primer año.",
  },
  {
    valor: "6 meses",
    etiqueta: "Cambio de filtro",
    detalle:
      "Frecuencia recomendada. Puede variar según el consumo y la calidad del agua de cada zona.",
  },
];

/** Qué resuelve la fuente frente a cargar garrafones. */
export const ventajasFuente = [
  {
    titulo: "Agua fría sin interrupciones",
    detalle:
      "La fuente se conecta a la red y entrega agua fría todo el día. No hay garrafón que se acabe a media jornada ni que haya que ir a buscar.",
  },
  {
    titulo: "Llenador automático de botellas",
    detalle:
      "Además del bebedero, lleva un punto de llenado con sensor para botellas y termos. Cada persona llena la suya sin tocar nada.",
  },
  {
    titulo: "Sin cargar ni almacenar",
    detalle:
      "Se acaba el peso de los garrafones y el espacio que ocupan. El agua sale filtrada del equipo, no de un envase que hay que mover.",
  },
  {
    titulo: "Sensor sin contacto",
    detalle:
      "El llenador de botellas se activa por sensor, así que se usa sin apoyar las manos. Menos contacto, menos desgaste.",
  },
];

/** Qué hace falta antes de instalar. */
export const requisitosFuente = [
  {
    numero: "1",
    titulo: "Toma de agua",
    detalle: "Una conexión de agua en el punto donde se va a instalar la fuente.",
  },
  {
    numero: "2",
    titulo: "Desagüe",
    detalle:
      "No hace falta: la ficha del equipo declara que el desagüe no es requerido, y la bandeja lleva el suyo integrado.",
  },
  {
    numero: "3",
    titulo: "Enchufe eléctrico",
    detalle: "Un tomacorriente cerca del punto de instalación.",
  },
];

/** Los cuatro pasos del servicio, tal como el cliente los publica. */
export const servicioFuente = [
  {
    titulo: "Entrega a domicilio",
    detalle: "El equipo llega al punto acordado.",
  },
  {
    titulo: "Instalación",
    detalle:
      "La realiza el equipo técnico del cliente, con los materiales de conexión incluidos.",
  },
  {
    titulo: "Mantenimiento",
    detalle:
      "Cambio de filtro y revisión del equipo. El filtro interno es de gran capacidad y se cambia cada seis meses como referencia.",
  },
  {
    titulo: "Inspección previa gratuita",
    detalle:
      "Si es la primera instalación y no hay punto de agua hecho, se programa una visita para revisarlo sin costo.",
  },
];

/**
 * Preguntas frecuentes.
 *
 * Son las cuatro que el cliente responde en su propia página, con las mismas
 * cifras. Se reescribieron para que cada respuesta empiece por el dato, que es
 * lo que un buscador o un sistema de respuesta puede citar.
 */
export const preguntasFuente = [
  {
    pregunta: "¿Qué necesito para instalar una fuente de agua?",
    respuesta:
      "Toma de agua y un enchufe eléctrico en el punto de instalación. El desagüe depende del modelo: la ficha del HT100BFS declara que no es requerido y la bandeja lleva el suyo integrado. Si es la primera vez y hace falta hacer el punto, se puede pedir una inspección gratuita en el sitio.",
  },
  {
    pregunta: "¿Qué capacidad tiene la fuente con llenador automático de botellas?",
    respuesta:
      "Ocho galones por hora de agua fría. Con esa capacidad atiende con efectividad a un público de hasta 60 personas, sin que se forme fila en los momentos de más consumo.",
  },
  {
    pregunta: "¿Qué garantía tiene la fuente de agua?",
    respuesta:
      "Un año de garantía de fábrica sobre el equipo.",
  },
  {
    pregunta: "¿Cada cuánto se cambia el filtro de la fuente?",
    respuesta:
      "La referencia es cada seis meses, aunque depende del consumo y de la calidad del agua de cada zona. El equipo lleva un filtro interno de gran capacidad, así que en lugares de mucho tráfico conviene revisarlo antes.",
  },
];

/** La imagen principal de la fuente con llenador. */
export const imagenFuente: ImagenFuente = {
  src: "/images/fuentes-fonto-grande-1.webp",
  alt: "Fuente de agua con bebedero y llenador automático de botellas por sensor",
  width: 411,
  height: 546,
};

/** Otras lecturas que responden la duda siguiente. */
export const lecturasFuente = [
  {
    label: "Cómo elegir una fuente para alto tráfico",
    href: "/equipos/fuente-de-agua-para-alto-trafico/",
  },
  {
    label: "Mejores fuentes touchless comerciales en Panamá",
    href: "/equipos/fuente-de-agua-para-alto-trafico/",
  },
  {
    label: "Qué mantenimiento necesita una fuente touchless",
    href: "/servicio/mantenimiento-de-dispensadores-de-agua/",
  },
  {
    label: "Cómo elegir una fuente touchless escolar",
    href: "/soluciones/guia-para-agua-purificada-escolar/",
  },
];

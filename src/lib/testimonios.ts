export type Testimonio = {
  /** Nombre público con el que firmó la reseña. */
  nombre: string;
  /** Zona o ciudad que menciona la propia reseña, si la menciona. */
  zona?: string;
  /** Texto citado, sin retocar. */
  cita: string;
  /** Cuándo se publicó, en palabras del original. */
  cuando: string;
  /** Equipo o plan al que se refiere, solo si lo dice. */
  refere?: string;
  /** Tema principal, para agrupar. */
  tema: "sabor" | "garrafones" | "economia" | "salud" | "comodidad" | "servicio";
};

export const testimonios: Testimonio[] = [
  {
    nombre: "Richard Albornoz",
    zona: "Brisas del Golf",
    cita:
      "Todo comenzó aquí en mi casa de Brisas del Golf cuando le sentimos un sabor feo a cloro al agua de la pluma. Comprar botellones no queríamos porque sale caro y pesan; eso de andar cargando garrafones no es para nosotros.",
    cuando: "Hace 6 días",
    tema: "sabor",
  },
  {
    nombre: "Aura Lopez",
    zona: "Arraiján, Panamá Oeste",
    cita:
      "Yo vivo en Arraijan, Panamá Oeste. Estábamos cansados del sabor a cloro del agua de la pluma y de la molestia de estar cargando botellones pesados todas las semanas.",
    cuando: "Hace una semana",
    refere: "Ultrafiltración de mostrador",
    tema: "sabor",
  },
  {
    nombre: "Gisell Diaz",
    zona: "Costa del Este",
    cita:
      "Nosotros vivimos en un apartamento en Costa del Este. La verdad es que sí tomamos mucha agua. Pero comprar botellones ya nos estaba saliendo caro.",
    cuando: "Hace una semana",
    refere: "Suscripción con purificador de mostrador",
    tema: "garrafones",
  },
  {
    nombre: "Rita Chirinos",
    zona: "Condado del Rey",
    cita:
      "Vivimos en Condado del Rey. Para mí en la casa lo más importante es la salud de mi familia y tomar agua 100% segura. Nos da mucha desconfianza el agua de la pluma por el sabor a cloro y lo que pueda traer la tubería.",
    cuando: "Hace 4 semanas",
    tema: "salud",
  },
  {
    nombre: "Graciela Lopez",
    cita:
      "Cuando uno vive al día, cada centavo cuenta y no se pueden hacer gastos grandes de golpe. Por eso el plan Alquiler con Opción a Compra de Hidrotecnos me pareció una…",
    cuando: "Hace un mes",
    refere: "Alquiler con Opción a Compra",
    tema: "economia",
  },
  {
    nombre: "Melissa Estenoz",
    cita:
      "Súper contenta con mi purificador de piso de Hidrotecnos. El plan de alquiler con opción a compra me dio mucha tranquilidad para probarlo en casa y la verdad es que la calidad del agua y el servicio son espectaculares. ¡Valen muchísimo la pena!",
    cuando: "Hace un mes",
    refere: "Purificador de piso",
    tema: "economia",
  },
  {
    nombre: "Joseph Stanziola",
    cita:
      "El plan de suscripción de Hidrotecnos es lo mejor que hay. El equipo de mostrador no ocupa casi espacio en la cocina y la calidad del agua es de primera. Como hago bastante ejercicio, me salva la vida tener agua helada siempre lista para llevarme al entrenamiento. La atención y el mantenimiento sin complicaciones son un 10 de 10.",
    cuando: "Hace 4 semanas",
    refere: "Suscripción con equipo de mostrador",
    tema: "comodidad",
  },
  {
    nombre: "Nasli Lopez",
    cita:
      "Para nosotros es muy importante poder apretar un botón y tener agua fría para tomar al instante. Y en las mañanas para el café igual, apretar y que salga de una vez caliente. Andamos contra el tiempo.",
    cuando: "Hace una semana",
    refere: "Dispensador purificador",
    tema: "comodidad",
  },
  {
    nombre: "Maria Fernanda Landaeta",
    cita:
      "En casa somos 4 adultos (mi esposo y mis dos hijos y yo) y el purificador de mostrador de Hidrotecnos ha sido un éxito total.",
    cuando: "Hace 4 semanas",
    refere: "Purificador de mostrador",
    tema: "comodidad",
  },
  {
    nombre: "Christian",
    cita:
      "Excelente servicio y calidad de producto. Compré el sistema de ultrafiltración con el grifo cuello de cisne para mi cocina y la diferencia en la pureza y el sabor del agua se nota de inmediato. La instalación fue impecable.",
    cuando: "Hace una semana",
    refere: "Plumita Cuello de Cisne",
    tema: "servicio",
  },
  {
    nombre: "Ana Carolina",
    cita:
      "He notado bastante la diferencia en el sabor del agua desde que instalé el filtro. Y el servicio ha sido muy bueno. No he tenido ningún problema. ¡Recomendado!",
    cuando: "Hace un mes",
    tema: "sabor",
  },
  {
    nombre: "Ana Alzate",
    cita:
      "Excelente atención y servicio. Muy buena experiencia y lo recomiendo. Mantengo el servicio de filtro de agua para residencial.",
    cuando: "Hace un mes",
    tema: "servicio",
  },
];

/**
 * Respuestas del negocio a las reseñas.
 *
 * Se incluyen porque forman parte de la conversación pública y porque una
 * respuesta rápida dice más del servicio que cualquier promesa de la web. El
 * texto es el que publicó la empresa en Google.
 */
export const respuestasDestacadas = [
  {
    aQuien: "Richard Albornoz",
    respuesta:
      "Nos alegra enormemente saber que en Brisas del Golf ya se olvidaron de cargar botellones pesados y de gastar de más. Nuestro objetivo con los 10 días de prueba gratis y el Plan de Alquiler con Opción a Compra (AOC) es precisamente ese: que puedan comprobar la calidad del agua de ultrafiltración y la tranquilidad del servicio técnico incluido.",
  },
  {
    aQuien: "Graciela Lopez",
    respuesta:
      "Apreciamos tus comentarios, Graciela. Felices de poder contribuir contigo no solo en tu calidad de vida sino también en la economía de tu hogar.",
  },
  {
    aQuien: "Christian",
    respuesta:
      "¡Sí! La plumita es ideal para ahorrar espacio. Es muy conveniente solo bajar la palanquita y tener agua pura al instante.",
  },
];

/** Las zonas que aparecen en las reseñas, para quien duda de la cobertura. */
export const zonasMencionadas = [
  "Brisas del Golf",
  "Arraiján (Panamá Oeste)",
  "Costa del Este",
  "Condado del Rey",
];

/** Enlace a la ficha pública de Google, sin inventar cifras. */
export const FICHA_GOOGLE =
  "https://www.google.com/maps/search/Hidrotecnos+Panam%C3%A1+Muebles+Jamar+V%C3%ADa+Espa%C3%B1a";

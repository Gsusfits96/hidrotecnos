export type Etapa = {
  numero: string;
  nombre: string;
  /**
   * El dato que el propio cartucho declara, impreso en su etiqueta.
   *
   * No viene de una ficha técnica que no existe: está rotulado en la imagen que
   * el cliente publica (`11.webp` a `44.webp` dicen «5 micras» o «0.8 GPM»). Se
   * extrajo leyendo las cuatro imágenes una por una.
   */
  especificacion: string;
  /** Color del distintivo. Se muestreó de la etiqueta de cada imagen. */
  color: { fondo: string; texto: string };
  imagen: { src: string; alt: string; width: number; height: number };
  /** Qué retiene, en una frase. */
  retiene: string;
  /** Por qué va en ese lugar del recorrido. */
  porque: string;
  /**
   * Qué problema del agua resuelve, para el simulador.
   *
   * Son los mismos problemas que declara el cliente en la descripción de cada
   * etapa, traducidos a como los diría alguien que no sabe de filtración:
   * «sabe a cloro» en vez de «compuestos organolépticos».
   */
  problemas: string[];
};

export const etapas: Etapa[] = [
  {
    numero: "01",
    nombre: "Sedimento",
    especificacion: "5 micras",
    color: { fondo: "#007aa7", texto: "#ffffff" },
    imagen: {
      src: "/images/11.webp",
      alt: "Ilustración de la etapa de sedimento del sistema de purificación",
      width: 469,
      height: 684,
    },
    retiene: "Sólidos suspendidos y partículas que enturbian el agua.",
    porque:
      "Va primero porque es la etapa barata: quitar lo grande antes de que llegue a las membranas alarga la vida de todo lo que viene detrás.",
    problemas: ["turbia", "particulas"],
  },
  {
    numero: "02",
    nombre: "Pre-carbón",
    especificacion: "0.8 GPM",
    /*
     * Verde del cartucho, oscurecido de #2aaf3c a #1f7a35.
     *
     * El original se muestreó de la etiqueta impresa y es el tono correcto,
     * pero como fondo de un distintivo con texto blanco de 12 px daba 2.88:1,
     * por debajo del mínimo de 4.5:1. Se conserva la lectura de verde y el
     * distintivo se puede leer: 5.39:1.
     */
    color: { fondo: "#1f7a35", texto: "#ffffff" },
    imagen: {
      src: "/images/22.webp",
      alt: "Ilustración de la etapa de pre-carbón del sistema de purificación",
      width: 453,
      height: 684,
    },
    retiene:
      "Cloro, mal olor, mal sabor, pesticidas y compuestos orgánicos volátiles.",
    porque:
      "El carbón va antes de la membrana a propósito: el cloro degrada las membranas de filtración fina, así que hay que quitarlo primero.",
    problemas: ["cloro", "olor"],
  },
  {
    numero: "03",
    nombre: "Ultrafiltración",
    especificacion: "0.8 GPM",
    color: { fondo: "#701e47", texto: "#ffffff" },
    imagen: {
      src: "/images/33.webp",
      alt: "Ilustración de la etapa de ultrafiltración del sistema de purificación",
      width: 435,
      height: 684,
    },
    retiene:
      "Impurezas microscópicas que atraviesan las etapas anteriores y quedan retenidas en la membrana.",
    porque:
      "Es el corazón del sistema. Todo lo anterior existe para que esta membrana no se ensucie antes de tiempo.",
    problemas: ["microscopicas"],
  },
  {
    numero: "04",
    nombre: "Post-carbón",
    especificacion: "5 micras",
    color: { fondo: "#006046", texto: "#ffffff" },
    imagen: {
      src: "/images/44.webp",
      alt: "Ilustración de la etapa de post-carbón del sistema de purificación",
      width: 463,
      height: 684,
    },
    retiene: "Pulido final del sabor antes de servir el agua.",
    porque:
      "El agua que sale de la membrana ya está filtrada; esta etapa no filtra, corrige el sabor. Es la que explica por qué el agua del grifo sabe mejor que la de la botella.",
    problemas: ["sabor"],
  },
];

/** Lo que la gente nota en su agua, con la etapa que se ocupa de ello. */
export const problemasDelAgua: { id: string; etiqueta: string }[] = [
  { id: "cloro", etiqueta: "Sabe o huele a cloro" },
  { id: "turbia", etiqueta: "Sale turbia" },
  { id: "olor", etiqueta: "Tiene un olor raro" },
  { id: "sabor", etiqueta: "Sabe mal, sin más" },
  { id: "microscopicas", etiqueta: "Me preocupa lo que no se ve" },
  { id: "particulas", etiqueta: "Trae partículas o sedimentos" },
];

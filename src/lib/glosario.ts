/**
 * El glosario, en datos.
 *
 * ## Por qué existe
 *
 * El sitio habla de micras, de membranas, de TDS y de COPANIT, y hasta ahora
 * cada término se explicaba (o no) dentro del artículo donde aparecía. Quien
 * llega desde un anuncio y lee «membrana de 100 GPD» no tiene dónde comprobar
 * qué significa, y quien compara dos equipos acaba buscándolo fuera del sitio.
 *
 * Aquí hay una definición por término, corta y en el idioma del visitante. No
 * es un manual de filtración: es lo mínimo para entender una conversación con
 * un técnico y para comparar dos fichas sin quedarse a medias.
 *
 * ## De dónde sale cada definición
 *
 * De lo que el sitio ya publica y sostiene. No hay cifras nuevas: las micras,
 * los GPD, los 19 litros del garrafón, los seis meses del mantenimiento y el
 * plazo del alquiler son los mismos que están en `lib/etapas.ts`,
 * `lib/osmosis.ts`, `lib/calculators.ts` y `lib/site.ts`. Si cambia uno allí,
 * hay que cambiarlo aquí; por eso el glosario vive en datos y no suelto en el
 * marcado de la página.
 *
 * ## Cómo se ordena
 *
 * Por categoría y, dentro de cada una, en el orden en que se necesita: primero
 * qué es el equipo, después qué se mide en el agua y al final cómo se contrata.
 * Un glosario alfabético obliga a saber el nombre del término antes de buscarlo,
 * que es exactamente lo que no sabe quien llega.
 */

export type CategoriaGlosario = "tecnologia" | "calidad" | "servicio";

export type Termino = {
  /** Ancla estable. Se usa en la URL y en el schema. */
  slug: string;
  termino: string;
  definicion: string;
  categoria: CategoriaGlosario;
  /** Página del sitio donde el término se aplica, si existe. */
  enlace?: { label: string; href: string };
};

export const categorias: {
  id: CategoriaGlosario;
  titulo: string;
  entrada: string;
}[] = [
  {
    id: "tecnologia",
    titulo: "Tecnología",
    entrada:
      "Qué hace cada etapa y qué significa cada medida que aparece en una ficha.",
  },
  {
    id: "calidad",
    titulo: "Calidad del agua",
    entrada:
      "Los parámetros que se analizan y la norma panameña que fija qué es aceptable.",
  },
  {
    id: "servicio",
    titulo: "Servicio y contratación",
    entrada:
      "Cómo se contrata, qué incluye el plan y cómo se lee una factura.",
  },
];

export const terminos: Termino[] = [
  /* ---------------------------------------------------------------- */
  /* Tecnología                                                       */
  /* ---------------------------------------------------------------- */
  {
    slug: "osmosis-inversa",
    termino: "Ósmosis inversa",
    categoria: "tecnologia",
    definicion:
      "Filtración que empuja el agua a presión a través de una membrana de poros muy finos. Retiene las sales disueltas y los metales pesados, además de las partículas que ya quitaron las etapas anteriores. Es el mayor grado de filtración de la gama.",
    enlace: {
      label: "Ver los equipos de ósmosis inversa",
      href: "/equipos/osmosis-inversa/",
    },
  },
  {
    slug: "ultrafiltracion",
    termino: "Ultrafiltración",
    categoria: "tecnologia",
    definicion:
      "Filtración por membrana con poros más abiertos que los de la ósmosis. Retiene partículas y turbiedad y deja pasar los minerales del agua, así que se escoge cuando el problema no son las sales disueltas. Retiene bacterias y virus, hasta 99.99% (según el fabricante).",
    enlace: {
      label: "Ver los equipos de ultrafiltración",
      href: "/equipos/ultrafiltracion/",
    },
  },
  {
    slug: "membrana",
    termino: "Membrana",
    categoria: "tecnologia",
    definicion:
      "La pieza que hace el trabajo fino. Es una superficie con poros medidos en micras o en fracciones de micra por la que el agua pasa a presión. Lo que no cabe en el poro se queda de un lado y sale con el agua de rechazo.",
  },
  {
    slug: "micra",
    termino: "Micra",
    categoria: "tecnologia",
    definicion:
      "Unidad de longitud que equivale a la milésima parte de un milímetro. Sirve para medir el tamaño del poro de un filtro y el de las partículas que retiene: cuanto menor es la cifra, más fino filtra.",
  },
  {
    slug: "carbon-activado",
    termino: "Carbón activado",
    categoria: "tecnologia",
    definicion:
      "Material poroso que retiene el cloro, el mal olor, el mal sabor y compuestos orgánicos. En un sistema de varias etapas va antes de la membrana, porque el cloro degrada las membranas finas.",
  },
  {
    slug: "filtro-de-sedimento",
    termino: "Filtro de sedimento",
    categoria: "tecnologia",
    definicion:
      "La primera etapa de un sistema de filtración. Retiene arena, óxido y partículas en suspensión para que no lleguen a las etapas siguientes ni les acorten la vida.",
  },
  {
    slug: "gpd",
    termino: "GPD",
    categoria: "tecnologia",
    definicion:
      "Galones por día. Es la unidad con la que se declara cuánta agua puede producir una membrana de ósmosis en un día completo. La de los equipos de casa es de 100 GPD.",
  },
  {
    slug: "agua-de-rechazo",
    termino: "Agua de rechazo",
    categoria: "tecnologia",
    definicion:
      "La parte del agua que un sistema de ósmosis devuelve al desagüe con las sales y los contaminantes que retuvo la membrana.",
  },

  /* ---------------------------------------------------------------- */
  /* Calidad del agua                                                 */
  /* ---------------------------------------------------------------- */
  {
    slug: "cloro-residual",
    termino: "Cloro residual",
    categoria: "calidad",
    definicion:
      "El cloro que queda en el agua después del tratamiento de la red y que la mantiene desinfectada hasta el grifo. Es la causa más común del sabor y el olor a piscina, y se retira con carbón activado.",
  },
  {
    slug: "turbiedad",
    termino: "Turbiedad",
    categoria: "calidad",
    definicion:
      "Cuánta materia en suspensión lleva el agua, es decir, lo turbia que se ve. Es uno de los parámetros que se analizan en el laboratorio para comprobar que el agua cumple la norma.",
    enlace: {
      label: "Ver la evidencia de calidad",
      href: "/calidad/",
    },
  },
  {
    slug: "solidos-disueltos-totales",
    termino: "Sólidos disueltos totales (TDS)",
    categoria: "calidad",
    definicion:
      "La cantidad de sales y minerales disueltos en el agua, medida en miligramos por litro. Un valor alto no significa por sí solo que el agua no sea potable, pero cambia el sabor y es lo que la ósmosis inversa reduce.",
  },
  {
    slug: "dureza-del-agua",
    termino: "Dureza del agua",
    categoria: "calidad",
    definicion:
      "El contenido de calcio y magnesio disueltos. Es lo que deja marcas blancas en los vasos y en los grifos, y lo que acorta la vida de los equipos que calientan agua.",
  },
  {
    slug: "copanit-21-2019",
    termino: "COPANIT 21-2019",
    categoria: "calidad",
    definicion:
      "Reglamento Técnico DGNTI-COPANIT 21-2019 de Agua Potable. Es la norma panameña que fija qué valores son aceptables en cada parámetro del agua de consumo, y la referencia contra la que se analiza el agua de los equipos.",
    enlace: {
      label: "Ver el laboratorio y la norma",
      href: "/calidad/",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Servicio y contratación                                          */
  /* ---------------------------------------------------------------- */
  {
    slug: "garrafon",
    termino: "Garrafón",
    categoria: "servicio",
    definicion:
      "Botellón de agua que se compra o se recibe a domicilio y se coloca en un dispensador. En Panamá el estándar es de 19 litros. Implica almacenar, cargar y estar pendiente de que no se acabe.",
    enlace: {
      label: "Calculadora: garrafón frente a purificador",
      href: "/planes/garrafones-vs-purificador/",
    },
  },
  {
    slug: "dispensador-sin-garrafon",
    termino: "Dispensador sin garrafón",
    categoria: "servicio",
    definicion:
      "Equipo que se conecta a la red de agua y filtra al paso, sin botellón. Da agua fría, caliente o al tiempo según el modelo, y te evita almacenar y reponer garrafones.",
    enlace: {
      label: "Ver los equipos",
      href: "/equipos/",
    },
  },
  {
    slug: "fuente-con-sensor",
    termino: "Fuente con sensor",
    categoria: "servicio",
    definicion:
      "Fuente de agua que se dispensa por sensor, sin contacto con las manos. Se usa en escuelas, oficinas y espacios de mucho tránsito, donde el grifo se toca cientos de veces al día.",
    enlace: {
      label: "Ver las fuentes de agua",
      href: "/fuentes-de-agua/con-ultrafiltracion/",
    },
  },
  {
    slug: "llenador-automatico-de-botellas",
    termino: "Llenador automático de botellas",
    categoria: "servicio",
    definicion:
      "El punto de una fuente pensado para llenar botellas y termos, con sensor y sin apoyar nada. Permite que cada persona use su propia botella en vez de un vaso desechable.",
  },
  {
    slug: "mantenimiento-preventivo",
    termino: "Mantenimiento preventivo",
    categoria: "servicio",
    definicion:
      "Visita programada para cambiar filtros y revisar el equipo antes de que falle. En los planes de Hidrotecnos se hace cada seis meses y va incluida en la cuota.",
    enlace: {
      label: "Ver el servicio y el mantenimiento",
      href: "/fuentes-de-agua/mantenimiento/",
    },
  },
  {
    slug: "alquiler-con-opcion-a-compra",
    termino: "Alquiler con opción a compra",
    categoria: "servicio",
    definicion:
      "Plan en el que se paga una cuota mensual por el uso del equipo y la mitad de cada pago se abona a su compra. Al terminar el plazo, el equipo pasa a ser del cliente.",
    enlace: {
      label: "Ver el plan de alquiler con opción a compra",
      href: "/planes/",
    },
  },
  {
    slug: "itbms",
    termino: "ITBMS",
    categoria: "servicio",
    definicion:
      "Impuesto de Transferencia de Bienes Corporales Muebles y Prestación de Servicios. Los precios que se publican en este sitio no lo incluyen: la tarifa aplicable se confirma al cotizar.",
    enlace: {
      label: "Ver los precios publicados",
      href: "/planes/",
    },
  },
];

/** Los términos de una categoría, en el orden en que se leen. */
export function terminosDe(categoria: CategoriaGlosario): Termino[] {
  return terminos.filter((t) => t.categoria === categoria);
}

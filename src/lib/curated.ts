import { equipos, type Espacio } from "@/lib/equipos";
import { fichas, resumenEtapas, type Ficha } from "@/lib/fichas";
import { PRUEBA_EN_TEXTO, site, type GroupId } from "@/lib/site";
import {
  IMPUESTO,
  cuotaMinima,
  cuotaPublicada,
  preciosPublicados,
} from "@/lib/precios";

export type CuratedSection = {
  heading: string;
  body: string[];
  /** Puntos en lista, si la sección los necesita. */
  list?: string[];
  /**
   * Tabla comparativa.
   *
   * Se añadió para la página de comparación de planes, que sin tabla obliga a
   * leer tres párrafos y sacar la conclusión uno mismo. Además, una tabla bien
   * marcada es de lo más fácil de extraer para un buscador o un sistema de
   * respuesta: se lee por filas y columnas, no como prosa.
   */
  tabla?: { encabezados: string[]; filas: string[][] };
};

export type CuratedPage = {
  /** Ruta pública, terminada en barra. */
  path: string;
  group: GroupId;
  title: string;
  /** Entradilla que aparece bajo el título. */
  intro: string;
  sections: CuratedSection[];
  /** Enlaces internos que refuerzan la autoridad de la página. */
  related?: { label: string; href: string }[];
};

/* ========================================================================== */
/* Las fichas técnicas, contadas para la web                                   */
/* ========================================================================== */
/*
 * La página /equipos/modelos/ se armaba a mano, sección por sección, con lo que
 * el visitante podía leer en la foto. Desde noviembre de 2026 hay diez fichas
 * del cliente, así que la página se genera desde `src/lib/fichas.ts` en vez de
 * repetir aquí cifras que después se quedan viejas.
 *
 * Lo único que se cruza por fuera es la cuota: la ficha dice qué equipo es, la
 * tabla de precios dice cuánto cuesta y no todos los modelos tienen tarifa.
 */

const ETIQUETA_ESPACIO: Record<Espacio, string> = {
  casa: "Casa",
  oficina: "Oficina",
  "alto-trafico": "Alta afluencia",
};

/** La cuota publicada, indexada por referencia de fabricante. */
const CUOTA_POR_MODELO = new Map<string, string>();
for (const equipo of equipos) {
  if (!equipo.modelo) continue;
  const cuota = cuotaPublicada(equipo.clave);
  if (cuota) CUOTA_POR_MODELO.set(equipo.modelo, cuota);
}

/**
 * Los datos de la ficha, en forma de lista.
 *
 * Se generan y no se escriben para que un cambio en la ficha llegue a la
 * página sin que nadie tenga que acordarse de copiarlo.
 */
function listadoDeFicha(ficha: Ficha): string[] {
  const filas = [
    `Modelo: ${ficha.modelo}`,
    ...(ficha.sistema ? [`Sistema: ${ficha.sistema}`] : []),
    `Tecnología: ${ficha.tecnologia}`,
    `Etapas: ${resumenEtapas(ficha)}`,
    `Temperaturas: ${ficha.temperaturas}`,
  ];

  const dimensiones = ficha.especificaciones.find((d) =>
    d.etiqueta.startsWith("Dimensiones"),
  );
  if (dimensiones) filas.push(`Dimensiones: ${dimensiones.valor}`);

  const cuota = CUOTA_POR_MODELO.get(ficha.modelo);
  filas.push(
    cuota
      ? `Cuota publicada: ${cuota}`
      : "Cuota: al cotizar, sin tarifa publicada",
  );

  return filas;
}

export const curatedPages: CuratedPage[] = [
  {
    path: "/soluciones/alto-trafico/",
    group: "soluciones",
    title: "Agua purificada para alto tráfico",
    intro:
      "Escuelas, bodegas, plantas y espacios con muchas personas bebiendo a la vez. El criterio deja de ser el espacio disponible y pasa a ser el caudal: cuánta agua fría puede entregar el equipo en la hora de mayor demanda.",
    sections: [
      {
        heading: "¿Qué cambia cuando el consumo es alto?",
        body: [
          "En un hogar, el equipo pasa la mayor parte del día en reposo. En una planta o una escuela, la demanda se concentra en franjas cortas: el cambio de turno, el recreo. Un equipo sobredimensionado es gasto innecesario; uno corto obliga a esperar.",
          "La diferencia práctica no está en la capacidad del tanque, sino en la velocidad de recuperación: cuánto tarda el sistema en volver a tener agua fría después de un pico de consumo. Es el dato que casi nunca aparece en una ficha comercial y el que decide si el equipo sirve o no.",
        ],
      },
      {
        heading: "¿Por qué las fuentes con sensor?",
        body: [
          "En espacios compartidos, el punto de contacto es también un punto de transmisión. Las fuentes con sensor eliminan el grifo manual: se sirve el agua sin tocar superficie alguna.",
        ],
        list: [
          "Suministro continuo de agua fría, sin botellones que reponer",
          "Conexión directa a la red de suministro del edificio",
          "Mantenimiento preventivo programado, sin interrumpir la operación",
          "Menos residuo: vasos de un solo uso y botellas de plástico fuera de la ecuación",
        ],
      },
      {
        heading: "¿Qué necesitamos saber para dimensionarlo?",
        body: [
          "Para recomendar un equipo con fundamento hacen falta tres datos: cuántas personas usan el espacio, en qué franjas horarias se concentra el consumo y qué capacidad de conexión tiene el punto de agua donde se instalará.",
          "El tercero es el que más se olvida y el que más limita en la práctica: un equipo puede dar más agua de la que la tubería puede entregarle. Con esos tres datos calculamos la demanda y proponemos. Si prefieres una primera estimación, la calculadora de capacidad hace el cálculo con tus propios números y muestra el método usado.",
        ],
      },
      {
        heading: "¿Qué pasa después de instalar?",
        body: [
          "En un espacio de alto tráfico el mantenimiento pesa más que en una casa, porque los filtros trabajan mucho más. Con un plan contratado, las visitas y el cambio de filtros van incluidos y el equipo no depende de que alguien se acuerde de llamar.",
          "Es el punto que suele decidir la compra en este perfil: no el equipo, el servicio detrás.",
        ],
      },
    ],
    related: [
      { label: "Calculadora de capacidad para oficina", href: "/soluciones/agua-purificada-para-oficinas-que-conviene/" },
      { label: "Cómo calcular el consumo de agua de una oficina", href: "/soluciones/agua-purificada-para-oficinas-que-conviene/" },
      { label: "Fuentes de agua", href: "/fuentes-de-agua/" },
    ],
  },

  {
    path: "/soluciones/oficina/",
    group: "soluciones",
    title: "Agua purificada para tu oficina",
    intro:
      "Un equipo conectado a la red, sin botellones que almacenar ni repartir. Para equipos de trabajo que consumen agua a diario y no quieren que eso dependa de que alguien se acuerde de pedir garrafones.",
    sections: [
      {
        heading: "¿Por qué una oficina no es como una casa?",
        body: [
          "En una casa el consumo es continuo y bajo. En una oficina se concentra: casi todo el mundo bebe a la misma hora, en la pausa de la mañana o después de comer. Eso cambia lo que hay que pedirle al equipo.",
          "Y cambia también la logística. Un garrafón que se acaba un viernes por la tarde deja a todo el equipo sin agua hasta el lunes, y en muchas empresas eso lo resuelve alguien que no tiene por qué estar pendiente de eso.",
        ],
      },
      {
        heading: "¿Qué se gana frente al garrafón?",
        body: [],
        list: [
          "No hay que almacenar botellones ni reservarles un hueco en la oficina",
          "No hay que estar reponiendo ni pidiendo reposiciones",
          "El agua está siempre disponible, todos los días laborables",
          "Menos residuo plástico, que en una oficina se nota en la cuenta",
          "El mantenimiento lo lleva el proveedor, no el equipo interno",
        ],
      },
      {
        heading: "¿De mostrador o de piso?",
        body: [
          "La diferencia práctica es el espacio que ocupa, no la calidad del agua. El de mostrador va sobre una superficie libre, cerca de un punto de agua: una cocina de oficina, una sala de descanso. El de piso aprovecha el espacio vertical y deja libres las superficies que suelen escasear en oficinas de tamaño medio.",
          "Si no lo tienes claro, el punto que decide suele ser dónde está la toma de agua más cercana y por dónde pasa la gente. Nadie quiere caminar tres pasillos para llenar un vaso.",
        ],
      },
      {
        heading: "¿Cuánta gente puede atender un solo equipo?",
        body: [
          "Depende de cuántos son, de cuánto beben y de en qué franja coinciden. No hay un número único que valga para todos, y por eso la calculadora de capacidad pide esos tres datos y muestra el cálculo en lugar de dar una cifra inventada.",
          "Para una estimación rápida: cuanta más gente y más concentrado el consumo, más importancia tiene la velocidad de recuperación del equipo, no el tamaño del tanque.",
        ],
      },
      {
        heading: "¿Qué incluye el servicio?",
        body: [
          "En los planes de suscripción y de alquiler con opción a compra, el mantenimiento preventivo de rutina va incluido, con cambio de filtros cuando toca, y hay servicio de llamada inmediata ante cualquier avería.",
          "Es la parte que suele decidir la compra en una empresa: el equipo es un gasto puntual, el servicio es lo que hace que siga funcionando dentro de tres años.",
        ],
      },
      {
        heading: "¿Se puede probar antes?",
        body: [
          `Sí. La prueba de ${PRUEBA_EN_TEXTO} sin compromiso está disponible también para oficinas, y sin costo de instalación. Es la forma más rápida de saber si el equipo da abasto en la hora de más gente y si la ubicación elegida funciona.`,
        ],
      },
    ],
    related: [
      { label: "Calculadora de capacidad para oficina", href: "/soluciones/agua-purificada-para-oficinas-que-conviene/" },
      { label: "Comparar los tres planes", href: "/planes/alquiler-versus-compra-de-purificadores/" },
      { label: "Dispensador purificador para oficina", href: "/soluciones/agua-purificada-para-oficinas-que-conviene/" },
      { label: "Agua purificada para oficinas", href: "/soluciones/agua-purificada-para-oficinas-que-conviene/" },
    ],
  },

  {
    path: "/equipos/llenadores-de-botellas/",
    group: "equipos",
    title: "Llenadores de botellas",
    intro:
      "Para quien ya usa botella reutilizable y quiere dejar de depender del garrafón: el punto donde cada persona llena la suya, con agua filtrada y a la temperatura que prefiera.",
    sections: [
      {
        heading: "¿Para qué perfil de espacio sirve?",
        body: [
          "El llenador tiene sentido allí donde la gente lleva su propio envase: gimnasios, oficinas con cultura de botella reutilizable, colegios y espacios deportivos.",
          "Frente al dispensador de vasos, reduce el desperdicio y el consumo de plásticos de un solo uso. Frente al garrafón, elimina el almacenamiento y la logística de reposición: nadie tiene que estar pendiente de que no se acabe el agua.",
        ],
      },
      {
        heading: "¿Qué conviene mirar antes de elegir?",
        body: [],
        list: [
          "Altura libre bajo el caño: debe admitir la botella más alta que se vaya a usar, incluido un termo de viaje",
          "Caudal de llenado: determina la espera en la hora punta",
          "Filtración: qué etapas trae el equipo de origen y cuáles retienen qué",
          "Ubicación: cerca de un punto de agua y de un enchufe, y en un sitio con paso suficiente",
          "Desagüe: conviene comprobarlo antes de elegir, porque no todos los modelos lo piden. Las fichas de estos equipos lo declaran equipo por equipo",
          "Temperatura: si hace falta agua fría, el equipo necesita más capacidad y ventilación",
        ],
      },
      {
        heading: "¿En qué se diferencia de una fuente de agua normal?",
        body: [
          "En el punto de contacto. Una fuente de vasos sirve agua con un grifo manual; un llenador está pensado para que la botella entre completa bajo el caño, con más altura libre y sin obligar a inclinarla.",
          "Y en el consumo: quien llena una botella suele llevársela, así que el mismo espacio atiende a más gente con menos agua servida en el sitio.",
        ],
      },
      {
        heading: "Sobre los modelos y los precios",
        body: [
          "Las cuotas que Hidrotecnos publica están reunidas en una sola página, con el nombre del equipo al que corresponden. Son las cifras de sus propios anuncios, sin redondear ni inventar, y se confirman por escrito al cotizar.",
          "Escríbenos con el dato de cuántas personas lo van a usar y te decimos qué encaja sin compromiso.",
        ],
      },
    ],
    related: [
      { label: "Guía de bebederos para plantas industriales", href: "/equipos/fuente-de-agua-para-alto-trafico/" },
      { label: "Mejores equipos para llenar botellas", href: "/equipos/fuente-de-agua-para-alto-trafico/" },
      { label: "Fuentes de agua", href: "/fuentes-de-agua/" },
      { label: "Precios publicados", href: "/planes/" },
    ],
  },

  {
    path: "/equipos/modelos/",
    group: "equipos",
    title: "Los equipos",
    intro:
      "Los diez modelos con ficha técnica, con su referencia de fábrica, la tecnología que usa cada uno, sus etapas de filtración y la cuota que publica. Al final están los cuatro equipos de la vitrina que todavía no tienen ficha. Es lo que hace falta para saber cuál encaja en un espacio y cuánto cuesta.",
    sections: [
      {
        heading: "Los diez modelos, de un vistazo",
        body: [
          "Todo lo que sigue sale de las fichas técnicas que Hidrotecnos entrega con cada equipo. No hay medidas estimadas ni capacidades redondeadas: si un dato no está en la ficha, en esta página no aparece.",
          "La tabla sirve para descartar en treinta segundos. Después, cada modelo tiene su apartado con lo que lo distingue de sus hermanos.",
          "Los nombres de la columna Sistema son los que Hidrotecnos imprime en cada equipo: Hidro Ultra Pure System para la ultrafiltración, Hidro Super Pure Reverse Osmosis System para la ósmosis, y las series FlowLine y Fountain Line para alto tráfico. El cliente no ha dado un nombre comercial distinto para cada mueble, así que el modelo y el sistema son lo que identifica cada equipo.",
        ],
        tabla: {
          encabezados: ["Modelo", "Sistema", "Tecnología", "Etapas", "Temperaturas", "Para qué espacio"],
          filas: fichas.map((f) => [
            f.modelo,
            f.sistema ?? "No aplica: enfría, no filtra",
            f.tecnologia,
            resumenEtapas(f),
            f.temperaturas,
            f.espacios.map((e) => ETIQUETA_ESPACIO[e]).join(", "),
          ]),
        },
      },
      ...fichas.map((f) => ({
        heading: f.nombre,
        body: [f.resumen, f.distintivo],
        list: listadoDeFicha(f),
      })),
      {
        heading: "Los cuatro equipos que todavía no tienen ficha",
        body: [
          "La vitrina de /equipos/ publica además la fuente Fountain Line Digital, el dispensador Ultra blanco cromo, el Soda Maker con jarra y el compacto de ósmosis Hidro-Super Pure. No llevan medidas ni etapas en la tabla porque todavía no tienen ficha técnica: se describen por lo que muestra el equipo y se cotizan según el espacio.",
          "Para esos cuatro lo que decide es el uso: cuántas personas beben, si hace falta agua caliente y dónde está la toma más cercana. Con eso se propone el formato, y la medida exacta se confirma en la visita previa a la instalación.",
          "El enfriador HT08CHILL ya tiene tarjeta en la vitrina. No filtra: enfría agua que llega de un sistema de purificación que ya está instalado, y por eso se publica aparte y no dentro de las líneas de filtración.",
          "Y al revés: dos de los diez modelos de la tabla no están en la vitrina. El de mostrador y el de pie de la línea de ósmosis tienen su apartado aquí y su sección en /equipos/osmosis-inversa/, pero no una tarjeta propia en la rejilla de /equipos/.",
        ],
      },
      {
        heading: "Las cuotas publicadas",
        body: [
          "Cinco de los diez modelos tienen una cuota que Hidrotecnos publica en sus anuncios: la Plumita de ultrafiltración, la ósmosis Hidro-Super Pure, el dispensador FlowLine FA-101, la fuente Fountain Line y el filtro de ducha Hidro-Super Pure. Los otros cinco se cotizan, porque no hay una tarifa publicada atada a su modelo y este sitio no la inventa.",
          "La cuota de la ósmosis es la que el cliente anuncia para el sistema Hidro-Super Pure, y de los tres formatos de esa línea el único que la lleva asignada es el de plumita: los otros dos se cotizan. Hay además un importe de $29.95 al mes que el cliente publica para «un dispensador con ultrafiltración integrada, agua fría, caliente y ambiente», sin nombrar el modelo. No se asigna a ninguno de los dos dispensadores de ultrafiltración de la tabla porque el anuncio no dice cuál es, y atribuirlo por parecido sería adivinar.",
          "En ningún caso la cifra es la final: depende del equipo, del espacio y de la promoción vigente, y se confirma por escrito al cotizar.",
        ],
      },
      {
        heading: "¿Cómo elijo entre ellos?",
        body: [
          "La primera pregunta no es el modelo, es el espacio. Cuántas personas beben, en qué franjas, si hace falta agua caliente y dónde está la toma de agua más cercana.",
          "Con esos cuatro datos la elección se reduce sola, y para eso está la calculadora de capacidad: estima cuánta agua hace falta en la hora de más gente y qué tipo de equipo corresponde a esa demanda.",
        ],
      },
    ],
    related: [
      { label: "Fichas técnicas", href: "/calidad/fichas-tecnicas/" },
      { label: "Calculadora de capacidad", href: "/soluciones/agua-purificada-para-oficinas-que-conviene/" },
      { label: "Comparar los tres planes", href: "/planes/alquiler-versus-compra-de-purificadores/" },
      { label: "Fuentes de agua", href: "/fuentes-de-agua/" },
      { label: "Precios", href: "/planes/" },
    ],
  },

  {
    path: "/planes/suscripcion/",
    group: "planes",
    title: "Plan de suscripción",
    intro:
      "Una cuota mensual fija por el servicio completo: el equipo, la instalación y el mantenimiento preventivo. El equipo no se compra, se contrata el servicio.",
    sections: [
      {
        heading: "Qué incluye exactamente",
        body: [],
        list: [
          `Prueba previa de ${PRUEBA_EN_TEXTO} sin compromiso, en tu propio espacio`,
          "El equipo, instalado y funcionando",
          "Cuota mensual fija, con la tarifa bloqueada durante al menos 24 meses",
          "Sin costo de entrada: no hay cargo por instalación",
          "Sin permanencia obligatoria ni penalización por salida",
          "Mantenimiento preventivo de rutina incluido, cada 6 meses",
          "Cambio de filtros cuando toca, incluido",
          "Servicio de llamada inmediata ante cualquier avería",
        ],
      },
      {
        heading: "¿Para quién conviene este plan?",
        body: [
          "Es la modalidad más habitual, y suele ser la correcta cuando lo que se quiere es agua de calidad sin asumir la propiedad ni la gestión de un equipo. Si prefieres no volver a pensar en filtros, visitas técnicas ni reparaciones, aquí están cubiertas.",
          "Es también la opción razonable cuando el espacio no es definitivo: si te mudas, el servicio se traslada. Comprar un equipo tiene sentido cuando sabes que te quedas.",
        ],
      },
      {
        heading: "¿Y si al final quiero quedarme con el equipo?",
        body: [
          "Existe el plan de alquiler con opción a compra, pensado exactamente para eso: la misma lógica de cuota mensual, pero al terminar el plazo el equipo pasa a ser tuyo. Si esa es tu intención desde el principio, conviene empezar por ahí y no por la suscripción.",
        ],
      },
      {
        heading: "¿Qué pasa si me mudo?",
        body: [
          "El plan es del servicio, no del domicilio: se traslada contigo dentro de la zona de cobertura. Si te mudas fuera, lo hablamos antes de firmar nada, porque la instalación depende de que lleguemos.",
        ],
      },
      {
        heading: "¿Cuánto cuesta?",
        body: [
          `Las cuotas que Hidrotecnos publica están reunidas en la página de precios, con el nombre del equipo al que corresponden: desde ${cuotaMinima} + ${IMPUESTO} al mes. Es el punto de partida, no la cifra final.`,
          "La tarifa exacta depende del modelo y del consumo del espacio: el mismo equipo no cuesta lo mismo en una casa que en una planta con sesenta personas. Por eso Hidrotecnos publica varias cifras para sistemas del mismo rango, y por eso aquí no se elige una.",
          "Escribiendo por WhatsApp con el dato de cuántas personas usarán el equipo, te damos el número concreto sin compromiso. Si quieres hacer tus propios números antes, la calculadora compara el gasto actual en garrafones con la cuota del plan.",
        ],
      },
    ],
    related: [
      { label: "Comparar los tres planes", href: "/planes/alquiler-versus-compra-de-purificadores/" },
      { label: "Alquiler con opción a compra", href: "/planes/" },
      { label: "Calculadora: garrafón frente a purificador", href: "/planes/garrafones-vs-purificador/" },
      { label: "Prueba gratis", href: "/planes/" },
    ],
  },

  {
    path: "/planes/alquiler-opcion-a-compra/",
    group: "planes",
    title: "Alquiler con opción a compra",
    intro:
      "Dejas de pagar por un servicio indefinido y terminas siendo dueño del equipo. La cuota mensual cubre el uso durante el plazo; al cumplirlo, el purificador pasa a tu nombre.",
    sections: [
      {
        heading: "Cómo funciona el paso a propiedad",
        body: [
          "No es solo «al terminar el plazo, es tuyo». Durante todo el plazo, la mitad de lo que pagas se abona al equipo:",
        ],
        list: [
          "El 50% de cada cuota mensual se destina al pago del equipo",
          "A los 24 meses, el equipo es totalmente tuyo",
          "Durante todo el plazo, instalación y mantenimiento van incluidos",
          "Los dos años se pueden financiar al 0% de interés",
        ],
      },
      {
        heading: "¿En qué se diferencia de la suscripción?",
        body: [
          "Los dos son una cuota mensual, y los dos incluyen instalación y mantenimiento. La diferencia es el final: en la suscripción el equipo siempre es nuestro y tú pagas por el servicio; aquí, cuando se cumple el plazo acordado, el equipo pasa a ser de tu propiedad.",
          "Es la misma cantidad al mes con distinto destino: en un caso compras tranquilidad, en el otro además compras un equipo.",
        ],
      },
      {
        heading: "¿Cuándo tiene sentido?",
        body: [],
        list: [
          "Cuando quieres dejar de pagar una cuota de forma indefinida",
          "Cuando el espacio va a seguir siendo tuyo a largo plazo",
          "Cuando el valor del equipo en el mercado justifica acabar siendo su dueño",
          "Cuando prefieres no tener que decidir otra vez dentro de cinco años",
        ],
      },
      {
        heading: "¿Cuándo NO tiene sentido?",
        body: [
          "Si no sabes cuánto tiempo vas a estar en ese espacio, o si te interesa cambiar de equipo dentro de pocos años. En esos casos la suscripción es mejor: no te compromete a nada y se traslada contigo.",
          "Tampoco tiene sentido si lo que te frena es el desembolso inicial y no la cuota: al terminar el plazo habrás pagado el equipo igual, solo que repartido.",
        ],
      },
      {
        heading: "¿Qué mantenimiento incluye mientras pago?",
        body: [
          "El mismo que la suscripción durante todo el plazo: mantenimiento preventivo de rutina y cambio de filtros cuando toca. Al pasar el equipo a tu nombre, si quieres seguir cubierto puedes contratar el servicio de mantenimiento aparte: es una decisión que tomas entonces, no antes.",
        ],
      },
      {
        heading: "Plazo y condiciones",
        body: [
          "El plazo y la cuota dependen del modelo elegido. Son condiciones contractuales, así que las confirmamos por escrito contigo antes de firmar, con el detalle de qué cubre el mantenimiento durante el plazo y qué ocurre exactamente al terminarlo.",
          "Ese detalle importa: conviene que quede claro por escrito qué pasa si el equipo se avería el último mes, qué pasa si te mudas antes de terminar, y si hay algún importe que pagar para cerrar la propiedad.",
        ],
      },
    ],
    related: [
      { label: "Comparar los tres planes", href: "/planes/alquiler-versus-compra-de-purificadores/" },
      { label: "Plan de suscripción", href: "/planes/" },
      { label: "Alquiler versus compra de purificadores", href: "/planes/alquiler-versus-compra-de-purificadores/" },
    ],
  },

  {
    path: "/planes/venta/",
    group: "planes",
    title: "Plan de venta",
    intro:
      "Compras el equipo desde el primer día. Es tuyo de inmediato, y puedes añadir un plan de servicio y mantenimiento para que siga funcionando como el primer mes.",
    sections: [
      {
        heading: "¿Qué incluye?",
        body: [],
        list: [
          "El equipo, instalado y funcionando",
          "Garantía según el modelo y las condiciones del fabricante",
          "Opción de contratar mantenimiento periódico por separado",
        ],
      },
      {
        heading: "La parte que conviene leer con atención",
        body: [
          "Comprar el equipo no incluye el mantenimiento salvo que se contrate aparte. Los filtros tienen vida útil y el sistema necesita revisión periódica para entregar agua de la misma calidad con el paso de los años: un filtro agotado no estropea el equipo, pero deja de hacer su trabajo y nadie se entera hasta que el sabor cambia.",
          "En los planes de suscripción y de alquiler con opción a compra ese mantenimiento ya viene dentro. Aquí hay que decidirlo de forma explícita, y quien compra suele acabar contratándolo.",
        ],
      },
      {
        heading: "¿Cuándo conviene comprar en vez de alquilar?",
        body: [],
        list: [
          "Cuando el espacio es tuyo y vas a estar ahí muchos años",
          "Cuando prefieres un pago único y no una cuota recurrente",
          "Cuando quieres que el equipo forme parte del activo del local o de la vivienda",
        ],
      },
      {
        heading: "¿Puedo probarlo antes de comprar?",
        body: [
          `Sí. La prueba de ${PRUEBA_EN_TEXTO} sin compromiso está disponible igual que en el resto de modalidades: se instala, se usa y se decide con el agua ya probada en tu propio espacio, no en una ficha de producto.`,
        ],
      },
      {
        heading: "Precio y disponibilidad",
        body: [
          `Depende del modelo. La fuente de agua se publica en ${cuotaPublicada("fuente-de-agua")}. Para el resto de equipos, la cuota o el precio está en la página de precios, y se confirma por escrito al cotizar junto con las opciones de mantenimiento posteriores.`,
        ],
      },
    ],
    related: [
      { label: "Comparar los tres planes", href: "/planes/alquiler-versus-compra-de-purificadores/" },
      { label: "Guía de presupuesto de purificadores", href: "/planes/alquiler-versus-compra-de-purificadores/" },
      { label: "Comparativa: compra o renta", href: "/planes/alquiler-versus-compra-de-purificadores/" },
    ],
  },

  {
    path: "/planes/precios/",
    group: "planes",
    title: "Precios",
    intro:
      "Las cuotas que Hidrotecnos publica en sus propios anuncios, con el nombre del equipo al que corresponden y la condición que las cambia. La tarifa aplicable se confirma por escrito al cotizar.",
    sections: [
      {
        heading: "¿Cuánto cuesta cada equipo?",
        body: [
          `Los importes de abajo son los que Hidrotecnos publica en sus anuncios. Son cuotas mensuales de alquiler con opción a compra, salvo donde dice otra cosa, y no incluyen el ${IMPUESTO}.`,
          "La cuota final depende de tres cosas: el equipo, el espacio donde se instala y la promoción vigente. Por eso un mismo rango de sistema aparece con más de una cifra según la publicación y la zona. Al pedir la cotización se confirma por escrito, con el equipo concreto.",
        ],
        tabla: {
          encabezados: ["Equipo", "Importe", "Se cobra", "Condición"],
          filas: preciosPublicados.map((p) => [
            p.equipo,
            `${p.importe} + ${IMPUESTO}`,
            p.periodo === "mes" ? "Al mes" : "Pago único",
            /*
             * Cuando la publicación no pone condición, la cuota aplica a
             * cualquier zona. Antes la celda decía «Sin dato», que en una tabla
             * de precios se lee como un hueco sin rellenar; ahora dice lo que de
             * verdad significa: que no hay restricción.
             */
            p.condicion ?? "General",
          ]),
        },
      },
      {
        heading: "¿Qué incluye la cuota?",
        body: [
          "Instalación, mantenimiento, cambio de filtros y soporte. Está en las mismas publicaciones que las tarifas, y es la parte que más pesa al comparar: un equipo sin mantenimiento contratado deja de dar el agua que prometía en cuanto los filtros se agotan.",
        ],
        list: [
          "Instalación incluida",
          "Mantenimiento incluido",
          "Cambio de filtros incluido",
          "Soporte para incidencias",
        ],
      },
      {
        heading: "¿La prueba cuesta algo?",
        body: [
          `No. La prueba es de ${PRUEBA_EN_TEXTO} y va sin costo de instalación y sin compromiso: se instala el equipo, se usa y se decide con el agua ya probada en el propio espacio.`,
        ],
      },
      {
        heading: "¿Qué pasa al terminar el plazo?",
        body: [
          "En los planes de alquiler con opción a compra, la mitad de cada cuota se abona al precio del equipo y, cumplidos los 24 meses, el equipo es tuyo. La financiación es al 0% de interés, así que el total no crece con el tiempo.",
          "Eso cambia la comparación: una cuota mensual no es dinero perdido si acaba convirtiéndose en un equipo propio. La diferencia entre las tres modalidades está en la comparación de planes.",
        ],
      },
      {
        heading: "De dónde salen estas cifras",
        body: [
          "De los anuncios que Hidrotecnos publica en sus perfiles oficiales. Esta página no inventa tarifas ni redondea: reproduce importes publicados y los guarda en un solo sitio del repositorio, cada uno con la publicación que lo respalda.",
          "Cuando cambie una tarifa, se cambia en un archivo y esta página se actualiza entera. Y cuando una cifra no esté respaldada por una publicación, no se publica: es la misma regla que se aplica al resto del sitio.",
        ],
      },
    ],
    related: [
      { label: "Comparar los tres planes", href: "/planes/alquiler-versus-compra-de-purificadores/" },
      { label: "Alquiler con opción a compra", href: "/planes/" },
      { label: "Plan de venta", href: "/planes/" },
    ],
  },

  {
    path: "/planes/comparativa/",
    group: "planes",
    title: "Comparar los tres planes",
    intro:
      "Suscripción, alquiler con opción a compra o venta directa. La diferencia real no es el precio mensual: es quién acaba siendo dueño del equipo y qué cubre la cuota.",
    sections: [
      {
        heading: "Los tres, frente a frente",
        body: [],
        tabla: {
          encabezados: ["", "Suscripción", "Alquiler con opción a compra", "Venta"],
          filas: [
            ["Pago", "Cuota mensual", "Cuota mensual", "Pago único"],
            ["De quién es el equipo mientras", "Nuestro", "Nuestro hasta el final del plazo", "Tuyo desde el primer día"],
            ["De quién es al terminar", "Nuestro", "Tuyo", "Tuyo"],
            ["Costo de entrada", "Ninguno", "Ninguno", "El precio del equipo"],
            [`Prueba de ${PRUEBA_EN_TEXTO}`, "Incluida", "Incluida", "Incluida"],
            ["Mantenimiento preventivo", "Incluido", "Incluido durante el plazo", "Se contrata aparte"],
            ["Cambio de filtros", "Incluido", "Incluido durante el plazo", "Se contrata aparte"],
            ["Reparaciones", "Incluidas", "Incluidas durante el plazo", "Se contratan aparte"],
            ["Permanencia obligatoria", "Ninguna", "La del plazo acordado", "Ninguna"],
            ["Si te mudas", "Se traslada contigo", "Hay que revisar el plazo", "Te lo llevas"],
          ],
        },
      },
      {
        heading: "Las cuatro preguntas que deciden",
        body: [
          "¿Cuánto tiempo vas a estar en ese espacio? ¿Quieres ser dueño de un equipo que requiere mantenimiento? ¿Prefieres una cuota previsible o un pago único? ¿Cuánto pesa en tu decisión no tener que ocuparte de nada?",
          "Con esas cuatro respuestas la elección normalmente se resuelve sola. Si las tres primeras apuntan al mismo lado, ya está. Y si prefieres que lo veamos juntos con los números de tu caso encima de la mesa, escríbenos.",
        ],
      },
      {
        heading: "Una cifra que suele sorprender",
        body: [
          "El costo de un plan casi nunca es solo el equipo: incluye los filtros, las visitas de mantenimiento y las reparaciones. Si vas a comparar con un garrafón, conviene meter todo eso en la cuenta. La calculadora de garrafón frente a purificador hace exactamente ese cálculo y muestra las fórmulas que usa.",
        ],
      },
    ],
    related: [
      { label: "Calculadora: garrafón frente a purificador", href: "/planes/garrafones-vs-purificador/" },
      { label: "Plan de suscripción", href: "/planes/" },
      { label: "Plan de venta", href: "/planes/" },
      { label: "Alquiler con opción a compra", href: "/planes/" },
    ],
  },

  {
    path: "/calidad/certificaciones/",
    group: "calidad",
    title: "Calidad del agua y normativa",
    intro:
      "Contra qué norma se verifica el agua de los equipos, qué laboratorio lo analiza y qué resultados dieron los informes. Con el número de cada informe para poder pedirlo.",
    sections: [
      {
        heading: "La norma: COPANIT 21-2019",
        body: [
          "El agua de los equipos se verifica contra el Reglamento Técnico DGNTI-COPANIT 21-2019 de Agua Potable. Es la referencia nacional que fija qué valores son aceptables en cada parámetro.",
          "Se toman muestras y se envían a un laboratorio acreditado para pruebas físico-químicas y bacteriológicas. Los parámetros que se declaran verificados son pH, cloro residual, turbiedad, olor, sabor y color, más los metales pesados.",
        ],
      },
      {
        heading: "Qué laboratorio hace los análisis",
        body: [
          "Los análisis los realiza Corporación Quality Services, S.A., laboratorio acreditado por el Consejo Nacional de Acreditación (CNA) con el registro LE-047.",
          "Que el laboratorio esté acreditado importa: significa que un tercero audita sus métodos. Un análisis hecho en casa del proveedor no vale lo mismo que uno firmado por un laboratorio cuyo registro se puede consultar.",
        ],
      },
      {
        heading: "Los resultados de los informes",
        body: [
          "Estos son los valores que aparecen en los informes emitidos. Cada uno se publica con el número del informe que lo respalda, no como una afirmación suelta.",
        ],
        tabla: {
          encabezados: ["Parámetro", "Resultado", "Límite de la norma"],
          filas: [
            ["Coliformes totales y fecales", "Ausentes (< 1.0 por 100 mL)", "Ausentes"],
            ["Turbiedad", "0.14 NTU", "≤ 1 NTU"],
            ["pH", "6.86", "6.5 a 8.5"],
            ["Sólidos disueltos totales", "70 mg/L", "500 mg/L"],
            [
              "Metales pesados",
              "Conforme: plomo, arsénico, mercurio, níquel, hierro y aluminio dentro de norma",
              "Según COPANIT 21-2019",
            ],
            ["Color, olor y sabor", "Aceptables", "Aceptables"],
          ],
        },
      },
      {
        heading: "Los informes",
        body: [
          "Tres informes, con su número y su fecha. Se pueden pedir completos: el sitio no los reproduce aquí porque son documentos extensos, pero están disponibles para quien los solicite.",
        ],
        list: [
          "CQS-RLA-525-25: muestras de noviembre de 2025",
          "CQS-RLA-526-25: muestras de noviembre de 2025",
          "CQS-RLA-121-26: muestras de abril de 2026",
        ],
      },
      {
        heading: "Las certificaciones de los componentes",
        body: [
          "Además del análisis del agua, los materiales y la fabricación están cubiertos por normas internacionales. Son certificaciones de componente y de fábrica, no del agua servida, y conviene distinguirlas: las primeras dicen de qué está hecho el equipo, la segunda dice cómo sabe el agua que sale de él.",
        ],
        list: [
          "NSF/ANSI 58: estándar internacional para sistemas de ósmosis inversa. Cubre la membrana de poliamida y los cartuchos.",
          "NSF/ANSI 42: materiales en contacto con agua potable: sabor, olor y color.",
          "ISO 9001 e ISO 14001: gestión de calidad y ambiental certificadas en la fábrica de los filtros.",
          "RoHS y CE: cumplimiento de la normativa europea de materiales y marcado.",
          "UL: certificación de seguridad eléctrica del equipo.",
          "ADA Compliant: accesibilidad de la fuente para personas con movilidad reducida.",
        ],
      },
      {
        heading: "Materiales del equipo",
        body: [
          "Datos del fabricante sobre lo que está en contacto con el agua:",
        ],
        list: [
          "Tuberías, conectores y tanque en polipropileno grado alimentario y silicona médica.",
          "100 % libre de BPA. No pasan olores ni sabores al agua.",
          "Protección HidroShield™ con Aegis Microbe Shield®, registrado por la EPA de Estados Unidos, en grifos y botones.",
        ],
      },
      {
        heading: "Lo que no se afirma",
        body: [
          "Las cifras de eficacia solo se publican con su informe al lado y con el alcance exacto que el informe declara. Casi nunca es «todo el agua de todos los equipos».",
          "Por eso no se repiten frases como «99,99 % de eliminación» sin la fuente: un dato sin su alcance se lee como una promesa sobre cualquier agua, y no lo es.",
        ],
      },
    ],
    related: [
      { label: "Ensayos de laboratorio", href: "/calidad/laboratorio/" },
      { label: "Cómo verificamos lo que publicamos", href: "/calidad/metodologia/" },
      { label: "Ósmosis inversa: el sistema de 5 etapas", href: "/equipos/osmosis-inversa/" },
      { label: "Fuentes de agua", href: "/fuentes-de-agua/" },
    ],
  },

  {
    path: "/calidad/fichas-tecnicas/",
    group: "calidad",
    title: "Fichas técnicas",
    intro:
      "Qué modelo es cada equipo, qué tecnología usa, cuántas etapas de filtración lleva y qué retiene cada etapa. Es lo que permite comparar dos sistemas sin depender de la descripción comercial.",
    sections: [
      {
        heading: "Los diez modelos y su tecnología",
        body: [
          "Cada sistema usa una tecnología distinta y eso cambia qué deja pasar el agua. La diferencia más importante no es el número de etapas, sino la membrana: la de ultrafiltración retiene partículas de 0.01 a 0.1 micras y la de ósmosis baja hasta 0.001 micras, que es lo que le permite quitar sales disueltas.",
          "Esta tabla sale de las diez fichas que Hidrotecnos entrega con cada equipo. Antes no tenía columna de etapas porque el dato no existía; ahora existe y por eso está.",
        ],
        tabla: {
          encabezados: ["Modelo", "Sistema", "Tecnología", "Etapas", "Filtros"],
          filas: fichas.map((f) => [
            f.modelo,
            f.sistema ?? "No aplica: enfría, no filtra",
            f.tecnologia,
            resumenEtapas(f),
            f.filtros ?? (f.etapas === null ? "Sin filtración propia" : "No declara tren de filtros"),
          ]),
        },
      },
      {
        heading: "¿Qué significan las etapas?",
        body: [
          "Cada etapa es un filtro distinto y hace un trabajo distinto. El orden importa: cada una retiene lo que la anterior deja pasar, y por eso el conjunto filtra más que la suma de las partes.",
          "Las tres ósmosis llevan cinco etapas: sedimento de 5 micras, carbón granular, sedimento de 1 micra, membrana de ósmosis y postfiltro de carbón. La de pie suma además una lámpara UV-LED.",
          "Las tres ultrafiltraciones de la línea Ultra cambian la membrana de ósmosis por una de ultrafiltración, que es la que deja pasar las sales disueltas. Dos llevan cinco etapas; la de mostrador lleva cuatro y también suma luz UV.",
          "El sistema de alto tráfico FA-101 lleva cuatro etapas de ultrafiltración: sedimento, carbón granular, membrana y postfiltro. La fuente HT100BFS lleva una sola etapa de carbón granular, y su ficha admite añadir filtración externa. El enfriador HT08CHILL no filtra: enfría agua que ya viene filtrada.",
        ],
      },
      {
        heading: "Las medidas y la instalación",
        body: [
          "Cada ficha declara también dimensiones, peso, capacidad de los tanques, consumo eléctrico y requisitos de instalación: voltaje, presión mínima, tipo de enchufe y ventilación necesaria.",
          "Está todo en la página de cada equipo, modelo por modelo, sin resumir: son datos que se consultan cuando ya se eligió el formato y lo que hace falta es comprobar si cabe y si el punto de agua da para ello.",
        ],
        list: [
          "Los dos de mostrador miden 29.1 y 31 cm de ancho",
          "Las tres de pie pasan del metro de alto: dos pesan 19 kg y el FA-101, 15.7 kg en vacío",
          "Las dos de plumita van ocultas bajo el fregador, con 12 cm de fondo",
          "El FA-101 pide conexión de media pulgada, no de un cuarto",
        ],
      },
      {
        heading: "El filtro de ducha",
        body: [
          "Es un complemento del plan, no un sistema de purificación de agua para beber: filtra el agua de la ducha para reducir cloro, sedimentos y metales pesados. Por eso no aparece en la comparación de etapas de bebida, aunque su ficha también declare cinco.",
        ],
      },
    ],
    related: [
      { label: "Los equipos", href: "/equipos/modelos/" },
      { label: "Fuentes de agua", href: "/fuentes-de-agua/" },
      { label: "Cómo funciona la ultrafiltración", href: "/tecnologia/que-es-ultrafiltracion-de-agua/" },
      { label: "Calidad del agua y normativa", href: "/calidad/" },
    ],
  },

  {
    path: "/calidad/laboratorio/",
    group: "calidad",
    title: "Calidad del agua potable: ensayos de laboratorio",
    intro:
      "Qué se mide, con qué método y contra qué norma. Es la única forma de sostener una afirmación sobre lo que el agua deja de contener al pasar por el equipo. La referencia es la norma panameña de agua potable.",
    sections: [
      {
        heading: "Qué verifica Hidrotecnos",
        body: [
          "Se toma una muestra de agua y se envía a laboratorio para pruebas físico-químicas y bacteriológicas. No es una comprobación de sabor hecha a ojo: es un análisis con metodología y resultado documentado.",
        ],
        list: [
          "pH: acidez o alcalinidad del agua",
          "Cloro residual: cuánto queda tras el tratamiento",
          "Turbiedad: partículas en suspensión que enturbian el agua",
          "Olor: percepción organoléptica",
          "Sabor: percepción organoléptica",
          "Color: apariencia del agua",
        ],
      },
      {
        heading: "¿Contra qué norma se compara?",
        body: [
          "Contra la norma panameña de agua potable: COPANIT 21-2019. Es la referencia que dice qué valores son aceptables en cada uno de esos parámetros, y la que convierte un resultado de laboratorio en un veredicto de apto o no apto.",
        ],
      },
      {
        heading: "¿Qué laboratorio hace los análisis?",
        body: [
          "Corporación Quality Services, S.A., laboratorio acreditado por el Consejo Nacional de Acreditación (CNA) con el registro LE-047. La acreditación importa porque un tercero audita sus métodos: un análisis hecho en casa del proveedor no vale lo mismo.",
        ],
      },
      {
        heading: "¿Qué dieron los análisis?",
        body: [
          "Estos son los valores de los informes emitidos, cada uno con el número del informe que lo respalda.",
        ],
        tabla: {
          encabezados: ["Parámetro", "Resultado", "Límite de la norma"],
          filas: [
            ["Coliformes totales y fecales", "Ausentes (< 1.0 por 100 mL)", "Ausentes"],
            ["Turbiedad", "0.14 NTU", "≤ 1 NTU"],
            ["pH", "6.86", "6.5 a 8.5"],
            ["Sólidos disueltos totales", "70 mg/L", "500 mg/L"],
            ["Color, olor y sabor", "Aceptables", "Aceptables"],
          ],
        },
      },
      {
        heading: "Los informes",
        body: [
          "Se pueden pedir completos. El sitio no los reproduce porque son documentos extensos, pero están disponibles para quien los solicite.",
        ],
        list: [
          "CQS-RLA-525-25: muestras de noviembre de 2025",
          "CQS-RLA-526-25: muestras de noviembre de 2025",
          "CQS-RLA-121-26: muestras de abril de 2026",
        ],
      },
      {
        heading: "¿Por qué el documento importa más que la afirmación?",
        body: [
          "Porque una afirmación de eficacia sin respaldo no es solo un problema de posicionamiento. El sitio anterior publicaba «elimina hasta 99,99% de virus y bacterias» y «agua 100% certificada» sin enlazar un solo documento. Una cifra de eficacia sin el ensayo que la sostenga no se publica aquí.",
          "Un resultado de laboratorio, en cambio, se puede contrastar: tiene fecha, tiene laboratorio, tiene método y tiene un alcance concreto (esa muestra, ese día, con ese equipo). Eso es lo que lo hace creíble, y también lo que impide convertirlo en una promesa sobre el agua de cualquier casa.",
        ],
      },
    ],
    related: [
      { label: "Qué elimina un filtro ultrafiltrante", href: "/tecnologia/que-es-ultrafiltracion-de-agua/" },
      { label: "Evaluación de filtros bacterianos", href: "/calidad/certificaciones-de-purificadores-de-agua/" },
      { label: "Certificaciones", href: "/calidad/" },
      { label: "Cómo verificamos lo que publicamos", href: "/calidad/metodologia/" },
    ],
  },

  {
    path: "/calidad/metodologia/",
    group: "calidad",
    title: "Cómo verificamos lo que publicamos",
    intro:
      "El criterio con el que se publica cada afirmación técnica de este sitio: qué se respalda, con qué documento y cómo se comprueba antes de salir.",
    sections: [
      {
        heading: "La regla",
        body: [
          "Cada afirmación técnica del sitio va acompañada del documento que la sostiene, enlazado en la misma página. Se aplica igual a los datos de producto, a los resultados de filtración y a las certificaciones.",
          "Es una regla más exigente de lo habitual en la categoría, donde abundan las frases de eficacia sin ensayo detrás. Aquí una cifra se publica con su informe al lado y con el alcance exacto que el informe declara.",
        ],
      },
      {
        heading: "Qué se publica, y con qué respaldo",
        body: [
          "Los datos de los equipos salen de las fichas del fabricante y de las especificaciones impresas en cada componente.",
          "Los resultados del agua salen de los informes del laboratorio, con su número y su fecha, y se pueden pedir completos.",
          "Las certificaciones se publican con la norma que las ampara: NSF/ANSI, ISO, RoHS, CE, UL, ADA.",
        ],
        list: [
          "Ninguna cifra de eficacia se publica sin el informe que la respalda.",
          "Ningún resultado de laboratorio se generaliza a un agua que no se analizó: el agua de entrada de cada casa y cada planta es distinta.",
          "Ninguna comparación con la competencia que no se pueda verificar. La ventaja se demuestra con la evidencia propia, no rebajando a otros.",
        ],
      },
      {
        heading: "Cómo se comprueba antes de publicar",
        body: [
          "Todo el contenido pasa por un control automático antes de salir. Se verifica que cada página tenga un solo encabezado principal, metadatos propios, datos estructurados completos, imágenes descritas y ningún enlace roto.",
          "Además se comprueba que los precios publicados coincidan con la publicación que los respalda, y que ninguna página afirme algo que no esté sostenido por un documento. Lo que no pasa la revisión, no se publica.",
        ],
      },
    ],
    related: [
      { label: "Certificaciones y resultados", href: "/calidad/" },
      { label: "Ensayos de laboratorio", href: "/calidad/laboratorio/" },
      { label: "Fichas técnicas", href: "/calidad/fichas-tecnicas/" },
    ],
  },
];

/**
 * Presentación de los hubs que no tienen página propia en WordPress.
 *
 * Los hubs se generan solos y listan su contenido, pero un hub sin entradilla
 * es una lista de enlaces sin criterio. Esto añade el párrafo que explica qué
 * se va a encontrar ahí y cómo está ordenado.
 */
export const hubIntros: Partial<
  Record<
    GroupId,
    {
      intro: string;
      puntos?: { titulo: string; detalle: string }[];
      /** Enlaces propios del grupo que no vienen del contenido heredado. */
      enlaces?: { label: string; href: string }[];
      /**
       * Preguntas que la gente hace de verdad sobre este tema.
       *
       * Se pintan como encabezado-pregunta seguido de una respuesta corta:
       * así el bloque sirve para quien lee de un vistazo y también para los
       * buscadores y para los sistemas que citan fuentes (AEO y GEO).
       */
      preguntas?: { pregunta: string; respuesta: string }[];
      /**
       * El equipo humano: quién atiende, instala y da servicio.
       *
       * Solo lo usa la página de Hidrotecnos. Vive aquí y no en un componente
       * suelto para que el texto no se reparta entre capas: el hub ya lee todo
       * lo demás de este archivo.
       */
      equipo?: {
        intro: string;
        roles: { titulo: string; detalle: string }[];
        cifras: { valor: string; etiqueta: string }[];
      };
      /** Los pasos de una instalación, de la llamada a la primera revisión. */
      proceso?: { titulo: string; detalle: string }[];
    }
  >
> = {
  calidad: {
    intro:
      "En una categoría donde quien compra no puede comprobar por sí mismo la calidad del agua que recibe, la evidencia es el argumento de venta. Un competidor puede copiar un texto publicitario; no puede copiar una certificación documentada ni un caso real de instalación.",
    puntos: [
      {
        titulo: "Qué acredita cada certificación",
        detalle:
          "Organismo emisor, norma aplicable, equipo amparado, alcance y vigencia. Un logotipo sin esos datos no acredita nada.",
      },
      {
        titulo: "Qué dicen las fichas técnicas",
        detalle:
          "Especificaciones por modelo: caudal, etapas de filtración, consumo eléctrico y dimensiones.",
      },
      {
        titulo: "Cómo se verifica",
        detalle:
          "Ensayos de laboratorio con su método, y qué afirmación sostiene cada uno.",
      },
    ],
  },
  casos: {
    /*
     * La página de casos.
     *
     * Antes era un hub vacío que prometía «instalaciones documentadas» y no
     * mostraba ninguna: 216 palabras y cero pruebas. Ahora abre con lo que sí
     * existe y es verificable, las reseñas públicas de Google, y dice con
     * claridad qué se puede afirmar y qué no.
     */
    intro:
      "Clientes que ya tienen el equipo instalado, en sus palabras. Cada opinión de esta página está publicada en la ficha de Google de Hidrotecnos Panamá y se cita sin retocar. La nota de la ficha es 4,7 sobre 13 opiniones, y el enlace para leerlas todas está aquí al lado.",
    puntos: [
      {
        titulo: "Por qué están aquí",
        detalle:
          "Porque cada una resuelve una duda concreta con un caso real: el sabor a cloro del agua de la llave, el peso de los garrafones, el miedo a un gasto grande de golpe.",
      },
      {
        titulo: "Qué no vas a encontrar",
        detalle:
          "Ni casos inventados, ni cifras de resultados que no se puedan comprobar, ni una nota media sin respaldo. Los casos documentados con papeles del cliente llegarán cuando existan.",
      },
      {
        titulo: "Cómo verificarlo",
        detalle:
          "El enlace a la ficha de Google está en la propia página. Cualquiera puede leer las reseñas completas, incluidas las que no se citan aquí.",
      },
    ],
    enlaces: [
      { label: "Ver los equipos", href: "/equipos/" },
      { label: "Cómo se contrata", href: "/planes/" },
      { label: "Cobertura", href: "/hidrotecnos/contacto/" },
      { label: "Quién responde del contenido", href: "/hidrotecnos/" },
      { label: "Contar un caso propio", href: "/hidrotecnos/contacto/" },
    ],
  },
  cobertura: {
    intro:
      "Dónde llegamos con instalación y servicio técnico. Importa más de lo que parece: un equipo de purificación necesita visitas periódicas, y un plan de mantenimiento no sirve de nada si nadie puede ir.",
    puntos: [
      {
        titulo: "Ciudad de Panamá",
        detalle:
          "Zona de instalación y servicio. Incluye los corregimientos donde ya hay equipos funcionando.",
      },
      {
        titulo: "Panamá Oeste",
        detalle:
          "Zona de instalación y servicio, con contenido y casos propios en este sitio.",
      },
      {
        titulo: "Panamá Pacífico",
        detalle:
          "Zona con promoción propia de prueba gratuita para residentes.",
      },
    ],
    enlaces: [
      { label: "Consultar si llegamos a tu zona", href: "/hidrotecnos/contacto/" },
      { label: "Servicio y mantenimiento", href: "/fuentes-de-agua/mantenimiento/" },
    ],
    // Preguntas escritas con el proceso real de la casa: qué hay que decir
    // para saber si llegamos, qué incluye estar dentro y qué pasa al mudarse.
    // Ninguna promete plazos ni precios que no estén confirmados.
    preguntas: [
      {
        pregunta: "¿Cómo sé si llegan a mi zona?",
        respuesta:
          "Dinos el corregimiento, el barrio o el nombre del edificio y te lo confirmamos antes de cualquier compromiso. Si no llegamos, lo decimos: no tiene sentido venderte un plan que después no podríamos atender, porque la instalación y las visitas de mantenimiento dependen de que nuestro equipo técnico pueda llegar.",
      },
      {
        pregunta: "¿Qué incluye estar dentro de la cobertura?",
        respuesta:
          "Dos cosas: la instalación inicial y las visitas de servicio que pida el equipo. Un purificador no es un aparato que se enchufa y se olvida: los filtros se cambian y las membranas se revisan. Sin servicio técnico en tu zona, el plan se queda a medias.",
      },
      {
        pregunta: "¿Qué pasa si me mudo?",
        respuesta:
          "El plan es del servicio, no del domicilio: se traslada contigo dentro de la zona de cobertura. Si te mudas fuera, lo hablamos antes de firmar nada, porque la instalación depende de que lleguemos.",
      },
      {
        pregunta: "¿Atienden residencias y empresas por igual?",
        respuesta:
          "Sí. La diferencia está en el equipo y en el plan, no en la zona: una casa necesita un punto de agua, mientras que una oficina, un colegio o una planta necesitan capacidad para mucha gente y un programa de mantenimiento con visitas más seguidas.",
      },
    ],
  },
  hidrotecnos: {
    intro:
      "Hidrotecnos es la marca comercial de Hidrosoluciones Tecnológicas, S.A. Instala y mantiene dispensadores purificadores y fuentes de agua conectados a la red para hogares, oficinas y espacios de alto tráfico. Estas son las tres cosas que conviene saber antes de contratar.",
    puntos: [
      {
        titulo: "Qué vende",
        detalle:
          "Dispensadores purificadores y fuentes de agua conectados a la red. Agua fría sin garrafones que cargar, almacenar ni reponer.",
      },
      {
        titulo: "Cómo se contrata",
        detalle:
          "Suscripción, alquiler con opción a compra o venta. La prueba y el mantenimiento forman parte del servicio.",
      },
      {
        titulo: "Dónde llega",
        detalle: `Instalación y servicio técnico en ${site.coverage.join(", ")}.`,
      },
    ],
    // Las páginas propias del grupo no vienen del contenido heredado, así que
    // hay que declararlas: si no, el hub se queda sin enlaces a sus secciones.
    enlaces: [
      { label: "Equipos", href: "/equipos/" },
      { label: "Planes", href: "/planes/" },
      { label: "Contacto", href: "/hidrotecnos/contacto/" },
      { label: "Cómo verificamos lo que publicamos", href: "/calidad/metodologia/" },
      { label: "Servicio y mantenimiento", href: "/fuentes-de-agua/mantenimiento/" },
      { label: "Quién responde del contenido", href: "/hidrotecnos/" },
    ],

    equipo: {
      intro:
        "Quien instala no es un tercero. La instalación inicial, las visitas de mantenimiento y la atención cuando algo falla las hace personal de Hidrotecnos. Es la diferencia entre un aparato que se vende y un servicio que se sostiene: el mantenimiento cada seis meses solo se puede cumplir si quien lo promete es quien lo ejecuta.",
      roles: [
        {
          titulo: "Asesoría",
          detalle:
            "Quien atiende antes de contratar. Pregunta por el espacio, cuánta gente bebe y qué agua llega, y recomienda el equipo que corresponde a eso. Si hace falta, se pide un análisis del agua antes de decidir.",
        },
        {
          titulo: "Instalación",
          detalle:
            "Técnicos propios, alrededor de cincuenta minutos y los materiales de conexión incluidos. En los planes de servicio la instalación no se cobra aparte.",
        },
        {
          titulo: "Mantenimiento",
          detalle:
            "Visitas cada seis meses con el cambio de filtros incluido. Un purificador al que no se le cambian los filtros sigue dando agua, pero deja de purificarla: por eso la visita no es un extra opcional.",
        },
        {
          titulo: "Servicio y repuestos",
          detalle:
            "Partes, piezas y técnicos propios. Cuando algo falla no hay que esperar a que un tercero consiga el repuesto ni a que encuentre el hueco en su agenda.",
        },
      ],
      cifras: [
        { valor: "2011", etiqueta: "Año en que empezó a operar" },
        { valor: "Miles", etiqueta: "Equipos instalados en Panamá" },
        { valor: "6 meses", etiqueta: "Periodicidad del mantenimiento" },
        { valor: "50 min", etiqueta: "Duración de una instalación" },
      ],
    },

    proceso: [
      {
        titulo: "Se confirma que llegamos",
        detalle:
          "Antes de cualquier compromiso se dice si la dirección entra en la zona de cobertura. Instalación y servicio dependen de que el equipo técnico pueda llegar, y prometer un plan que después no se puede atender no le sirve a nadie.",
      },
      {
        titulo: "Se revisa el punto de agua",
        detalle: `Si es la primera instalación y no hay punto hecho, se programa una visita para revisarlo sin costo: toma de agua, enchufe y presión. El desagüe se comprueba en esa misma visita, porque según el modelo la ficha lo pide o lo declara innecesario. En ${site.coverage.join(", ")}.`,
      },
      {
        titulo: "Se instala",
        detalle:
          "Alrededor de cincuenta minutos, con los materiales incluidos. Si la vivienda es alquilada, el orificio necesario en el fregador se puede devolver a su estado original al mudarse.",
      },
      {
        titulo: "Se vuelve cada seis meses",
        detalle:
          "El mantenimiento preventivo incluye el cambio de filtros. Las instalaciones se hacen de lunes a viernes de 9:00 a. m. a 3:00 p. m. y sábados de 9:00 a. m. a 12:00 m.",
      },
    ],
  },
};

export const curatedByPath = new Map(curatedPages.map((p) => [p.path, p]));
export function curatedByGroup(group: GroupId): CuratedPage[] {
  return curatedPages.filter((p) => p.group === group);
}

/**
 * Herramientas interactivas.
 *
 * No son páginas de contenido: llevan lógica que se ejecuta en el navegador de
 * quien las usa. Por eso viven aparte de curatedPages, que es texto plano, y
 * tienen sus propias rutas.
 */
export type Herramienta = {
  slug: string;
  path: string;
  title: string;
  /** Una línea para los listados. */
  resumen: string;
  /** Qué duda resuelve, en palabras del visitante. */
  pregunta: string;
};

export const herramientas: Herramienta[] = [
  {
    slug: "garrafon-vs-purificador",
    path: "/recursos/calculadoras/garrafon-vs-purificador/",
    title: "Garrafones frente a purificador",
    resumen:
      "Cuánto gastas al mes en garrafones y cuánto costaría el plan, con el ahorro en el periodo que elijas.",
    pregunta: "¿Me conviene dejar los garrafones?",
  },
  {
    slug: "capacidad-oficina",
    path: "/recursos/calculadoras/capacidad-oficina/",
    title: "Qué capacidad necesita tu espacio",
    resumen:
      "Cuántos litros consume tu oficina en la hora de más gente, y qué capacidad de equipo hace falta para eso.",
    pregunta: "¿Qué equipo necesito para tanta gente?",
  },
];

export const herramientaPorSlug = new Map(herramientas.map((h) => [h.slug, h]));

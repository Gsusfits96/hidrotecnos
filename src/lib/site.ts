export const site = {
  /** Razón social, tal como aparece en el pie del sitio actual. */
  legalName: "Hidrosoluciones Tecnológicas, S.A.",
  /** Marca comercial. */
  name: "Hidrotecnos",
  shortName: "Hidrotecnos",
  tagline: "Agua pura y de alta calidad para tu hogar y negocio",
  description:
    "Dispensadores purificadores y fuentes de agua conectados a la red. Sin garrafones. Suscripción, alquiler con opción a compra o venta en Panamá.",

  contact: {
    /** Formato internacional, listo para un enlace tel:. */
    phone: "+50767765020",
    /** Formato legible para mostrar en pantalla. */
    phoneDisplay: "+507 6776-5020",
    email: "info@hidrotecnos.com",
  },

  /**
   * Número de WhatsApp en formato internacional sin signos.
   * Se usa para construir enlaces wa.me medibles.
   */
  whatsapp: "50767765020",

  /** Dominio de producción previsto. */
  url: "https://hidrotecnos.com",

  /** Cobertura declarada. «Panamá Oeste» aparece en el contenido existente. */
  coverage: ["Ciudad de Panamá", "Panamá Oeste", "Panamá Pacífico"],

  /**
   * Perfiles oficiales.
   *
   * Se declaran como `sameAs` en los datos estructurados, y eso es lo que
   * permite a un buscador o a un sistema de IA confirmar que la entidad del
   * sitio es la misma que la de esas cuentas. Sin ellos, la organización queda
   * aislada: existe, pero nadie puede corroborar que sea ella.
   *
   * Se tomaron del sitio actual del cliente, que los tenía enlazados en la
   * portada. Solo las redes. El enlace `wa.me` no cuenta: no es un perfil
   * público, es un canal de atención.
   */
  social: [
    "https://www.instagram.com/hidrotecnospa/",
    "https://www.facebook.com/profile.php?id=1362858726921210",
  ],

  /** Marcas registradas propias, en uso en el sitio actual. */
  trademarks: ["Ultrapura®", "Touchless®", "Hidro-Flexibilidad™"],
} as const;

export type GroupId =
  | "soluciones"
  | "equipos"
  | "planes"
  | "tecnologia"
  | "calidad"
  | "casos"
  | "servicio"
  | "recursos"
  | "cobertura"
  | "hidrotecnos";

export type Group = {
  id: GroupId;
  label: string;
  /** Ruta del hub, terminada en barra. */
  href: string;
  /** Qué duda resuelve este grupo, en palabras del cliente, no nuestras. */
  answers: string;
  /** Aparece en la navegación principal. */
  inNav: boolean;
  /**
   * Páginas de producto que se ofrecen dentro del menú, bajo el hub.
   *
   * Sin esto, las dos líneas con página propia (ósmosis inversa y fuentes de
   * agua) solo se alcanzaban desde el pie y desde el hub, y quien abría el menú
   * no las encontraba. El menú es la vía principal de navegación del sitio:
   * una página que no está ahí se vuelve invisible para una parte de quien
   * entra.
   */
  sublinks?: { label: string; href: string }[];
};

export const groups: Group[] = [
  {
    id: "soluciones",
    label: "Soluciones",
    href: "/soluciones/",
    answers: "Qué necesito para mi caso concreto",
    inNav: true,
  },
  {
    id: "equipos",
    label: "Equipos",
    href: "/equipos/",
    answers: "Qué equipo existe y cuál me conviene",
    inNav: true,
    /*
     * Solo las dos líneas con página de producto propia.
     *
     * «Llenadores de botellas» se retiró de aquí porque es una página de
     * contenido, no una ficha de producto: quien abre el menú busca qué se
     * vende, no un artículo. La página sigue existiendo y sigue enlazada desde
     * el hub de equipos.
     */
    sublinks: [
      { label: "Ósmosis inversa", href: "/equipos/osmosis-inversa/" },
      { label: "Fuentes de agua", href: "/equipos/fuentes-touchless/" },
    ],
  },
  {
    id: "planes",
    label: "Planes",
    href: "/planes/",
    answers: "Cuánto cuesta y cómo se paga",
    inNav: true,
  },
  {
    id: "tecnologia",
    label: "Tecnología",
    href: "/tecnologia/",
    answers: "Cómo funciona realmente",
    inNav: true,
  },
  {
    id: "calidad",
    label: "Calidad y evidencia",
    href: "/calidad/",
    answers: "Por qué debería confiar",
    inNav: true,
  },
  {
    id: "casos",
    label: "Casos y opiniones",
    href: "/casos/",
    answers: "A quién más le ha funcionado",
    // Vuelve a la navegación: la página ya tiene las trece opiniones de Google.
    inNav: true,
  },
  {
    id: "servicio",
    label: "Servicio y mantenimiento",
    href: "/servicio/",
    answers: "Qué pasa después de instalar el equipo",
    inNav: false,
  },
  {
    id: "recursos",
    label: "Blog",
    href: "/recursos/",
    answers: "Guías y respuestas sobre agua, consumo y mantenimiento",
    inNav: true,
  },
  {
    id: "cobertura",
    label: "Cobertura",
    href: "/cobertura/",
    answers: "Llegan hasta dónde estoy",
    inNav: false,
  },
  {
    id: "hidrotecnos",
    label: "Hidrotecnos",
    href: "/hidrotecnos/",
    answers: "Quiénes son",
    inNav: false,
  },
];

export const groupById = new Map(groups.map((g) => [g.id, g]));

export const DIAS_DE_PRUEBA = 10;

/** Cómo se escribe en el sitio. */
export const PRUEBA_EN_TEXTO = `${DIAS_DE_PRUEBA} días`;

export type EntradaMenu = {
  label: string;
  href: string;
  sublinks?: { label: string; href: string }[];
};

export const menuPrincipal: EntradaMenu[] = [
  { label: "Soluciones", href: "/soluciones/" },
  {
    label: "Equipos",
    href: "/equipos/",
    sublinks: [
      { label: "Plumita Cuello de Cisne", href: "/equipos/plumita/" },
      { label: "Dispensador de mostrador", href: "/equipos/dispensador-de-mostrador/" },
      { label: "Dispensador de piso", href: "/equipos/dispensador-de-piso/" },
      { label: "Ultrafiltración", href: "/equipos/ultrafiltracion/" },
      { label: "Ósmosis inversa", href: "/equipos/osmosis-inversa/" },
      { label: "Ver todos los equipos →", href: "/equipos/" },
    ],
  },
  {
    label: "Fuentes de agua",
    href: "/fuentes-de-agua/",
    sublinks: [
      { label: "Fuente de agua", href: "/fuentes-de-agua/" },
      { label: "Fuente con ultrafiltración", href: "/fuentes-de-agua/con-ultrafiltracion/" },
      { label: "Mantenimiento y reparación", href: "/fuentes-de-agua/mantenimiento/" },
    ],
  },
  {
    label: "Planes",
    href: "/planes/",
    sublinks: [
      { label: "Planes y precios", href: "/planes/" },
      { label: "Calculadora de alquiler", href: "/planes/calculadora-alquiler/" },
      { label: "Calculadora de garrafones", href: "/planes/garrafones-vs-purificador/" },
    ],
  },
  { label: "Calidad", href: "/calidad/" },
  {
    label: "Blog",
    href: "/recursos/",
    sublinks: [
      { label: "Blog", href: "/recursos/" },
      { label: "Glosario", href: "/glosario/" },
    ],
  },
  {
    label: "Contacto",
    href: "/hidrotecnos/contacto/",
    sublinks: [
      { label: "Contacto", href: "/hidrotecnos/contacto/" },
      { label: "Cobertura", href: "/hidrotecnos/contacto/#cobertura" },
    ],
  },
];

export const footerNav: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Equipos",
    links: [
      { label: "Soluciones", href: "/soluciones/" },
      { label: "Plumita Cuello de Cisne", href: "/equipos/plumita/" },
      { label: "Dispensador de mostrador", href: "/equipos/dispensador-de-mostrador/" },
      { label: "Dispensador de piso", href: "/equipos/dispensador-de-piso/" },
      { label: "Ver todos los equipos", href: "/equipos/" },
    ],
  },
  {
    title: "Purificación",
    links: [
      { label: "Ultrafiltración", href: "/equipos/ultrafiltracion/" },
      { label: "Ósmosis inversa", href: "/equipos/osmosis-inversa/" },
      { label: "Calidad y laboratorio", href: "/calidad/" },
    ],
  },
  {
    title: "Fuentes de agua",
    links: [
      { label: "Fuente de agua", href: "/fuentes-de-agua/" },
      { label: "Fuente con ultrafiltración", href: "/fuentes-de-agua/con-ultrafiltracion/" },
      { label: "Mantenimiento y reparación", href: "/fuentes-de-agua/mantenimiento/" },
    ],
  },
  {
    title: "Planes y precios",
    links: [
      { label: "Planes", href: "/planes/" },
      { label: "Calculadora de garrafones", href: "/planes/garrafones-vs-purificador/" },
      { label: "Calculadora de alquiler", href: "/planes/calculadora-alquiler/" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Nosotros", href: "/hidrotecnos/" },
      { label: "Contacto", href: "/hidrotecnos/contacto/" },
      { label: "Blog", href: "/recursos/" },
      { label: "Glosario", href: "/glosario/" },
      { label: "Privacidad", href: "/privacidad/" },
    ],
  },
];

/** Enlace de WhatsApp con mensaje contextual opcional. */
export function whatsappHref(context?: string, source?: string): string {
  const base = `https://wa.me/${site.whatsapp}`;
  const parts: string[] = [];
  if (context) parts.push(context);
  if (source) parts.push(`(${source})`);
  if (parts.length === 0) return base;
  return `${base}?text=${encodeURIComponent(parts.join(" "))}`;
}

/** Enlace telefónico. */
export function telHref(): string {
  return `tel:${site.contact.phone}`;
}

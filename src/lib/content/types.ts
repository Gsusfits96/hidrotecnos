import type { GroupId } from "@/lib/site";
import type { Audience } from "@/lib/audiences";

/** Imagen asociada a un contenido. */
export type Media = {
  id: number;
  url: string;
  /** Texto alternativo. Puede venir vacío: ver `needsAlt`. */
  alt: string;
  width?: number;
  height?: number;
  mimeType?: string;
  /** GIF animado migrado: servirlo sin optimizar para conservar la animación. */
  animada?: boolean;
  /**
   * El WordPress actual tiene 135 de 212 archivos sin alt. Cuando falta, la
   * interfaz debe degradar de forma explícita (imagen decorativa) y quedar
   * listada para corrección, no inventar un texto.
   */
  needsAlt: boolean;
};

/** Un artículo o página, ya normalizado e independiente de su origen. */
export type ContentItem = {
  id: number;
  slug: string;
  title: string;
  /** Extracto en texto plano. */
  excerpt: string;
  /** Cuerpo en HTML, saneado y con los enlaces heredados ya reescritos. */
  html: string;
  /**
   * Índice de secciones del cuerpo, en orden.
   *
   * Se calcula al normalizar, cuando ya se sabe qué encabezados hay y qué
   * ancla lleva cada uno. La página lo usa para el índice de contenidos y para
   * nada más: no es contenido nuevo, es una vista del que ya existe.
   */
  indice: { id: string; texto: string }[];
  /**
   * Pares pregunta-respuesta que el propio cuerpo ya contiene.
   *
   * Se extraen de los encabezados que formulan una pregunta y del primer
   * párrafo que los sigue. Alimentan el schema `FAQPage` sin redactar nada
   * nuevo: si está vacío, no se emite.
   */
  faq: { pregunta: string; respuesta: string }[];
  /** Solo para artículos: grupo temático al que pertenece. */
  group?: GroupId;
  /** Solo para artículos: audiencia (hogar, oficina o transversal). */
  audience?: Audience;
  /** Fecha de publicación en ISO 8601. */
  date: string;
  modified: string;
  /** Ruta de la URL antigua, para trazabilidad y pruebas de redirección. */
  legacyPath: string;
  /** Ruta pública en la arquitectura nueva, siempre terminada en barra. */
  path: string;
  featured?: Media;
  /**
   * Enlaces internos del cuerpo, ya resueltos a rutas nuevas. Se usa para
   * construir el grafo de enlazado interno y para el bloque «seguir leyendo».
   */
  internalLinks: string[];
  /**
   * Defectos detectados al normalizar. Alimenta el informe de control de
   * calidad previo al lanzamiento, que es un entregable del proyecto.
   */
  issues: ContentIssue[];
};

/** Defectos conocidos del contenido heredado. */
export type ContentIssue =
  /** La API devolvió shortcodes de Divi sin renderizar: el cuerpo no sirve. */
  | "contenido-sin-renderizar"
  /** Shortcodes sueltos, eliminados del cuerpo. */
  | "shortcodes-residuales"
  /** Imagen destacada sin texto alternativo en el origen. */
  | "imagen-sin-alt"
  /** Alguna imagen del cuerpo venía sin texto alternativo. */
  | "imagen-de-cuerpo-sin-alt"
  /** Alguna imagen del cuerpo no se descargó al manifiesto local. */
  | "imagen-sin-descargar"
  /** El cuerpo no enlaza a ningún otro contenido. */
  | "sin-enlaces-internos"
  /** El cuerpo quedó vacío tras el saneado. */
  | "cuerpo-vacio"
  /** Otra URL heredada apunta a esta misma ruta. */
  | "ruta-fusionada";

/** Lo que un origen de contenido debe saber hacer. */
export interface ContentSource {
  readonly name: string;
  listPosts(): Promise<ContentItem[]>;
  listPages(): Promise<ContentItem[]>;
  getByPath(path: string): Promise<ContentItem | null>;
  listByGroup(group: GroupId): Promise<ContentItem[]>;
}

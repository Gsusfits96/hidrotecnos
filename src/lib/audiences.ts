import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Audiencia de cada artículo: hogar, oficina o transversal.
 *
 * El sitio del cliente ya está organizado así (tiene /hogar/ y /oficina/ como
 * páginas principales), pero los 78 artículos quedaron en un único saco. El
 * blog recupera esa división como un eje visible, que cruza el eje temático en
 * lugar de sustituirlo: un artículo sigue perteneciendo a «Servicio» o a
 * «Equipos», y además tiene audiencia.
 *
 * El criterio no es «quién podría leerlo» sino «para quién está escrito». Una
 * guía sobre cada cuánto cambiar el filtro sirve igual en una casa y en una
 * oficina; forzarla a un lado sería mentir sobre el contenido.
 *
 * La clasificación la produce `audit/clasifica_audiencia.py` y queda en
 * `content/audiences.json`, con el motivo de cada asignación. No se calcula en
 * tiempo de ejecución: es una decisión editorial, y debe poder revisarse.
 */

export type Audience = "hogar" | "oficina" | "ambos";

type AudiencesFile = {
  generado_desde: string;
  criterio: string;
  conteo: Record<string, number>;
  posts: Record<string, { audiencia: Audience; motivo: string; grupo: string | null }>;
};

let cache: AudiencesFile | null = null;

function load(): AudiencesFile {
  if (cache) return cache;
  try {
    const file = join(process.cwd(), "content", "audiences.json");
    cache = JSON.parse(readFileSync(file, "utf-8")) as AudiencesFile;
  } catch {
    cache = { generado_desde: "", criterio: "", conteo: {}, posts: {} };
  }
  return cache;
}

/** Audiencia de un artículo, por su slug. */
export function audienceForSlug(slug: string): Audience {
  return load().posts[slug]?.audiencia ?? "ambos";
}

/** Motivo declarado de la asignación, para poder auditarla. */
export function audienceReason(slug: string): string | null {
  return load().posts[slug]?.motivo ?? null;
}

export function audienceCounts(): Record<Audience, number> {
  const c = load().conteo;
  return {
    hogar: c.hogar ?? 0,
    oficina: c.oficina ?? 0,
    ambos: c.ambos ?? 0,
  };
}

export const AUDIENCE_LABEL: Record<Audience, string> = {
  hogar: "Hogar",
  oficina: "Oficina",
  ambos: "Hogar y oficina",
};

/**
 * Las dos ramas del blog.
 *
 * Cada una muestra lo suyo más lo transversal, y marca la diferencia: lo
 * exclusivo va primero y con etiqueta propia, para que se vea de un vistazo qué
 * es específico de cada caso y qué vale para los dos.
 */
export type AudienceBranch = {
  audiencia: Exclude<Audience, "ambos">;
  path: string;
  title: string;
  pregunta: string;
  intro: string;
  /** Qué distingue a este perfil, en tres puntos. */
  claves: { titulo: string; detalle: string }[];
};

export const branches: AudienceBranch[] = [
  {
    audiencia: "hogar",
    path: "/recursos/hogar/",
    title: "Para tu casa",
    pregunta: "¿Y si lo quiero para mi casa?",
    intro:
      "Agua purificada en la cocina, sin garrafones que cargar ni almacenar. Aquí está lo que solo tiene sentido en una casa, más las guías que sirven igual en casa que en la oficina.",
    claves: [
      {
        titulo: "Qué equipo cabe en tu cocina",
        detalle:
          "Mostrador o de piso: la diferencia práctica es el espacio que ocupa, no la calidad del agua.",
      },
      {
        titulo: "Si hay niños en casa",
        detalle:
          "Qué conviene mirar cuando el agua la beben niños, y por qué el sabor importa más de lo que parece.",
      },
      {
        titulo: "Cuánto cuesta de verdad",
        detalle:
          "La calculadora compara lo que gastas hoy en garrafones con la cuota del plan, con las operaciones a la vista.",
      },
    ],
  },
  {
    audiencia: "oficina",
    path: "/recursos/oficina/",
    title: "Para tu empresa",
    pregunta: "¿Y si es para la oficina o la planta?",
    intro:
      "Oficinas, escuelas, bodegas y plantas. Aquí está lo específico de un espacio donde beben muchas personas, más las guías que sirven igual en una empresa que en una casa.",
    claves: [
      {
        titulo: "Cuánta gente y qué caudal",
        detalle:
          "El criterio deja de ser el espacio disponible y pasa a ser la franja de mayor demanda.",
      },
      {
        titulo: "Cuánto consume tu equipo",
        detalle:
          "La calculadora estima los litros al día y en la hora punta, y qué capacidad hace falta.",
      },
      {
        titulo: "Qué pasa después de instalar",
        detalle:
          "Mantenimiento preventivo, cambio de filtros y reparación: el servicio pesa más que el equipo.",
      },
    ],
  },
];

export const branchByAudience = new Map(branches.map((b) => [b.audiencia, b]));

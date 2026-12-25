import indice from "../../content/aprobadas/indice.json";

export type PaginaAprobada = {
  slug: string;
  ruta: string;
  titulo: string;
  descripcion: string;
  /** Prefijo de la etiqueta de WhatsApp: (<etiqueta>-cabecera), (<etiqueta>-pie). */
  etiqueta: string;
  /** Si muestra la franja superior «Disfruta 10 días de prueba…». */
  franja: boolean;
  scripts: boolean;
  version: string;
};

export const paginasAprobadas = indice as PaginaAprobada[];

const porRuta = new Map(paginasAprobadas.map((p) => [p.ruta, p]));

/** Normaliza una ruta a la forma del índice: con barra inicial y final. */
function normaliza(ruta: string): string {
  let r = ruta.split(/[?#]/)[0] || "/";
  if (!r.startsWith("/")) r = `/${r}`;
  if (!r.endsWith("/")) r = `${r}/`;
  return r;
}

export function paginaAprobada(ruta: string): PaginaAprobada | undefined {
  return porRuta.get(normaliza(ruta));
}


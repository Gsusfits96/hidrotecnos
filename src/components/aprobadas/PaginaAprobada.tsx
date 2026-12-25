import type { Metadata } from "next";

import ConexionesAprobadas from "@/components/aprobadas/ConexionesAprobadas";
import { contenidoAprobado, type PaginaAprobada as Pagina } from "@/lib/aprobadas";
import { metadatosSociales } from "@/lib/seo";

export default function PaginaAprobada({ pagina }: { pagina: Pagina }) {
  const html = contenidoAprobado(pagina.slug);
  return (
    <>
      <link
        rel="stylesheet"
        href={`/aprobadas/${pagina.slug}.css?v=${pagina.version}`}
        precedence="aprobadas"
      />
      <div className={`pa pa-${pagina.slug}`}>
        <div className="pa-body">
          {/* suppressHydrationWarning: el HTML de las maquetas trae algún
              anidamiento que el navegador reacomoda al leerlo (p. ej. bloques
              dentro de <p>). El contenido es idéntico; sin esto React lo
              tiraría y lo volvería a pintar entero en el cliente. */}
          <div
            className="pa-main"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
        <ConexionesAprobadas slug={pagina.slug} scripts={pagina.scripts} version={pagina.version} />
      </div>
    </>
  );
}

export function metadatosAprobada(pagina: Pagina): Metadata {
  return {
    title: pagina.ruta === "/" ? { absolute: pagina.titulo } : pagina.titulo,
    description: pagina.descripcion,
    alternates: { canonical: pagina.ruta },
    ...metadatosSociales({
      titulo: pagina.titulo,
      descripcion: pagina.descripcion,
      ruta: pagina.ruta,
      tipo: "website",
    }),
  };
}

import type { Metadata } from "next";

import AudienceHub from "@/components/AudienceHub";
import { branchByAudience } from "@/lib/audiences";
import { truncate } from "@/lib/content/migration";
import { metadatosSociales } from "@/lib/seo";

const rama = branchByAudience.get("hogar")!;

export const metadata: Metadata = {
  title: rama.title,
  // Recortada: la entradilla de la rama pasa de 165 caracteres y los buscadores
  // la cortan. En la página se sigue viendo entera.
  description: truncate(rama.intro, 158),
  alternates: { canonical: rama.path },
  ...metadatosSociales({
    titulo: `${rama.title} · Hidrotecnos`,
    descripcion: truncate(rama.intro, 158),
    ruta: rama.path,
    tipo: "website",
  }),
};

/**
 * Rama de hogar del blog.
 *
 * Es una ruta estática y no un segmento dinámico a propósito: un `[audiencia]`
 * bajo /recursos/ capturaría también /recursos/{slug}/ de los artículos, y con
 * `dynamicParams` desactivado los dejaría en 404. Un segmento estático gana a
 * uno dinámico y no interfiere.
 */
export default function RamaHogarPage() {
  return <AudienceHub branch={rama} />;
}

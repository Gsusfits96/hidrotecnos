import type { Metadata } from "next";

import AudienceHub from "@/components/AudienceHub";
import { branchByAudience } from "@/lib/audiences";
import { truncate } from "@/lib/content/migration";
import { metadatosSociales } from "@/lib/seo";

const rama = branchByAudience.get("oficina")!;

export const metadata: Metadata = {
  title: rama.title,
  // Recortada por la misma razón que en la rama de hogar: la entradilla pasa de
  // los 165 caracteres que muestran los buscadores.
  description: truncate(rama.intro, 158),
  alternates: { canonical: rama.path },
  ...metadatosSociales({
    titulo: `${rama.title} · Hidrotecnos`,
    descripcion: truncate(rama.intro, 158),
    ruta: rama.path,
    tipo: "website",
  }),
};

/** Rama de oficina del blog. Ver la nota de la rama de hogar sobre la ruta. */
export default function RamaOficinaPage() {
  return <AudienceHub branch={rama} />;
}

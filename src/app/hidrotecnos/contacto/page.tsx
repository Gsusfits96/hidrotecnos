import type { Metadata } from "next";

import PaginaAprobada, { metadatosAprobada } from "@/components/aprobadas/PaginaAprobada";
import { paginaAprobada } from "@/lib/aprobadas";

const pagina = paginaAprobada("/hidrotecnos/contacto/")!;

export const metadata: Metadata = metadatosAprobada(pagina);

export default function Page() {
  return <PaginaAprobada pagina={pagina} />;
}

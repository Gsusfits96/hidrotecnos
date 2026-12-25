import type { Metadata } from "next";

import PaginaAprobada, { metadatosAprobada } from "@/components/aprobadas/PaginaAprobada";
import { paginaAprobada } from "@/lib/aprobadas";

const pagina = paginaAprobada("/equipos/osmosis-inversa/")!;

export const metadata: Metadata = metadatosAprobada(pagina);

export default function Page() {
  return <PaginaAprobada pagina={pagina} />;
}

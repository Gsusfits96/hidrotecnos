import type { MetadataRoute } from "next";

import { paginasAprobadas } from "@/lib/aprobadas-indice";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const aprobadas: MetadataRoute.Sitemap = paginasAprobadas.map((p) => {
    const partes = p.ruta.split("/").filter(Boolean).length;
    return {
      url: `${site.url}${p.ruta}`,
      changeFrequency: partes === 0 ? "weekly" : "monthly",
      priority: partes === 0 ? 1 : partes === 1 ? 0.9 : 0.7,
    };
  });

  return [
    ...aprobadas,
    { url: `${site.url}/glosario/`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/privacidad/`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Breadcrumbs from "@/components/Breadcrumbs";
import { Encabezado } from "@/components/Encabezado";
import JsonLd from "@/components/JsonLd";
import Seccion from "@/components/Seccion";
import CalculadoraCapacidad from "@/components/calculators/CalculadoraCapacidad";
import CalculadoraGarrafon from "@/components/calculators/CalculadoraGarrafon";
import { herramientaPorSlug, herramientas } from "@/lib/curated";
import { metadatosSociales } from "@/lib/seo";
import { site } from "@/lib/site";

type Params = { params: Promise<{ calc: string }> };

export function generateStaticParams() {
  return herramientas.map((h) => ({ calc: h.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { calc } = await params;
  const h = herramientaPorSlug.get(calc);
  if (!h) return {};
  return {
    title: h.title,
    description: h.resumen,
    alternates: { canonical: h.path },
    ...metadatosSociales({
      titulo: `${h.title} · Hidrotecnos`,
      descripcion: h.resumen,
      ruta: h.path,
      // Una calculadora es una herramienta, no una página informativa.
      tipo: "website",
    }),
  };
}

/**
 * Cada calculadora se declara aquí, no en el módulo de datos, para que el
 * componente de interfaz no acabe importado desde donde solo debería haber
 * texto.
 */
const COMPONENTES: Record<string, () => React.ReactElement> = {
  "garrafon-vs-purificador": () => <CalculadoraGarrafon />,
  "capacidad-oficina": () => <CalculadoraCapacidad />,
};

/** Texto de contexto distinto por herramienta, para no dejar el título solo. */
const CONTEXTO: Record<string, string> = {
  "garrafon-vs-purificador":
    "Escribe lo que pagas hoy y, si la tienes, la cuota del plan. La comparación se recalcula al instante y puedes ver las operaciones que la producen.",
  "capacidad-oficina":
    "Los valores iniciales son suposiciones razonables, no datos tuyos. Cámbialos por los de tu espacio: cuanto más reales sean, más útil es el resultado.",
};

export default async function CalculadoraPage({ params }: Params) {
  const { calc } = await params;
  const h = herramientaPorSlug.get(calc);
  if (!h) notFound();

  const Componente = COMPONENTES[h.slug];

  return (
    <Seccion>
      <Breadcrumbs
        items={[
          { label: "Recursos", href: "/recursos/" },
          { label: "Calculadoras", href: "/recursos/calculadoras/" },
          { label: h.title, href: h.path },
        ]}
      />

      <Encabezado
        nivel={1}
        antetitulo={h.pregunta}
        titulo={h.title}
        entrada={CONTEXTO[h.slug]}
        className="mt-5"
      />

      <div className="mt-10">
        {Componente ? <Componente /> : null}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: h.title,
          description: h.resumen,
          url: `${site.url}${h.path}`,
          applicationCategory: "UtilityApplication",
          operatingSystem: "Web",
          inLanguage: "es-PA",
          // Sin costo y sin registro: no es un producto, es una herramienta.
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
        }}
      />
    </Seccion>
  );
}

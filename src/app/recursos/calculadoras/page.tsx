import type { Metadata } from "next";

import Image from "next/image";

import Breadcrumbs from "@/components/Breadcrumbs";
import { Encabezado } from "@/components/Encabezado";
import JsonLd from "@/components/JsonLd";
import Seccion from "@/components/Seccion";
import { herramientas } from "@/lib/curated";
import { metadatosSociales } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Calculadoras",
  description:
    "Dos herramientas para decidir con números: cuánto gastas hoy en garrafones frente a un plan de purificador, y qué capacidad de equipo necesita tu espacio.",
  alternates: { canonical: "/recursos/calculadoras/" },
  ...metadatosSociales({
    titulo: "Calculadoras de agua y consumo · Hidrotecnos",
    descripcion:
      "Dos herramientas para decidir con números: garrafones frente a purificador, y qué capacidad de equipo necesita tu espacio.",
    ruta: "/recursos/calculadoras/",
    tipo: "website",
  }),
};

/**
 * Índice de herramientas.
 *
 * La ruta es más profunda que las demás (`/recursos/calculadoras/x/`) porque
 * las calculadoras no son artículos: no llevan la plantilla editorial y no
 * dependen del contenido migrado.
 */
/**
 * Foto de cada calculadora.
 *
 * Las dos son imágenes del propio cliente sobre el tema exacto de la
 * herramienta: botellones frente a purificador, y consumo de agua en una
 * oficina. Sin foto, las dos tarjetas eran bloques de texto idénticos y no
 * había forma de distinguirlas de un vistazo.
 */
const FOTO: Record<string, { src: string; alt: string; width: number; height: number }> = {
  "garrafon-vs-purificador": {
    src: "/images/botellones-o-dispensador-purificador-que-conviene-featured.webp",
    alt: "Botellones de agua junto a un dispensador purificador conectado a la red",
    width: 1536,
    height: 1024,
  },
  "capacidad-oficina": {
    src: "/images/como-calcular-el-consumo-de-agua-en-oficina-featured.webp",
    alt: "Personas en una oficina junto a una fuente de agua",
    width: 1536,
    height: 1024,
  },
};

export default function CalculadorasPage() {
  return (
    <Seccion>
      <Breadcrumbs
        items={[
          { label: "Recursos", href: "/recursos/" },
          { label: "Calculadoras", href: "/recursos/calculadoras/" },
        ]}
      />

      <Encabezado
        nivel={1}
        antetitulo="Herramientas"
        titulo="Calculadoras"
        entrada="Dos dudas que se repiten en cada consulta: si conviene seguir con garrafones, y qué equipo necesita un espacio con mucha gente. Las dos muestran el cálculo paso a paso, para que puedas revisar la fórmula en vez de creerla."
        className="mt-5"
      />

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {herramientas.map((h) => {
          const foto = FOTO[h.slug];
          return (
            <a
              key={h.path}
              href={h.path}
              className="tarjeta group flex flex-col overflow-hidden panel"
            >
              {foto && (
                <Image
                  src={foto.src}
                  alt={foto.alt}
                  width={foto.width}
                  height={foto.height}
                  sizes="(max-width: 768px) 92vw, 560px"
                  className="foto-zoom aspect-[16/9] w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-6">
                <p className="text-sm font-bold uppercase tracking-[1.5px] text-brand-700">
                  {h.pregunta}
                </p>
                <h2 className="mt-2 text-[20px] font-bold leading-snug text-brand-deep">
                  {h.title}
                </h2>
                <p className="mt-3 flex-1 leading-relaxed text-ink-muted">
                  {h.resumen}
                </p>
                <p className="mt-5 font-bold text-brand group-hover:text-brand-700">
                  Abrir la calculadora
                </p>
              </div>
            </a>
          );
        })}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Calculadoras",
          url: `${site.url}/recursos/calculadoras/`,
          inLanguage: "es-PA",
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: herramientas.map((h, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: h.title,
              url: `${site.url}${h.path}`,
            })),
          },
        }}
      />
    </Seccion>
  );
}

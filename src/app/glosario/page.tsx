/**
 * Glosario del agua y de los equipos.
 *
 * ## Por qué es una página y no un bloque del pie
 *
 * Veinte definiciones son unas mil palabras. Repetidas en el pie de las 119
 * páginas del sitio serían cien mil palabras de texto duplicado, y el pie
 * dejaría de ser navegación para convertirse en el bloque más largo de la
 * página. Lo que va en el pie es el enlace; el contenido vive aquí, donde se
 * puede enlazar término por término desde cualquier artículo.
 *
 * ## Qué se gana además de explicar
 *
 * Cada término es un ancla propia (`/glosario/#micra`), así que un artículo
 * puede citar la definición exacta en vez de repetirla. Y el conjunto se declara
 * como `DefinedTermSet`, que es lo que permite a un buscador o a un sistema de
 * respuesta citar «qué es una micra» con la fuente al lado.
 *
 * ## Lo que no hay
 *
 * Ni una cifra nueva. Las definiciones repiten lo que ya está publicado en las
 * fichas, en las etapas y en los planes. Si un término necesita un dato que el
 * sitio no sostiene, se deja fuera del glosario en vez de rellenarlo.
 */

import type { Metadata } from "next";

import Breadcrumbs from "@/components/Breadcrumbs";
import { Encabezado } from "@/components/Encabezado";
import { Icono } from "@/components/Iconos";
import JsonLd from "@/components/JsonLd";
import Seccion from "@/components/Seccion";
import { categorias, terminos, terminosDe } from "@/lib/glosario";
import { metadatosSociales, tituloSeo } from "@/lib/seo";
import { site } from "@/lib/site";

const RUTA = "/glosario/";

const TITULO = "Glosario del agua y de los equipos";

const DESCRIPCION =
  "Veinte términos del agua y de los equipos explicados en una frase: ósmosis inversa, ultrafiltración, micra, TDS, COPANIT, garrafón, ITBMS y más.";

export const metadata: Metadata = {
  title: { absolute: tituloSeo(TITULO) },
  description: DESCRIPCION,
  alternates: { canonical: RUTA },
  ...metadatosSociales({
    titulo: TITULO,
    descripcion: DESCRIPCION,
    ruta: RUTA,
    tipo: "website",
  }),
};

/** Icono de cada categoría: tecnología, calidad del agua y servicio. */
const ICONO_CATEGORIA: Record<string, "filtro" | "gota" | "llave"> = {
  tecnologia: "filtro",
  calidad: "gota",
  servicio: "llave",
};

export default function GlosarioPage() {
  return (
    <article>
      <Seccion>
      <Breadcrumbs
        items={[
          { label: "Recursos", href: "/recursos/" },
          { label: "Glosario", href: RUTA },
        ]}
      />

      <div className="mx-auto max-w-[62rem]">
        <Encabezado
          nivel={1}
          antetitulo="Glosario"
          titulo={TITULO}
          entrada="Los términos que aparecen en esta web y en una conversación con un técnico, explicados en una frase. Sin siglas sin abrir y sin dar por sabido lo que no lo es."
          className="mt-5"
        />

        {/* Índice. Tres categorías, no veinte enlaces: quien llega sin saber el
            nombre del término busca por tema, no por letra. */}
        <nav aria-label="Categorías del glosario" className="mt-8">
          <ul className="flex flex-wrap gap-3">
            {categorias.map((categoria) => (
              <li key={categoria.id}>
                <a
                  href={`#${categoria.id}`}
                  className="toque-lista rounded-full border border-line bg-surface px-5 text-[15px] font-bold text-brand-deep transition-colors hover:border-brand-200 hover:bg-brand-50"
                >
                  {categoria.titulo}
                  <span className="ml-2 font-normal text-ink-subtle">
                    {terminosDe(categoria.id).length}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {categorias.map((categoria) => (
          <section
            key={categoria.id}
            id={categoria.id}
            aria-labelledby={`${categoria.id}-titulo`}
            className="mt-6 scroll-mt-28"
          >
            <span className="mt-5 flex items-center justify-center gap-3 sm:justify-start">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-deep">
                <Icono nombre={ICONO_CATEGORIA[categoria.id]} className="h-5 w-5" />
              </span>
              <h2
                id={`${categoria.id}-titulo`}
                className="text-[36px] font-bold leading-[1.1] tracking-[-0.02em] text-brand-deep md:text-[56px]"
              >
                {categoria.titulo}
              </h2>
            </span>
            <p className="mx-auto mt-2 max-w-[56ch] text-center leading-relaxed text-ink-muted">
              {categoria.entrada}
            </p>

            <dl className="mt-5 grid gap-4 md:grid-cols-2">
              {terminosDe(categoria.id).map((termino) => (
                <div
                  key={termino.slug}
                  className="panel flex flex-col items-center p-5 text-center"
                >
                  <dt
                    id={termino.slug}
                    className="scroll-mt-28 text-[19px] font-black leading-snug text-brand-deep"
                  >
                    {termino.termino}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {termino.definicion}
                  </dd>
                  {termino.enlace && (
                    <dd className="mt-3 text-sm">
                      <a
                        href={termino.enlace.href}
                        className="link-inline toque-lista font-bold"
                      >
                        {termino.enlace.label}
                      </a>
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </section>
        ))}

        <section className="mt-6 panel-tinte p-6 md:p-7">
          <h2 className="text-[22px] font-bold text-brand-deep">
            ¿Falta un término?
          </h2>
          <p className="mt-2 max-w-[58ch] leading-relaxed text-ink-muted">
            Si una palabra de esta web o de tu cotización no está aquí, dínosla y
            la añadimos con su definición. Un término que nadie entiende es un
            término que no sirve.
          </p>
          <p className="mt-4">
            <a
              href="/hidrotecnos/contacto/"
              className="link-inline toque-lista font-bold"
            >
              Escribir para proponer un término
            </a>
          </p>
        </section>
      </div>
      </Seccion>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          "@id": `${site.url}${RUTA}`,
          name: TITULO,
          description: DESCRIPCION,
          inLanguage: "es-PA",
          url: `${site.url}${RUTA}`,
          hasDefinedTerm: terminos.map((termino) => ({
            "@type": "DefinedTerm",
            name: termino.termino,
            description: termino.definicion,
            url: `${site.url}${RUTA}#${termino.slug}`,
            inDefinedTermSet: `${site.url}${RUTA}`,
          })),
        }}
      />
    </article>
  );
}

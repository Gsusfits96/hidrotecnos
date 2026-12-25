import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import ArticleCard from "@/components/ArticleCard";
import { Encabezado } from "@/components/Encabezado";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactBlock from "@/components/ContactBlock";
import IndiceArticulo from "@/components/IndiceArticulo";
import Seccion from "@/components/Seccion";
import JsonLd from "@/components/JsonLd";
import { getAllPaths, getByPath, getRelated } from "@/lib/content";
import { MINIMO_FAQ } from "@/lib/content/migration";
import type { ContentItem } from "@/lib/content";
import { curatedByPath } from "@/lib/curated";
import { groupById, site } from "@/lib/site";
import { htmlToText, truncate } from "@/lib/content/migration";
import { rutaParaContenido } from "@/lib/leads";
import { IMAGEN_SOCIAL, metadatosSociales, tituloSeo } from "@/lib/seo";
import PaginaAprobada, { metadatosAprobada } from "@/components/aprobadas/PaginaAprobada";
import { paginaAprobada, paginasAprobadas } from "@/lib/aprobadas";
import rediseno from "../../../../content/aprobadas.config.json";

/**
 * Detalle: artículo heredado de WordPress, página institucional o página nueva
 * curada. Una sola ruta sirve los tres casos, así que la resolución tiene tres
 * escalones y el último es 404.
 */

type Params = { params: Promise<{ group: string; slug: string }> };

export async function generateStaticParams() {
  const paths = await getAllPaths();
  const fromContent = paths
    .filter((p) => p.split("/").filter(Boolean).length === 2)
    .map((p) => {
      const [, group, slug] = p.split("/");
      return { group, slug };
    });

  const fromCurated = [...curatedByPath.keys()].map((p) => {
    const [, group, slug] = p.split("/");
    return { group, slug };
  });

  // Páginas aprobadas de dos tramos (guías del blog, equipos, fuentes…).
  const fromAprobadas = paginasAprobadas
    .map((p) => p.ruta.split("/").filter(Boolean))
    .filter((partes) => partes.length === 2)
    .map(([group, slug]) => ({ group, slug }));

  // Lo que ahora redirige (guías unidas o borradas) no se genera: lo atiende
  // la redirección 301 de next.config.ts.
  const redirigidas = new Set(rediseno.redirecciones.map((r) => r.source));

  const seen = new Set<string>();
  return [...fromAprobadas, ...fromContent, ...fromCurated].filter((p) => {
    if (redirigidas.has(`/${p.group}/${p.slug}/`)) return false;
    const key = `${p.group}/${p.slug}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { group, slug } = await params;
  const path = `/${group}/${slug}/`;
  const aprobada = paginaAprobada(path);
  if (aprobada) return metadatosAprobada(aprobada);

  const item = await getByPath(path);
  if (item) {
    const description = item.excerpt
      ? truncate(item.excerpt, 158)
      : truncate(htmlToText(item.html), 158);
    return {
      // `absolute` se salta la plantilla del layout: el título ya viene medido
      // y, si no cabe con la marca, viene sin ella. Ver src/lib/seo.ts.
      title: { absolute: tituloSeo(item.title) },
      description,
      alternates: { canonical: item.path },
      // La imagen destacada del propio artículo es mejor tarjeta que la
      // genérica de marca: quien ve el enlace reconoce de qué va el artículo
      // antes de leer el titular.
      ...metadatosSociales({
        titulo: item.title,
        descripcion: description,
        ruta: item.path,
        tipo: "article",
        publicado: item.date,
        modificado: item.modified,
        imagen: item.featured
          ? {
              url: item.featured.url,
              alt: item.featured.alt || item.title,
              width: item.featured.width,
              height: item.featured.height,
            }
          : undefined,
      }),
    };
  }

  const curated = curatedByPath.get(path);
  if (curated) {
    const descripcion = truncate(curated.intro, 158);
    return {
      title: { absolute: tituloSeo(curated.title) },
      description: descripcion,
      alternates: { canonical: curated.path },
      ...metadatosSociales({
        titulo: curated.title,
        descripcion,
        ruta: curated.path,
        // Las páginas curadas son páginas comerciales o explicativas, no
        // artículos con fecha: `website` es el tipo que les corresponde.
        tipo: "website",
      }),
    };
  }

  return {};
}

/**
 * Schema FAQPage construido con las preguntas que el artículo ya responde.
 *
 * No se inventa ninguna: `item.faq` sale de los encabezados que formulan una
 * pregunta y del párrafo que los sigue. Si hay menos de dos, no se emite: un
 * FAQPage con una sola entrada no aporta y ensucia el marcado.
 *
 * Sobre los resultados enriquecidos: Google restringió los fragmentos de FAQ a
 * sitios de gobierno y salud en agosto de 2023, así que esto no va a producir un
 * desplegable en la búsqueda. Se emite porque es la forma estándar de declarar
 * qué preguntas responde la página, y es lo que leen los motores de respuesta
 * generativa al citar. El marcado es correcto porque las preguntas están en el
 * texto visible, que es la condición que Google exige.
 */
function FaqSchema({ item }: { item: ContentItem }) {
  if (item.faq.length < MINIMO_FAQ) return null;

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        inLanguage: "es-PA",
        mainEntity: item.faq.map((par) => ({
          "@type": "Question",
          name: par.pregunta,
          acceptedAnswer: { "@type": "Answer", text: par.respuesta },
        })),
      }}
    />
  );
}

function ArticleSchema({ item }: { item: ContentItem }) {
  const group = item.group ? groupById.get(item.group) : undefined;

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: truncate(item.title, 110),
        description: truncate(item.excerpt || htmlToText(item.html), 300),
        url: `${site.url}${item.path}`,
        datePublished: item.date,
        dateModified: item.modified,
        inLanguage: "es-PA",
        // El autor apunta a la página que explica quién responde del contenido.
        // Sin ese enlace, el schema dice «Hidrotecnos» y no hay forma de
        // comprobarlo: una entidad sin URL es una afirmación sin respaldo.
        author: {
          "@type": "Organization",
          "@id": `${site.url}/#organizacion`,
          name: site.name,
          url: `${site.url}/hidrotecnos/equipo/`,
        },
        publisher: {
          "@type": "Organization",
          name: site.legalName,
          url: site.url,
          "@id": `${site.url}/#organizacion`,
          /**
           * Google pide el logo del editor en `Article`. Sin él, el artículo es
           * válido pero no puede mostrar la marca junto al resultado.
           */
          logo: {
            "@type": "ImageObject",
            url: `${site.url}/images/Hidrotecnos-logo-blue.svg`,
          },
        },
        ...(group ? { articleSection: group.label } : {}),
        /**
         * La imagen del artículo, con URL absoluta.
         *
         * Antes se emitía la ruta relativa (`/images/…`). Google exige URLs
         * absolutas en los datos estructurados: una ruta relativa no se puede
         * resolver sin saber el dominio, y el artículo queda sin imagen válida
         * aunque en pantalla se vea.
         *
         * Se declara como ImageObject con dimensiones, que es la forma que
         * Google documenta y la que evita que tenga que descargarla para
         * saber si le sirve.
         */
        /**
         * `image` es obligatorio en Article para Google.
         *
         * Si el artículo tiene imagen destacada se usa esa; si no, se cae a la
         * imagen social de la marca. No es un adorno: sin `image` el artículo
         * incumple el requisito y pierde el resultado enriquecido. Pasa en
         * `/soluciones/hogar/`, que no tiene destacada.
         */
        image: {
          "@type": "ImageObject",
          url: item.featured
            ? item.featured.url.startsWith("http")
              ? item.featured.url
              : `${site.url}${item.featured.url}`
            : `${site.url}${IMAGEN_SOCIAL.url}`,
          ...(item.featured?.width && item.featured?.height
            ? { width: item.featured.width, height: item.featured.height }
            : item.featured
              ? {}
              : { width: IMAGEN_SOCIAL.width, height: IMAGEN_SOCIAL.height }),
        },
        mainEntityOfPage: { "@type": "WebPage", "@id": `${site.url}${item.path}` },
      }}
    />
  );
}

export default async function DetailPage({ params }: Params) {
  const { group: groupId, slug } = await params;
  const path = `/${groupId}/${slug}/`;
  const aprobada = paginaAprobada(path);
  if (aprobada) return <PaginaAprobada pagina={aprobada} />;

  const group = groupById.get(groupId as never);

  const item = await getByPath(path);
  if (item) {
    const isArticle = item.group !== undefined;
    const related = isArticle ? await getRelated(item, 4) : [];

    /*
     * Tiempo de lectura.
     *
     * Se calcula sobre el texto del cuerpo, no sobre el HTML: las etiquetas
     * sumarían palabras que nadie lee. 200 palabras por minuto es el ritmo
     * habitual de lectura en pantalla; redondeado hacia arriba y con un mínimo
     * de un minuto, porque «0 min» no informa de nada.
     */
    const palabras = item.html
      .replace(/<[^>]+>/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
    const minutosDeLectura = Math.max(1, Math.round(palabras / 200));

    return (
      <article>
        {/* La columna de lectura va centrada.

            Antes el artículo era una columna de ~690 px pegada al borde
            izquierdo de un contenedor de 1.296 px: a 1.440 de ancho quedaban
            unos 600 px de blanco a la derecha y la página se veía a medio
            llenar. El texto no debe pasar de 75 caracteres por línea, pero eso
            no obliga a que quede arrimado a un lado: se limita el ancho y se
            centra. «Seguir leyendo» y el bloque de contacto quedan fuera, a todo
            el ancho, porque son rejillas y no prosa. */}
        <Seccion ancho="angosto">
        <Breadcrumbs
          items={[
            ...(group ? [{ label: group.label, href: group.href }] : []),
            { label: item.title, href: item.path },
          ]}
        />

        <Encabezado
          nivel={1}
          antetitulo={group?.label}
          titulo={item.title}
          className="mt-5"
        />

          {/*
           * Fila de datos del artículo: tiempo de lectura y fecha.
           *
           * Va debajo del titular y antes de la foto, que es donde el lector
           * decide si sigue. Antes la fecha iba sola en un párrafo suelto y no
           * había ninguna señal del largo del texto: quien llegaba desde una
           * búsqueda no sabía si eran dos pantallas o veinte.
           *
           * La fecha se formatea en el servidor, con zona fija: si se calculara
           * en el navegador, el HTML del servidor y el del cliente podrían
           * diferir y React avisaría de un desajuste de hidratación.
           */}
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-subtle">
          <span>{minutosDeLectura} min de lectura</span>
          <span aria-hidden="true">·</span>
          <span>
            Actualizado el{" "}
            <time dateTime={item.modified}>
              {new Intl.DateTimeFormat("es-PA", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              }).format(new Date(item.modified))}
            </time>
          </span>
        </p>

        {item.featured && (
          <figure className="mt-7 overflow-hidden rounded-[16px] border border-[#E3E6EA]">
            {/* Las imágenes del contenido viven en public/images/, así que
                next/image las optimiza: sirve AVIF o WebP según lo que acepte
                el navegador, en el tamaño que necesita, y no hace ninguna
                petición al WordPress del cliente.

                Si una imagen no llegó al manifiesto local se cae a <img>, para
                que el sitio no falle por una referencia suelta. */}
            {item.featured.url.startsWith("/") ? (
              <Image
                src={item.featured.url}
                alt={item.featured.needsAlt ? "" : item.featured.alt}
                width={item.featured.width ?? 1200}
                height={item.featured.height ?? 675}
                unoptimized={item.featured.animada === true}
                className="foto-zoom aspect-[16/9] w-full object-cover"
                sizes="(max-width: 768px) 92vw, 736px"
                priority
              />
            ) : (
              <img
                src={item.featured.url}
                alt={item.featured.needsAlt ? "" : item.featured.alt}
                width={item.featured.width}
                height={item.featured.height}
                /* Es la imagen destacada, la primera del artículo: se pide ya,
                   porque es el candidato a LCP de una página de contenido. */
                fetchPriority="high"
                decoding="async"
                className="foto-zoom aspect-[16/9] w-full object-cover"
              />
            )}
          </figure>
        )}

        <IndiceArticulo indice={item.indice} />

        <div
          className="prose-editorial measure mt-6"
          // Contenido saneado en la capa de contenido: se eliminan scripts,
          // manejadores en línea y esquemas javascript:, se reescriben los
          // enlaces heredados a las rutas nuevas y se descartan los cuerpos que
          // la API devolvió como shortcodes sin renderizar.
          dangerouslySetInnerHTML={{ __html: item.html }}
        />

        {/* Si el cuerpo se descartó por llegar inservible desde la API, se dice
            en vez de dejar la página muda. La página /oficina/ es el caso: su
            contenido llegó como 128 shortcodes de Divi en crudo. */}
        {item.html.trim().length === 0 && (
          <div className="measure mt-6 panel-tinte p-6">
            <h2 className="text-lg font-bold">Contenido en reescritura</h2>
            <p className="mt-2 text-ink-muted">
              Esta página existía en el sitio anterior, pero su contenido no se
              pudo recuperar de forma utilizable: el editor con el que se había
              construido entrega el texto sin procesar a través de la interfaz de
              datos. Se está reescribiendo, y mientras tanto te atendemos con
              gusto por los canales de contacto.
            </p>
            <p className="mt-4">
              <a href="/hidrotecnos/contacto/" className="link-inline font-bold">
                Hablar con un asesor
              </a>
            </p>
          </div>
        )}

        </Seccion>

        {related.length > 0 && (
          <Seccion tinte>
            <Encabezado titulo="Seguir leyendo" />
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {related.map((rel) => (
                <ArticleCard key={rel.path} item={rel} />
              ))}
            </div>
          </Seccion>
        )}

        {/* Cierre con el formulario que corresponde al grupo de esta página:
            hogar, empresa o mantenimiento. */}
        <ContactBlock ruta={rutaParaContenido(item.path)} contexto={item.title} />

        <ArticleSchema item={item} />
        <FaqSchema item={item} />
      </article>
    );
  }

  const curated = curatedByPath.get(path);
  if (curated) {
    return (
      <article>
        <Seccion ancho="angosto">
        <Breadcrumbs
          items={[
            { label: curated.group.charAt(0).toUpperCase() + curated.group.slice(1), href: `/${curated.group}/` },
            { label: curated.title, href: curated.path },
          ]}
        />

        <Encabezado
          nivel={1}
          titulo={curated.title}
          entrada={curated.intro}
          className="mt-5"
        />

        <div className="mt-10 space-y-10">
          {curated.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-[26px] font-bold leading-tight text-brand-deep">
                {section.heading}
              </h2>
              {section.body.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="mt-4 leading-relaxed text-ink-muted"
                >
                  {paragraph}
                </p>
              ))}
              {section.list && (
                <ul className="mt-4 space-y-2">
                  {section.list.map((entry) => (
                    <li key={entry} className="flex gap-3 text-ink-muted">
                      <span
                        aria-hidden="true"
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
                      />
                      <span>{entry}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Tabla comparativa. Se envuelve para que en móvil se pueda
                  desplazar en lugar de romper el diseño. */}
              {section.tabla && (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <caption className="sr-only">{section.heading}</caption>
                    <thead>
                      <tr>
                        {section.tabla.encabezados.map((encabezado, i) => (
                          <th
                            key={encabezado || `col-${i}`}
                            scope="col"
                            className="border border-line bg-surface-alt px-3 py-2 text-start font-bold text-brand-deep"
                          >
                            {encabezado}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.tabla.filas.map((fila, i) => (
                        <tr key={i}>
                          {fila.map((celda, j) =>
                            j === 0 ? (
                              <th
                                key={j}
                                scope="row"
                                className="border border-line bg-surface-alt px-3 py-2 text-start font-bold text-ink"
                              >
                                {celda}
                              </th>
                            ) : (
                              <td
                                key={j}
                                className="border border-line px-3 py-2 text-ink-muted"
                              >
                                {celda}
                              </td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>

        {curated.related && curated.related.length > 0 && (
          <section className="mt-10 panel-tinte p-6">
            <h2 className="text-[20px] font-bold text-brand-deep">
              Sigue por aquí
            </h2>
            <ul className="mt-4 space-y-0.5">
              {curated.related.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="toque-lista link-inline font-bold">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        </Seccion>

        <ContactBlock
          ruta={rutaParaContenido(curated.path)}
          contexto={curated.title}
        />

        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: curated.title,
            description: truncate(curated.intro, 300),
            url: `${site.url}${curated.path}`,
            inLanguage: "es-PA",
            isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
          }}
        />
      </article>
    );
  }

  notFound();
}

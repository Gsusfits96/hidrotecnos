import ArticleCard from "@/components/ArticleCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Encabezado } from "@/components/Encabezado";
import { IconoEnCirculo } from "@/components/Iconos";
import JsonLd from "@/components/JsonLd";
import RamaArticulos from "@/components/RamaArticulos";
import Seccion from "@/components/Seccion";
import TrackedContact from "@/components/TrackedContact";
import { getByAudience } from "@/lib/content";
import { AUDIENCE_LABEL, branchByAudience, type AudienceBranch } from "@/lib/audiences";
import { site, whatsappHref } from "@/lib/site";

/**
 * Rama del blog por audiencia.
 *
 * Muestra dos bloques separados a propósito: primero lo que solo tiene sentido
 * para ese perfil, después lo transversal. Si se mezclaran, la división no
 * serviría de nada: quien entra a «Para tu casa» quiere saber qué es distinto
 * en su caso, no una lista de 45 artículos ordenados por fecha.
 *
 * El componente lo comparten las dos ramas. Cambia el contenido, no la
 * estructura, así que las dos páginas no pueden divergir con el tiempo.
 */
/**
 * Icono de cada clave de la rama, por posición.
 *
 * Las tres claves son las mismas preguntas en las dos ramas (qué agua, cuánta
 * gente, dónde), así que el icono va fijo: agua, personas, lugar. Es el ancla
 * visual que saca la ficha del documento.
 */
const ICONOS_RAMA = ["gota", "equipo", "mapa"] as const;

export default async function AudienceHub({
  branch,
}: {
  branch: AudienceBranch;
}) {
  const { propias, comunes } = await getByAudience(branch.audiencia);
  const otra = branch.audiencia === "hogar" ? "oficina" : "hogar";
  const otraRama = branchByAudience.get(otra)!;

  /**
   * La imagen destacada, en la forma mínima que necesita el componente de
   * cliente. Cuando el origen no trae descripción, se marca como decorativa en
   * lugar de inventar un texto: el título va justo debajo.
   */
  function imagenDe(item: (typeof propias)[number]) {
    const m = item.featured;
    if (!m?.url.startsWith("/")) return undefined;
    return {
      src: m.url,
      alt: m.needsAlt ? "" : m.alt,
      width: m.width ?? 1200,
      height: m.height ?? 675,
    };
  }

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${branch.title} · ${site.name}`,
    description: branch.intro,
    url: `${site.url}${branch.path}`,
    inLanguage: "es-PA",
    isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: propias.length + comunes.length,
      itemListElement: [...propias, ...comunes].map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.title,
        url: `${site.url}${item.path}`,
      })),
    },
  };

  return (
    <>
      <Seccion>
      <Breadcrumbs
        items={[
          { label: "Recursos", href: "/recursos/" },
          { label: branch.title, href: branch.path },
        ]}
      />

      <Encabezado
        nivel={1}
        antetitulo={branch.pregunta}
        titulo={branch.title}
        entrada={branch.intro}
        className="mt-5"
      />

      {/* Las tres claves del perfil. Sirven de mapa antes de la lista. */}
      <dl className="mt-10 grid gap-6 md:grid-cols-3">
        {branch.claves.map((clave, indice) => (
          <div
            key={clave.titulo}
            className="panel panel-degradado flex flex-col items-center p-6 text-center"
          >
            <IconoEnCirculo
              nombre={ICONOS_RAMA[indice] ?? "gota"}
            />
            <dt className="mt-4 text-[18px] font-black leading-snug text-brand-deep">
              {clave.titulo}
            </dt>
            <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">
              {clave.detalle}
            </dd>
          </div>
        ))}
      </dl>

      {/* Cambio de rama, visible y arriba: la división se tiene que poder
          recorrer en un clic, no descubrir por casualidad. */}
      <nav
        aria-label="Cambiar de audiencia"
        className="mt-6 flex flex-wrap items-center gap-4 panel p-5"
      >
        <p className="font-bold text-ink">
          ¿Buscas algo para {otra === "hogar" ? "tu casa" : "tu empresa"}?
        </p>
        <a
          href={otraRama.path}
          className="inline-block rounded-[12px] border border-brand-deep/50 px-5 py-2.5 font-bold text-brand-deep transition-colors hover:bg-brand-50"
        >
          Ir a «{otraRama.title}»
        </a>
      </nav>

      {/* Los artículos, con buscador y por tandas.
          Antes eran dos rejillas seguidas de 45 y 72 tarjetas: 2.978 palabras
          en la rama de empresa y cero elementos interactivos, las dos peores
          páginas del sitio. La separación por perfil se mantiene (es lo que
          hace útil la rama); lo que se quita es la pared. */}
      </Seccion>

      <Seccion tinte>
      <RamaArticulos
        propias={propias.map((i) => ({
          path: i.path,
          title: i.title,
          excerpt: i.excerpt,
          imagen: imagenDe(i),
        }))}
        comunes={comunes.map((i) => ({
          path: i.path,
          title: i.title,
          excerpt: i.excerpt,
          imagen: imagenDe(i),
        }))}
        etiquetaPerfil={branch.audiencia === "hogar" ? "tu casa" : "tu empresa"}
      />

      <div className="mt-12 panel p-6 md:p-10">
        <Encabezado
          titulo="¿Te ayudamos a decidir por tu caso concreto?"
          entrada="Cuéntanos cuántas personas van a usarlo y cómo es el espacio. Te decimos qué equipo encaja, sin compromiso."
        />
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <TrackedContact
            channel="whatsapp"
            location={`rama-${branch.audiencia}`}
            context={branch.title}
            href={whatsappHref(
              `Hola, quiero asesoría${branch.audiencia === "hogar" ? " para mi casa" : " para mi empresa"}.`,
              `rama-${branch.audiencia}`,
            )}
            className="boton-accion"
          >
            Escribir por WhatsApp
          </TrackedContact>
          <a
            href={branch.audiencia === "hogar" ? "/soluciones/hogar/" : "/soluciones/oficina/"}
            className="boton-secundario"
          >
            Ver la solución completa
          </a>
        </div>
      </div>

      <p className="mt-8 text-sm text-ink-subtle">
        {AUDIENCE_LABEL.ambos} son los artículos que aparecen en las dos ramas.
      </p>
      </Seccion>

      <JsonLd data={schema} />
    </>
  );
}

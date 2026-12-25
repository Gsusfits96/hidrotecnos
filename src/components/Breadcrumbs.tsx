import { site } from "@/lib/site";

/**
 * Migas de pan, con datos estructurados BreadcrumbList.
 *
 * El sitio actual no tiene migas. Con 78 artículos enterrados en una sola
 * categoría, no hay forma de saber en qué parte del sitio se está ni de dónde
 * viene la página.
 */
export type Crumb = { label: string; href: string };

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: "Inicio", href: "/" }, ...items];

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: `${site.url}${crumb.href}`,
    })),
  };

  return (
    <>
      <nav aria-label="Ruta de navegación" className="mb-6">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-subtle">
          {all.map((crumb, index) => {
            const isLast = index === all.length - 1;
            return (
              <li key={crumb.href} className="flex items-center gap-2">
                {isLast ? (
                  <span aria-current="page" className="font-bold text-ink-muted">
                    {crumb.label}
                  </span>
                ) : (
                  <>
                    <a href={crumb.href} className="toque hover:text-brand-deep">
                      {crumb.label}
                    </a>
                    <span aria-hidden="true">/</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  );
}

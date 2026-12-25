import Image from "next/image";

import type { ContentItem } from "@/lib/content";
import { AUDIENCE_LABEL, type Audience } from "@/lib/audiences";
import { groupById } from "@/lib/site";

/**
 * Tarjeta de artículo o página.
 *
 * Muestra el grupo temático y, cuando corresponde, la audiencia. Los dos ejes
 * conviven: un artículo sigue siendo de «Servicio» o de «Equipos», y además es
 * de hogar, de oficina o de los dos. Al lector le sirve saber las dos cosas
 * antes de decidir si entra.
 *
 * Nunca muestra la fecha como reclamo: el contenido es atemporal (guías de
 * mantenimiento, comparativas) y una fecha vieja visible resta sin aportar.
 */
export default function ArticleCard({
  item,
  showGroup = true,
  showAudience = true,
}: {
  item: ContentItem;
  showGroup?: boolean;
  showAudience?: boolean;
}) {
  const group = item.group ? groupById.get(item.group) : undefined;
  const local = item.featured?.url.startsWith("/") ? item.featured : undefined;
  const audience: Audience | undefined = item.audience;

  return (
    <article className="tarjeta group flex h-full flex-col overflow-hidden panel">
      {local && (
        <Image
          src={local.url}
          // La mayoría de las imágenes destacadas del origen sí traen
          // descripción y se usa tal cual. Cuando falta, se marca como
          // decorativa en lugar de inventar un texto: el título está justo
          // debajo.
          alt={local.needsAlt ? "" : local.alt}
          width={local.width ?? 1200}
          height={local.height ?? 675}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px"
          className="aspect-[16/9] w-full object-cover"
        />
      )}

      <div className="flex flex-1 flex-col p-6">
        {(showGroup && group) || (showAudience && audience) ? (
          <p className="mb-3 flex flex-wrap items-center gap-2">
            {showAudience && audience && (
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                  audience === "hogar"
                    ? "border-brand-200 bg-brand-50 text-brand-700"
                    : audience === "oficina"
                      ? "border-brand-deep/25 bg-brand-deep/5 text-brand-deep"
                      : "border-line text-ink-subtle"
                }`}
              >
                {AUDIENCE_LABEL[audience]}
              </span>
            )}
            {showGroup && group && (
              <span className="text-xs font-bold uppercase tracking-wide text-brand">
                {group.label}
              </span>
            )}
          </p>
        ) : null}

        <h3 className="text-lg font-bold leading-snug">
          <a href={item.path} className="text-brand-deep hover:text-brand-900">
            {item.title}
          </a>
        </h3>

        {item.excerpt && (
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
            {item.excerpt}
          </p>
        )}

        <p className="mt-4">
          <a
            href={item.path}
            className="text-sm font-bold text-brand hover:text-brand-700"
          >
            Leer más
            <span className="sr-only"> sobre {item.title}</span>
          </a>
        </p>
      </div>
    </article>
  );
}

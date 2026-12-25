import { Encabezado, FONDO_CLARO } from "@/components/Encabezado";
import { Icono } from "@/components/Iconos";
import LeadForm from "@/components/LeadForm";
import TrackedContact from "@/components/TrackedContact";
import { TEXTOS_DE_RUTA, type Ruta } from "@/lib/leads";
import { site, telHref, whatsappHref } from "@/lib/site";

/**
 * Bloque de contacto que cierra las páginas de contenido.
 *
 * El sitio actual tiene un único formulario en la portada. Quien llega desde
 * una búsqueda a un artículo sobre mantenimiento no encuentra ninguna forma de
 * contacto en esa página y tiene que volver a buscarla.
 *
 * Aquí cada página ofrece el formulario que le corresponde (hogar, empresa o
 * mantenimiento) además de los canales directos, para quien prefiere escribir
 * o llamar sin rellenar nada.
 */
export default function ContactBlock({
  ruta,
  contexto,
}: {
  ruta: Ruta;
  /** Nombre de la página, para dejar rastro de dónde vino la consulta. */
  contexto?: string;
}) {
  const textos = TEXTOS_DE_RUTA[ruta];

  return (
    /* Banda de cierre, con el mismo ritmo que las secciones de la portada. Antes
       era un bloque con una línea encima y margen superior, pegado al artículo;
       ahora cierra la página como cierra la portada: con fondo, después de un
       blanco. La línea divisoria desaparece porque ya no hace falta: la banda
       separa sola. */
    <section
      className="py-4 md:py-6"
      style={{ background: FONDO_CLARO }}
      aria-labelledby={`contacto-${ruta}`}
    >
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <Encabezado
            id={`contacto-${ruta}`}
            titulo={textos.titulo}
            entrada={textos.introduccion}
          />

          {contexto && (
            <p className="mt-4 text-xs text-ink-subtle">
              Consulta desde: {contexto}
            </p>
          )}

          <div className="mt-6 space-y-3">
            <TrackedContact
              channel="whatsapp"
              location={`bloque-${ruta}`}
              context={contexto}
              href={whatsappHref(
                `Hola, quiero información${contexto ? ` sobre ${contexto}` : ""}.`,
                `bloque-${ruta}`,
              )}
              className="flex items-center justify-center gap-2.5 rounded-[12px] bg-brand px-5 py-3.5 font-bold text-white transition-colors hover:bg-brand-700"
            >
              <Icono nombre="whatsapp" className="h-5 w-5" />
              Escribir por WhatsApp
            </TrackedContact>
            <TrackedContact
              channel="telefono"
              location={`bloque-${ruta}`}
              context={contexto}
              href={telHref()}
              className="flex items-center justify-center gap-2.5 rounded-[12px] border border-brand-deep/50 bg-surface px-5 py-3 font-bold text-brand-deep transition-colors hover:bg-brand-50"
            >
              <Icono nombre="telefono" className="h-5 w-5" />
              Llamar al {site.contact.phoneDisplay}
            </TrackedContact>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-ink-subtle">
            Horario de atención: de lunes a viernes, de 8:00 a 17:00.
          </p>
        </div>

        <div className="panel p-6 md:p-8">
          <h3 className="text-lg font-bold">{textos.boton}</h3>
          <p className="mt-1 text-sm text-ink-muted">
            Los campos marcados con <span className="text-danger">*</span> son
            necesarios para poder responderte.
          </p>
          <div className="mt-6">
            <LeadForm ruta={ruta} />
          </div>
        </div>
      </div>
    </section>
  );
}

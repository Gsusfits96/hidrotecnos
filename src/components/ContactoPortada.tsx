import LeadForm from "@/components/LeadForm";
import TrackedContact from "@/components/TrackedContact";
import { site, telHref } from "@/lib/site";

/**
 * Bloque de contacto del final de la portada, en el estilo de la plantilla B9.
 *
 * Dos columnas sobre blanco: a la izquierda el titular, el teléfono, el correo
 * y las píldoras sociales; a la derecha la tarjeta blanca con borde #E3E6EA y
 * sombra suave donde vive el formulario (`LeadForm`, con etiquetas reales,
 * campo trampa y medición). Los campos van en blanco con borde #D5DAE1 y la
 * entrega es una píldora azul.
 */
export default function ContactoPortada() {
  return (
    <section className="border-t border-line bg-white py-16 md:py-[104px]">
      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">
              Contacto
            </p>
            <h2 className="mt-4 text-[36px] font-bold leading-[1.1] tracking-[-0.02em] text-brand-deep md:text-[56px]">
              Déjanos tus datos y un asesor te contactará
            </h2>
            <p className="mt-6 max-w-[480px] text-[19px] leading-[1.6] text-ink">
              Tenemos un plan accesible que se ajusta a ti. Cuéntanos qué
              necesitas y te decimos qué equipo conviene a tu caso, sin
              compromiso.
            </p>

            <p className="mt-11 text-[13px] font-bold uppercase tracking-[0.14em] text-ink">
              Llámanos o escríbenos
            </p>
            <TrackedContact
              channel="telefono"
              location="portada-contacto"
              href={telHref()}
              className="mt-1.5 block text-[30px] font-bold tracking-[-0.01em] text-brand"
            >
              {site.contact.phoneDisplay}
            </TrackedContact>
            <TrackedContact
              channel="email"
              location="portada-contacto"
              href={`mailto:${site.contact.email}`}
              className="mt-1.5 block text-[24px] font-bold text-brand-deep"
            >
              {site.contact.email}
            </TrackedContact>

            <p className="mt-9 text-[13px] font-bold uppercase tracking-[0.14em] text-ink">
              Encuéntranos en
            </p>
            <div className="mt-2.5 flex gap-3">
              {site.social.map((url, i) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-11 items-center rounded-full border-[1.5px] border-brand px-[22px] text-base font-bold text-brand transition-colors hover:bg-brand-50"
                >
                  {i === 0 ? "Facebook" : "Instagram"}
                </a>
              ))}
            </div>
          </div>

          {/* La tarjeta del formulario B9: blanca, con borde y sombra suave. */}
          <div
            className="formulario-divi rounded-[24px] border p-8 sm:p-11"
            style={{
              borderColor: "#E3E6EA",
              boxShadow: "0 30px 70px rgba(16,24,40,0.10)",
            }}
          >
            <LeadForm ruta="general" />
          </div>
        </div>
      </div>
    </section>
  );
}

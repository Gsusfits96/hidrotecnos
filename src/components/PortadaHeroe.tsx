import SellosCertificacion from "@/components/SellosCertificacion";
import TrackedContact from "@/components/TrackedContact";
import { whatsappHref } from "@/lib/site";

/**
 * Héroe de la portada, en el estilo de la plantilla B9.
 *
 * Fotografía a sangre con el velo blanco de izquierda a derecha, antetítulo
 * versal en azul de acento, titular de 88 px en tinta con «Panamá.» en azul,
 * la llamada en píldora y el enlace subrayado a los planes. Se conserva la
 * marca `data-hero` porque las comprobaciones de móvil y de cabecera la usan
 * para saber dónde empieza el contenido.
 *
 * La fotografía se sirve en dos recortes: el horizontal de escritorio y el
 * vertical para el teléfono, como en la plantilla de referencia.
 */
export default function PortadaHeroe() {
  return (
    <section
      data-hero="inicio"
      className="relative isolate overflow-hidden bg-[#dfe9f2]"
    >
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet="/images/hero-portada-movil.webp"
        />
        <img
          src="/images/hero-portada.webp"
          alt=""
          width={1376}
          height={768}
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center]"
        />
      </picture>

      {/* El velo B9: aclara la izquierda, donde va el texto, y deja la
          fotografía limpia a la derecha. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-white via-white/[0.93] to-transparent"
      />

      <div className="container-page flex min-h-[560px] items-center py-[10%] md:min-h-[780px] md:py-0">
        <div className="max-w-[800px]">
          {/* Antetítulo del titular, como en la plantilla B9: versal, azul y
              con tracking ancho. */}
          <p className="text-[14px] font-bold uppercase tracking-[0.14em] text-brand">
            Agua pura y de alta calidad para tu hogar y negocio
          </p>

          <h1 className="mt-6 text-[clamp(2.75rem,7vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-brand-deep">
            La evolución del agua en{" "}
            <span className="text-brand">Panamá.</span>
          </h1>

          <div className="mt-11 flex flex-wrap items-center gap-9">
            <TrackedContact
              channel="whatsapp"
              location="heroe"
              href={whatsappHref(
                "Hola, quiero información sobre los productos de Hidrotecnos.",
                "heroe",
              )}
              className="boton-accion"
            >
              Habla con un experto
            </TrackedContact>

            <a
              href="#planes"
              className="border-b-2 border-brand-deep pb-[3px] text-[20px] font-bold text-brand-deep transition-colors hover:text-brand hover:border-brand"
            >
              Conoce nuestros planes
            </a>
          </div>

          {/* Los sellos que el cliente publica, en la franja del héroe B9. */}
          <div className="mt-10 border-t border-line pt-5 md:mt-12">
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">
              Certificaciones
            </p>

            <div className="mt-3 md:mt-4">
              <SellosCertificacion escala="heroe" tono="oscuro" />
            </div>

            <p className="mt-3 text-sm text-ink md:mt-4">
              Ensayos declarados contra{" "}
              <strong className="font-bold">COPANIT 21-2019</strong>.{" "}
              <a href="/calidad/" className="link-inline font-bold">
                Ver la evidencia
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

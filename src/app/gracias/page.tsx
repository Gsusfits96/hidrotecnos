import ConversionGracias from "@/components/ConversionGracias";
import { Encabezado } from "@/components/Encabezado";
import Seccion from "@/components/Seccion";
import TrackedContact from "@/components/TrackedContact";
import { metadatosSociales } from "@/lib/seo";
import { PRUEBA_EN_TEXTO, site, telHref, whatsappHref } from "@/lib/site";

export const metadata = {
  title: "Gracias por escribirnos",
  description: "Hemos recibido tu solicitud. Te contactamos en breve.",
  // La página de confirmación no se indexa: no aporta nada a una búsqueda y
  // duplicaría el mensaje de la portada. Por eso tampoco está en el sitemap.
  robots: { index: false, follow: false },
  ...metadatosSociales({
    titulo: "Gracias por escribirnos · Hidrotecnos",
    descripcion: "Hemos recibido tu solicitud. Te contactamos en breve.",
    ruta: "/gracias/",
    tipo: "website",
  }),
};

/**
 * Página de confirmación.
 *
 * Sustituye a /respuesta/ del sitio actual. Cumple dos funciones: confirmar
 * que la solicitud llegó (hoy el usuario envía el formulario y no recibe
 * ninguna señal) y ofrecer el canal directo mientras se espera la respuesta.
 */
export default function GraciasPage() {
  return (
    <Seccion className="py-12 md:py-20">
      <ConversionGracias />
      <div className="mx-auto max-w-[46rem] px-6 text-center">
        <Encabezado
          nivel={1}
          centrado
          antetitulo="Solicitud recibida"
          titulo="Gracias. Ya tenemos tus datos."
          entrada={`Un asesor te contacta para coordinar la prueba de ${PRUEBA_EN_TEXTO} y recomendarte el equipo que mejor se ajusta a tu espacio.`}
        />

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <TrackedContact
            channel="whatsapp"
            location="pagina-gracias"
            href={whatsappHref("Hola, acabo de enviar mi solicitud.", "gracias")}
            className="boton-accion"
          >
            Adelantar por WhatsApp
          </TrackedContact>
          <TrackedContact
            channel="telefono"
            location="pagina-gracias"
            href={telHref()}
            className="boton-secundario"
          >
            Llamar al {site.contact.phoneDisplay}
          </TrackedContact>
        </div>

        <p className="mt-8 text-sm text-ink-subtle">
          <a href="/recursos/" className="link-inline">
            Mientras esperas, mira las guías sobre consumo y mantenimiento
          </a>
        </p>
      </div>
    </Seccion>
  );
}

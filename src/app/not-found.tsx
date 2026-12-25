import { Encabezado } from "@/components/Encabezado";
import Seccion from "@/components/Seccion";
import { metadatosSociales } from "@/lib/seo";
import { menuPrincipal } from "@/lib/site";

export const metadata = {
  title: "Página no encontrada",
  // Sin descripción propia, esta página heredaba la de la portada y quedaba
  // como la única descripción duplicada del sitio. La auditoría lo detectó.
  description:
    "La página que buscas no está en este sitio. Estas son las secciones principales para encontrar lo que necesitas.",
  robots: { index: false, follow: true },
  ...metadatosSociales({
    titulo: "Página no encontrada · Hidrotecnos",
    descripcion:
      "La página que buscas no está en este sitio. Estas son las secciones principales para encontrar lo que necesitas.",
    ruta: "/",
    tipo: "website",
  }),
};

/**
 * 404 útil.
 *
 * No basta con devolver el código: se ofrecen las rutas de entrada reales, que
 * es lo que necesita tanto una persona que llegó por un enlace roto como un
 * rastreador que quiere entender la estructura del sitio.
 */
export default function NotFound() {
  return (
    <Seccion>
      <div className="measure">
        <Encabezado
          nivel={1}
          antetitulo="Error 404"
          titulo="No encontramos esta página"
          entrada="Puede que el enlace esté mal escrito o que la página se haya movido durante la reorganización del sitio. Estas son las secciones principales."
        />

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {menuPrincipal.map((entrada) => (
            <li key={entrada.href}>
              <a
                href={entrada.href}
                className="block panel-tinte px-5 py-4 transition-colors hover:bg-brand-50"
              >
                <span className="font-bold text-brand-deep">{entrada.label}</span>
                {entrada.sublinks && (
                  <span className="mt-1 block text-sm text-ink-muted">
                    {entrada.sublinks
                      .filter((s) => !s.label.startsWith("Ver ") && s.label !== entrada.label)
                      .map((s) => s.label)
                      .join(" · ")}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-8">
          <a href="/" className="link-inline font-bold">
            Volver al inicio
          </a>
        </p>
      </div>
    </Seccion>
  );
}

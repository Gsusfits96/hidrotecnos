import { DIAS_DE_PRUEBA, footerNav, site, telHref } from "@/lib/site";
import { creditoDelPie, developer } from "@/lib/credits";
import TrackedContact from "@/components/TrackedContact";
import ConsentPreferencesButton from "@/components/ConsentPreferencesButton";
import WhatsAppDelPie from "@/components/WhatsAppDelPie";

export default function Footer() {
  const year = new Date().getFullYear();

  const cifras = [
    { valor: `${DIAS_DE_PRUEBA}`, unidad: "días", etiqueta: "de prueba en tu casa u oficina" },
    { valor: "24", unidad: "meses", etiqueta: "de precio fijo, la cuota mensual se mantiene" },
    { valor: "6", unidad: "meses", etiqueta: "entre cada mantenimiento incluido" },
    {
      valor: `${site.coverage.length}`,
      unidad: "zonas",
      etiqueta: `Cobertura en ${site.coverage.join(", ")}`,
    },
  ];

  const pildora =
    "flex min-h-[46px] items-center justify-between gap-4 whitespace-nowrap rounded-full border border-white/80 px-[15px] py-2 text-[14px] font-bold text-white transition-colors hover:bg-white hover:text-brand";

  return (
    <footer className="bg-brand text-white">
      {/* Mismo ancho que el contenido de las páginas aprobadas (1184 px). */}
      <div className="mx-auto w-[1184px] max-w-[calc(100%-40px)] pb-8 pt-12 md:pt-[72px]">
        <div className="grid gap-10 min-[1224px]:grid-cols-[270px_1fr] min-[1224px]:gap-[44px]">
          {/* Marca, descripción y redes. */}
          <div className="text-center">
            <a href="/" className="inline-block" aria-label={`${site.name}, ir al inicio`}>
              <img
                src="/images/Hidrotecnos-logo-white.svg"
                alt=""
                aria-hidden="true"
                width={118}
                height={85}
                decoding="async"
                className="h-[54px] w-auto"
              />
            </a>
            <p className="mx-auto mt-5 max-w-[270px] text-left text-[16px] leading-[1.75] text-white/95">
              {site.description}
            </p>
            <div className="mt-5 flex items-center justify-center gap-5">
              <a
                href={site.social[0]}
                target="_blank"
                rel="noopener"
                className="toque text-[14px] font-bold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
              >
                Instagram
              </a>
              <a
                href={site.social[1]}
                target="_blank"
                rel="noopener"
                className="toque text-[14px] font-bold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
              >
                Facebook
              </a>
            </div>
          </div>

          {/* Cinco columnas; los tres botones de contacto van debajo de
              Purificación, Fuentes de agua y Planes y precios. */}
          <nav
            aria-label="Enlaces del pie"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 min-[1224px]:grid-cols-[197fr_173fr_223fr_207fr_70fr] min-[1224px]:gap-x-0 min-[1224px]:gap-y-6"
          >
            {footerNav.map((column, i) => (
              <div key={column.title} className={i === 0 || i === footerNav.length - 1 ? "min-[1224px]:row-span-2" : ""}>
                <h2 className="text-[17px] font-bold text-white">{column.title}</h2>
                <ul className="mt-3">
                  {column.links.map((link) => (
                    <li key={link.href + link.label}>
                      <a
                        href={link.href}
                        className="toque-lista block text-[15px] leading-6 py-2 text-white/95 transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="col-span-full flex flex-col gap-3 sm:flex-row sm:flex-wrap min-[1224px]:col-span-3 min-[1224px]:col-start-2 min-[1224px]:row-start-2 min-[1224px]:flex-nowrap min-[1224px]:items-start min-[1224px]:self-start min-[1224px]:gap-2">
              <TrackedContact channel="telefono" location="pie" href={telHref()} className={pildora}>
                {site.contact.phoneDisplay}
                <span aria-hidden="true">→</span>
              </TrackedContact>
              <TrackedContact
                channel="email"
                location="pie"
                href={`mailto:${site.contact.email}`}
                className={pildora}
              >
                {site.contact.email}
                <span aria-hidden="true">→</span>
              </TrackedContact>
              <WhatsAppDelPie className="flex min-h-[46px] items-center justify-between gap-4 whitespace-nowrap rounded-full bg-white px-[15px] py-2 text-[14px] font-bold text-brand transition-colors hover:bg-brand-50" />
            </div>
          </nav>
        </div>

        {/* Franja de cifras. */}
        <div className="mt-12 grid gap-8 border-y border-white/35 py-10 text-center sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {cifras.map((c) => (
            <div key={c.etiqueta}>
              <p className="text-[56px] font-normal leading-none tracking-[-0.03em] text-white">
                {c.valor}
                <span className="text-[25px]">{c.unidad}</span>
              </p>
              <p className="mx-auto mt-4 max-w-[17rem] text-[16px] leading-[1.5] text-white/95">{c.etiqueta}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 grid gap-3 text-[14px] text-white/85 md:grid-cols-2 md:gap-y-5">
          <p>
            © {year} {site.legalName} Todos los derechos reservados.
          </p>
          <p className="md:text-right">
            <span className="font-bold text-white">Cobertura:</span> {site.coverage.join(", ")}.
          </p>
          <p>
            {creditoDelPie()}{" "}
            <a
              href={developer.url}
              target="_blank"
              rel="noopener"
              className="font-bold text-white underline underline-offset-4"
            >
              {developer.dominio}
            </a>
          </p>
          <p className="md:text-right">
            <a href="/privacidad/" className="hover:text-white">
              Privacidad
            </a>
            {" · "}
            <ConsentPreferencesButton className="hover:text-white" />
          </p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { paginaAprobada } from "@/lib/aprobadas-indice";
import { menuPrincipal, PRUEBA_EN_TEXTO, site, whatsappHref } from "@/lib/site";
import TrackedContact from "@/components/TrackedContact";

/**
 * Cabecera del sitio, en el estilo de la plantilla B9 del cliente.
 *
 * Barra superior con la promesa de prueba, barra principal blanca de 84 px con
 * el logotipo oficial, la navegación en línea de escritorio, el teléfono y la
 * llamada en píldora azul. En pantallas menores de 768 px la navegación se
 * esconde y se abre el menú superpuesto de siempre.
 *
 * Lo que se conserva de la versión anterior, porque no es decoración:
 *  · El menú se anuncia con `aria-expanded` y se cierra con Escape.
 *  · Al abrirlo se bloquea el scroll del fondo y el foco entra en el botón de
 *    cerrar; al cerrarlo, el foco vuelve al botón que lo abrió.
 *  · Los enlaces de contacto siguen pasando por `TrackedContact`, que es lo que
 *    deja la medición de llamadas y mensajes en el HTML.
 */

export function useEtiquetaWhatsApp(ubicacion: string): string {
  const ruta = usePathname() ?? "/";
  const pagina = paginaAprobada(ruta);
  return pagina ? `${pagina.etiqueta}-${ubicacion}` : ubicacion;
}

const MENSAJE_WHATSAPP = "Hola, quiero información sobre un purificador.";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [submenu, setSubmenu] = useState<string | null>(null);
  const ruta = usePathname() ?? "/";
  const pagina = paginaAprobada(ruta);
  const etiquetaCabecera = useEtiquetaWhatsApp("cabecera");
  const etiquetaFranja = pagina?.etiqueta === "home" ? "home-franja" : etiquetaCabecera;
  const etiquetaMovil = useEtiquetaWhatsApp("cabecera-movil");
  const conFranja = pagina?.franja ?? true;
  const abridor = useRef<HTMLButtonElement | null>(null);
  const cerrador = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const botonesSubmenu = useRef<Map<string, HTMLButtonElement>>(new Map());
  const cajasSubmenu = useRef<Map<string, HTMLDivElement>>(new Map());

  /*
   * Desplegable de Equipos.
   *
   * Se abre con el puntero y con el foco, y se cierra con Escape, al salir de
   * la caja o al pulsar fuera. Las dos salidas importan: con ratón, salir del
   * panel tiene que cerrarlo sin dejar un hueco flotando sobre la página; con
   * teclado, Escape tiene que devolver el foco al botón que lo abrió.
   *
   * El cierre por `blur` mira `relatedTarget`: si el foco se va a otro punto
   * del mismo desplegable (por ejemplo, del botón a un enlace del panel), no
   * se cierra. Sin esa comprobación, el panel sería inusable con Tab.
   */
  useEffect(() => {
    if (!submenu) return;

    const alPulsar = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        botonesSubmenu.current.get(submenu)?.focus();
        setSubmenu(null);
      }
    };
    const alPulsarFuera = (event: MouseEvent) => {
      if (!cajasSubmenu.current.get(submenu)?.contains(event.target as Node)) {
        setSubmenu(null);
      }
    };

    document.addEventListener("keydown", alPulsar);
    document.addEventListener("mousedown", alPulsarFuera);
    return () => {
      document.removeEventListener("keydown", alPulsar);
      document.removeEventListener("mousedown", alPulsarFuera);
    };
  }, [submenu]);

  // Escape cierra; el foco se mueve al cerrar y al abrir.
  useEffect(() => {
    if (!open) return;

    cerrador.current?.focus();

    const alPulsar = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      // El foco no se escapa del panel mientras está abierto.
      if (event.key !== "Tab" || !panel.current) return;
      const enfocables = panel.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (enfocables.length === 0) return;
      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];
      if (event.shiftKey && document.activeElement === primero) {
        event.preventDefault();
        ultimo.focus();
      } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault();
        primero.focus();
      }
    };

    document.addEventListener("keydown", alPulsar);
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", alPulsar);
      document.body.style.overflow = overflowPrevio;
      abridor.current?.focus();
    };
  }, [open]);

  return (
    <>
      {/* Barra superior: la promesa de la prueba. Lleva a WhatsApp, como en las
          páginas aprobadas. La página «Fuente de agua» (venta) la oculta. */}
      {conFranja && (
        <div className="hidden h-[38px] items-center justify-center gap-2 border-b border-line bg-white px-4 text-center text-sm font-bold text-brand-deep md:flex">
          <span>Disfruta {PRUEBA_EN_TEXTO} de prueba en tu casa u oficina</span>
          <TrackedContact
            channel="whatsapp"
            location={etiquetaFranja}
            href={whatsappHref(MENSAJE_WHATSAPP, etiquetaFranja)}
            className="underline underline-offset-2 transition-colors hover:text-brand"
          >
            Habla con un experto →
          </TrackedContact>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="container-page flex h-[68px] items-center justify-between gap-4 md:h-[84px]">
          <a
            href="/"
            className="toque flex shrink-0 items-center gap-2.5"
            aria-label={`${site.name}, ir al inicio`}
          >
            <img
              src="/images/Hidrotecnos-logo-blue.svg"
              alt=""
              aria-hidden="true"
              width={118}
              height={85}
              className="h-[40px] w-auto md:h-[54px]"
            />
          </a>

          {/* Menú de escritorio: las 7 entradas del PDF del menú (1 dic). */}
          <nav aria-label="Navegación principal" className="hidden items-center gap-6 xl:flex">
            {menuPrincipal.map((item) => {
              if (!item.sublinks || item.sublinks.length === 0) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className="toque-lista whitespace-nowrap text-[17px] font-bold text-brand-deep transition-colors hover:text-brand"
                  >
                    {item.label}
                  </a>
                );
              }

              const id = `menu-${item.href.replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")}`;
              const abierto = submenu === item.href;
              return (
                <div
                  key={item.href}
                  ref={(el) => {
                    if (el) cajasSubmenu.current.set(item.href, el);
                    else cajasSubmenu.current.delete(item.href);
                  }}
                  className="relative"
                  onMouseEnter={() => setSubmenu(item.href)}
                  onMouseLeave={() => setSubmenu(null)}
                  onFocus={() => setSubmenu(item.href)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                      setSubmenu((v) => (v === item.href ? null : v));
                    }
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <a
                      href={item.href}
                      className="toque-lista whitespace-nowrap text-[17px] font-bold text-brand-deep transition-colors hover:text-brand"
                    >
                      {item.label}
                    </a>
                    <button
                      ref={(el) => {
                        if (el) botonesSubmenu.current.set(item.href, el);
                        else botonesSubmenu.current.delete(item.href);
                      }}
                      type="button"
                      aria-expanded={abierto}
                      aria-controls={id}
                      aria-label={`${item.label}: abrir el menú`}
                      onClick={(event) => {
                        // Con ratón el panel ya se abrió al entrar; el teclado
                        // (detail === 0) sí necesita alternar.
                        if (event.detail === 0) setSubmenu((v) => (v === item.href ? null : item.href));
                      }}
                      className="toque-lista -mr-1 flex h-6 w-6 items-center justify-center rounded-full text-brand-deep transition-colors hover:text-brand"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className={`h-4 w-4 transition-transform duration-200 ${abierto ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 8 5 5 5-5" />
                      </svg>
                    </button>
                  </div>

                  <div
                    id={id}
                    className={`absolute left-0 top-full z-50 w-[300px] pt-3 transition-all duration-200 ${
                      abierto ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden rounded-[16px] border border-line bg-white p-2 shadow-[0_18px_40px_-12px_rgba(16,24,40,0.18)]">
                      {item.sublinks.map((sub) => (
                        <a
                          key={sub.href + sub.label}
                          href={sub.href}
                          onClick={() => setSubmenu(null)}
                          className={
                            sub.label.endsWith("→")
                              ? "mt-1 block rounded-[10px] border-t border-line px-4 pb-2 pt-3 text-[15px] font-bold text-brand transition-colors hover:bg-[#FAFAFB]"
                              : "block rounded-[10px] px-4 py-3 text-[16px] font-bold text-brand-deep transition-colors hover:bg-[#FAFAFB] hover:text-brand"
                          }
                        >
                          {sub.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 md:gap-6">
            <TrackedContact
              channel="telefono"
              location="cabecera"
              href={`tel:${site.contact.phone}`}
              className="toque hidden whitespace-nowrap text-base font-bold text-brand-deep xl:inline-flex"
            >
              {site.contact.phoneDisplay}
            </TrackedContact>

            <TrackedContact
              channel="whatsapp"
              location={etiquetaCabecera}
              href={whatsappHref(MENSAJE_WHATSAPP, etiquetaCabecera)}
              className="boton-cabecera hidden sm:inline-flex"
            >
              Habla con un experto
            </TrackedContact>

            {/* En celular, el ícono de WhatsApp en lugar del de llamada, como
                en las páginas aprobadas. */}
            <TrackedContact
              channel="whatsapp"
              location={etiquetaMovil}
              href={whatsappHref(MENSAJE_WHATSAPP, etiquetaMovil)}
              className="toque justify-center rounded-full bg-brand p-3 text-white sm:hidden"
              ariaLabel="Escribir por WhatsApp"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.3-1.2L3.5 20.5z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .5.5.9 1.3 1.6 2.2 2.1.2.1.4.1.5 0l.5-.5c.2-.2.4-.2.6-.1l1.5.7c.2.1.3.3.3.5v.4c0 .4-.2.8-.6 1-1 .6-2.6.4-4.3-.8-1.4-1-2.6-2.5-3-3.8-.3-.9-.2-1.7.4-2.5z"
                  fill="currentColor"
                />
              </svg>
            </TrackedContact>

            <button
              ref={abridor}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="menu-completo"
              className="toque justify-center rounded-md p-2 text-brand-deep transition-colors hover:bg-brand-50 xl:hidden"
            >
              <span className="sr-only">Abrir menú</span>
              <svg width="38" height="30" viewBox="0 0 38 30" fill="none" aria-hidden="true">
                <path d="M3 4h32M3 15h32M3 26h32" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          ref={panel}
          id="menu-completo"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
          className="fixed inset-0 z-50 overflow-y-auto bg-white"
        >
          <div className="container-page flex h-[68px] items-center justify-between md:h-[84px]">
            <a href="/" aria-label={`${site.name}, ir al inicio`} className="flex items-center">
              <img
                src="/images/Hidrotecnos-logo-blue.svg"
                alt=""
                aria-hidden="true"
                width={118}
                height={85}
                className="h-[42px] w-auto md:h-[56px]"
              />
            </a>
            <button
              ref={cerrador}
              type="button"
              onClick={() => setOpen(false)}
              className="toque justify-center rounded-md p-2 text-brand transition-colors hover:bg-brand-50"
            >
              <span className="sr-only">Cerrar menú</span>
              <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                <path d="M5 5l20 20M25 5L5 25" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav aria-label="Navegación principal" className="pb-6">
            <ul className="mx-auto w-full max-w-[50rem]">
              {menuPrincipal.map((item) => (
                <li key={item.href} className="border-b border-line last:border-b-0">
                  <a href={item.href} onClick={() => setOpen(false)} className="enlace-menu">
                    {item.label}
                  </a>
                  {item.sublinks && item.sublinks.length > 0 && (
                    <ul className="mx-auto -mt-2 mb-3 flex w-full max-w-[44rem] flex-wrap justify-center gap-x-3 gap-y-1 px-4">
                      {item.sublinks
                        .filter((sub) => sub.href !== item.href)
                        .map((sub) => (
                          <li key={sub.href + sub.label}>
                            <a href={sub.href} onClick={() => setOpen(false)} className="enlace-menu-sub">
                              {sub.label}
                            </a>
                          </li>
                        ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>

            <div className="mx-auto mt-6 flex w-full max-w-[50rem] flex-col items-center gap-4 px-6">
              <TrackedContact
                channel="whatsapp"
                location={etiquetaCabecera}
                href={whatsappHref(MENSAJE_WHATSAPP, etiquetaCabecera)}
                className="boton-accion"
                onClick={() => setOpen(false)}
              >
                Habla con un experto
              </TrackedContact>

              <TrackedContact
                channel="telefono"
                location="menu-completo"
                href={`tel:${site.contact.phone}`}
                className="toque font-bold text-brand-deep"
                onClick={() => setOpen(false)}
              >
                {site.contact.phoneDisplay}
              </TrackedContact>

              <p className="mt-2 text-center text-sm font-bold text-brand-deep">Encuéntranos en:</p>
              <ul className="flex items-center gap-6">
                <li>
                  <a href={site.social[0]} target="_blank" rel="noopener" className="toque font-bold text-brand-deep underline underline-offset-4">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={site.social[1]} target="_blank" rel="noopener" className="toque font-bold text-brand-deep underline underline-offset-4">
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

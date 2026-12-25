"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

import { EVENTO_CONSENTIMIENTO, leerEnNavegador, permiteMedicion } from "@/lib/consent";

declare global {
  interface Window {
    /* `Record<string, unknown>[]`, el mismo tipo que declara `lib/tracking.ts`.
       TypeScript exige que dos declaraciones del mismo campo coincidan, y la
       primera que se compila manda: si aquí se pusiera `unknown[]`, la
       compilación falla con un error de tipos que no tiene nada que ver con
       este componente. */
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Google Tag Manager, cargado solo con consentimiento.
 *
 * ## Qué añade frente a GA4 directo
 *
 * GA4 se carga con su propio identificador y manda `page_view` y los eventos de
 * `src/lib/tracking.ts`. GTM es otra cosa: un contenedor donde el cliente puede
 * añadir etiquetas (GA4, Google Ads, conversiones, píxeles de terceros) sin que
 * nadie toque el código. Se usa uno u otro, no los dos: si el contenedor ya
 * dispara GA4 y además se define `NEXT_PUBLIC_GA4_ID`, cada visita se cuenta dos
 * veces y el informe miente.
 *
 * **Regla de este repositorio:** con GTM configurado, `NEXT_PUBLIC_GA4_ID` debe
 * quedarse vacío. El contenedor es el único que habla con Google.
 *
 * ## El consentimiento se cumple en el código
 *
 *  1. **No se inyecta hasta saber la respuesta.** El estado arranca en `null` y
 *     solo se monta cuando la cookie dice que se puede medir. Es el mismo patrón
 *     que el Pixel de Meta, y por la misma razón: una etiqueta ya insertada en el
 *     documento no se retira desmontando el componente.
 *  2. **Al rechazar, se corta.** No se puede descargar un script de GTM ya
 *     cargado sin recargar, así que se hace lo que sí funciona: se declara el
 *     consentimiento como denegado (Consent Mode) y se deja de empujar eventos a
 *     `dataLayer`. Las etiquetas del contenedor que respeten Consent Mode se
 *     apagan solas.
 *  3. **Sin identificador no pasa nada.** Si `NEXT_PUBLIC_GTM_ID` no está
 *     definida, el componente no renderiza ni una etiqueta.
 *
 * ## Sobre la CSP
 *
 * `googletagmanager.com` ya estaba permitido en `script-src` y `connect-src`,
 * porque el sitio contemplaba GA4. El `iframe` del `noscript` necesita además
 * `frame-src`, que se añadió en `next.config.ts`.
 *
 * **Lo que la CSP sí puede bloquear:** las etiquetas que el cliente configure
 * dentro del contenedor y que apunten a dominios que no están en la política.
 * Eso no se puede saber desde el código, porque el contenedor se edita en la web
 * de Google. Si una etiqueta no carga, el navegador lo dirá en la consola con un
 * error de CSP y habrá que añadir ese dominio aquí a propósito, no por defecto.
 */
export default function GoogleTagManager() {
  const id = process.env.NEXT_PUBLIC_GTM_ID;

  /** `null` = todavía no se sabe; ver la nota del encabezado. */
  const [permitido, setPermitido] = useState<boolean | null>(null);

  useEffect(() => {
    setPermitido(permiteMedicion(leerEnNavegador()));
  }, []);

  useEffect(() => {
    function alCambiar(e: Event) {
      const c = (e as CustomEvent<{ categorias: { medicion: boolean } }>).detail;
      const ahora = c.categorias.medicion;
      setPermitido(ahora);

      if (!ahora) {
        /*
         * Se deniega el consentimiento dentro del contenedor y se marca el
         * dataLayer para que las etiquetas que lean el estado lo vean. Las
         * etiquetas que no lo respeten las bloquea la CSP o no se pueden
         * controlar desde aquí; por eso el aviso del banner dice lo que dice.
         */
        try {
          if (typeof window.gtag === "function") {
            window.gtag("consent", "update", {
              analytics_storage: "denied",
              ad_storage: "denied",
              ad_user_data: "denied",
              ad_personalization: "denied",
            });
          }
        } catch {
          /* la medición nunca rompe la página */
        }
      }
    }
    window.addEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
    return () => window.removeEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
  }, []);

  if (!id || permitido !== true) return null;

  return (
    <>
      {/*
       * El estado por defecto, en línea y antes del contenedor, que es donde
       * Google lo exige. `ad_personalization` se deja denegado a propósito: este
       * sitio no hace publicidad conductual, y concederlo enviaría una señal que
       * nadie ha pedido.
       */}
      <Script id="gtm-consent" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'denied'});`}
      </Script>

      <Script id="gtm-script" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`}
      </Script>

      {/* El iframe del noscript solo se pinta sin JavaScript, y ahí no hay
          medición que consentir: es la versión sin scripts del contenedor. */}
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${id}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}

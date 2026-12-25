"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { EVENTO_CONSENTIMIENTO, leerEnNavegador, permiteMedicion } from "@/lib/consent";
import { trackPageView } from "@/lib/tracking";

/**
 * Google Analytics 4, cargado solo con consentimiento.
 *
 * ## Por qué Consent Mode y no simplemente cargar gtag
 *
 * Google exige, desde 2024, que cualquier sitio que use GA4 para publicidad
 * declare el estado del consentimiento **antes** de la primera etiqueta. Si no se
 * declara, Analytics trata la visita como no consentida y descarta los datos, o
 * los modela con una estimación. Declararlo no es un adorno: cambia lo que se
 * mide.
 *
 * Se manda `default` antes de cargar el script y `update` cuando el visitante
 * cambia de opinión, que es lo que permite que un rechazo se aplique sin recargar
 * la página. Es el mismo patrón que ya usa el Pixel de Meta.
 *
 * ## Qué se envía a Google
 *
 * `page_view` y los eventos de `src/lib/tracking.ts`, con parámetros agregados:
 * qué se pulsó, en qué página y desde qué sección. **Nunca** correo, teléfono ni
 * nombre. Tampoco se activa `allow_google_signals` ni la personalización de
 * anuncios: este sitio no hace publicidad conductual y activarlo enviaría datos
 * que nadie ha pedido.
 *
 * ## Sin identificador no pasa nada
 *
 * Si `NEXT_PUBLIC_GA4_ID` no está definida, el componente no renderiza ni una
 * etiqueta y el sitio se comporta como si no existiera. Es deliberado: permite
 * desplegar sin la variable y activar la medición después sin tocar código.
 */
export default function GoogleAnalytics() {
  const id = process.env.NEXT_PUBLIC_GA4_ID;
  const ruta = usePathname();

  /**
   * `null` = todavía no se sabe.
   *
   * Igual que en el Pixel: si el estado arrancara en `true`, el script se
   * inyectaría antes de que el efecto leyera la cookie, y desmontar el
   * componente después no retira una etiqueta que ya está en el documento.
   */
  const [permitido, setPermitido] = useState<boolean | null>(null);

  useEffect(() => {
    setPermitido(permiteMedicion(leerEnNavegador()));
  }, []);

  // Cambios de consentimiento: se aplican al instante, sin recargar.
  useEffect(() => {
    function alCambiar(e: Event) {
      const c = (e as CustomEvent<{ categorias: { medicion: boolean } }>).detail;
      const ahora = c.categorias.medicion;
      setPermitido(ahora);
      try {
        if (typeof window.gtag === "function") {
          window.gtag("consent", "update", {
            analytics_storage: ahora ? "granted" : "denied",
            ad_storage: ahora ? "granted" : "denied",
          });
        }
      } catch {
        /* la medición nunca rompe la página */
      }
    }
    window.addEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
    return () => window.removeEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
  }, []);

  // Cambio de ruta: GA4 en modo manual no lo detecta solo.
  useEffect(() => {
    if (!permitido || !id) return;
    trackPageView(ruta);
  }, [permitido, id, ruta]);

  if (!id || permitido !== true) return null;

  return (
    <>
      {/*
       * El estado por defecto se declara en línea y antes del script, que es
       * donde Google lo exige. `denied` de partida y `granted` inmediatamente
       * después sería una incoherencia; aquí se decide una sola vez con el valor
       * real que ya se conoce, porque el componente no se monta hasta saberlo.
       */}
      <Script id="ga4-consent" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'denied'});`}
      </Script>

      <Script
        id="ga4-script"
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />

      <Script id="ga4-init" strategy="afterInteractive">
        {`gtag('js',new Date());
gtag('config','${id}',{
  anonymize_ip:true,
  allow_google_signals:false,
  allow_ad_personalization_signals:false,
  send_page_view:true
});`}
      </Script>
    </>
  );
}

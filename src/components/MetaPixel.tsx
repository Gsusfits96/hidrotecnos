"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { EVENTO_CONSENTIMIENTO, leerEnNavegador, permiteMedicion } from "@/lib/consent";

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };
    _fbq?: unknown;
  }
}

/** Ruta que confirma que alguien envió el formulario. */
const RUTA_CONVERSION = "/gracias/";

/**
 * Pixel de Meta, cargado solo con consentimiento.
 *
 * Tres garantías que se cumplen en el código, no en un comentario:
 *
 *  1. **Se carga salvo que se haya pedido lo contrario.** En modelo de
 *     exclusión no hay que esperar a nada: el script de Meta se inyecta en la
 *     primera visita y solo se retira si el visitante pulsó «No rastrear».
 *  2. **Retirarlo se aplica de inmediato.** Meta admite
 *     `fbq('consent','revoke')`, que activa el uso limitado de datos. El script
 *     ya cargado no se puede descargar sin recargar la página, así que además se
 *     deja de enviar cualquier evento.
 *  3. **La conversión se cuenta en la página de gracias, no al pulsar enviar.**
 *     Enviar el evento antes de saber si la consulta se entregó de verdad sería
 *     contar conversiones que no ocurrieron.
 */
export default function MetaPixel() {
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const ruta = usePathname();
  /**
   * `null` significa «todavía no se sabe».
   *
   * Es la pieza que hace que el rechazo funcione de verdad, y se descubrió
   * midiendo: antes el estado arrancaba en `true` y la cookie se leía en un
   * efecto. Para cuando el efecto la leía, `next/script` ya había inyectado el
   * script de Meta, y desmontar el componente no lo quita: la etiqueta ya está
   * en el documento.
   *
   * Con `null` inicial no se monta nada hasta saber la respuesta. El servidor
   * renderiza lo mismo que el primer render del cliente (nada), así que no hay
   * desajuste de hidratación, y el script solo aparece cuando la cookie dice que
   * se puede. El retraso es de un tick y no cambia nada de cara a la medición.
   */
  const [permitido, setPermitido] = useState<boolean | null>(null);
  const yaCargado = useRef(false);

  // Estado inicial: se lee la cookie antes de decidir nada.
  useEffect(() => {
    setPermitido(permiteMedicion(leerEnNavegador()));
  }, []);

  // Cambios de consentimiento: se aplican al instante, sin recargar.
  useEffect(() => {
    function alCambiar(e: Event) {
      const c = (e as CustomEvent<{ categorias: { medicion: boolean } }>).detail;
      const ahora = c.categorias.medicion;
      setPermitido(ahora);
      if (!ahora && typeof window.fbq === "function") {
        // Deja de enviar. Meta lo llama «uso limitado de datos».
        window.fbq("consent", "revoke");
      }
      if (ahora && typeof window.fbq === "function") {
        window.fbq("consent", "grant");
      }
    }
    window.addEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
    return () => window.removeEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
  }, []);

  // Vista de página en cada cambio de ruta.
  useEffect(() => {
    if (!permitido || !id) return;
    if (typeof window.fbq !== "function") return;
    window.fbq("track", "PageView");
  }, [permitido, id, ruta]);

  /**
   * Conversión: solo en la página que confirma el envío.
   *
   * Se lee el identificador de evento de la URL (lo puso el servidor al
   * redirigir) y se manda como `eventID`. Es lo que permite a Meta entender que
   * este evento y el que ya envió la API de conversiones desde el servidor son
   * el mismo, y contarlo una sola vez. Sin esto, cada consulta se contaría dos
   * veces.
   *
   * Se lee de `window.location` y no con un hook de Next a propósito: así la
   * página sigue siendo estática y no hace falta envolverla en Suspense.
   */
  useEffect(() => {
    if (!permitido || !id) return;
    if (ruta !== RUTA_CONVERSION) return;

    const eventId = new URLSearchParams(window.location.search).get("e");
    const disparar = () => {
      if (typeof window.fbq !== "function") return false;
      window.fbq(
        "track",
        "Lead",
        { content_name: "Consulta web" },
        eventId ? { eventID: eventId } : undefined,
      );
      return true;
    };

    /*
     * Aquí sí se espera al script, y es la diferencia que importa.
     *
     * La conversión llega justo después de enviar el formulario, así que
     * `/gracias/` se carga entera y el script de Meta puede no estar listo en el
     * primer intento. Antes, si `fbq` no existía, el evento se descartaba en
     * silencio: la consulta se entregaba, el servidor mandaba su conversión por
     * la API, y el navegador no mandaba ninguna. Se perdía la mitad del par que
     * permite deduplicar. Ahora se reintenta durante unos segundos y, si aun así
     * no aparece, no se inventa nada.
     */
    if (disparar()) return;

    let intentos = 0;
    const temporizador = window.setInterval(() => {
      intentos += 1;
      if (disparar() || intentos >= 20) window.clearInterval(temporizador);
    }, 250);

    return () => window.clearInterval(temporizador);
  }, [permitido, id, ruta]);

  // Sin identificador configurado no se carga nada, y sin decisión tampoco: el
  // script no se inyecta hasta saber si el visitante pidió que no se le rastree.
  if (!id || permitido !== true) return null;

  return (
    <Script
      id="meta-pixel"
      strategy="afterInteractive"
      onLoad={() => {
        if (yaCargado.current) return;
        yaCargado.current = true;
        // El identificador es público por naturaleza: viaja en el HTML de
        // cualquier sitio que use el Pixel. La clave de la API de conversiones,
        // esa sí es secreta y vive solo en el servidor.
      }}
    >
      {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('consent','grant');fbq('init','${id}');fbq('track','PageView');`}
    </Script>
  );
}

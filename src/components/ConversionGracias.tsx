"use client";

import { useEffect, useRef } from "react";

import { track } from "@/lib/tracking";

/**
 * Marca la conversión en la página de confirmación.
 *
 * ## Por qué es un componente aparte y no va en la página
 *
 * La página de gracias es un componente de servidor: se genera estática y su
 * HTML no cambia por visitante. Añadir ahí un `useEffect` la convertiría en
 * cliente y perdería ese renderizado. Este componente es la parte mínima que
 * necesita el navegador.
 *
 * ## Por qué se cuenta aquí y no al enviar el formulario
 *
 * Porque enviar no es lo mismo que llegar. El servidor solo redirige a esta
 * página cuando la consulta se entregó o se guardó en disco; si algo falla, el
 * visitante se queda en el formulario con un aviso. Contar la conversión al
 * pulsar el botón inflaría el número con intentos que no produjeron nada.
 *
 * ## Una sola vez
 *
 * El efecto puede ejecutarse dos veces en desarrollo por el doble montaje de
 * React. La referencia lo impide: una visita a /gracias/ es una conversión, no
 * dos.
 */
export default function ConversionGracias() {
  const yaContada = useRef(false);

  useEffect(() => {
    if (yaContada.current) return;
    yaContada.current = true;

    // El identificador de evento lo puso el servidor al redirigir. Meta lo usa
    // para casar este evento con el que ya mandó la API de conversiones y no
    // contarlo dos veces.
    const eventId = new URLSearchParams(window.location.search).get("e");

    /*
     * Solo el dataLayer y GA4. El `Lead` de Meta lo dispara `MetaPixel`, que es
     * el único que puede esperar a que `fbq` haya cargado: si se llamara desde
     * aquí, con el script todavía en vuelo, el evento se perdería.
     */
    track("lead_confirmado", { ubicacion: "pagina-gracias", etiqueta: eventId ?? undefined });
  }, []);

  return null;
}

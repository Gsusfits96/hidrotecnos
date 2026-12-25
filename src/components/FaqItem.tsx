"use client";

import { track } from "@/lib/tracking";

/**
 * Una pregunta plegable que registra cuándo se abre.
 *
 * Por qué un componente y no un `<details>` suelto: saber **qué preguntas se
 * abren** es el dato editorial más útil de una página de FAQ. Un artículo cuyas
 * preguntas nadie despliega tiene un problema de titulación; una pregunta que se
 * abre mucho es la que debería estar más arriba.
 *
 * Se mantiene `<details>`/`<summary>` nativos, no un acordeón de JavaScript:
 * funcionan sin el script, los anuncia bien un lector de pantalla y el contenido
 * queda en el HTML para quien lo rastree. Aquí solo se añade el evento.
 */
export default function FaqItem({
  pregunta,
  respuesta,
  ubicacion,
}: {
  pregunta: string;
  respuesta: string;
  /** Página o bloque de donde viene, para agrupar los datos. */
  ubicacion: string;
}) {
  return (
    <details
      /* Lista editorial, no cajas.
         El documento de Word se reconoce en las preguntas enmarcadas una a
         una: caja con borde, otra caja con borde. La lista editorial separa
         con una línea fina y deja que el aire haga el trabajo; el acordeón
         sigue siendo nativo (`<details>`) y no cambia nada de su accesibilidad. */
      className="group border-b border-line py-4"
      onToggle={(e) => {
        // `onToggle` también dispara al cerrarse. Solo interesa la apertura.
        if ((e.currentTarget as HTMLDetailsElement).open) {
          track("faq_abierta", { contexto: pregunta.slice(0, 80), ubicacion });
        }
      }}
    >
      <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-2 text-[19px] font-bold text-brand-deep">
        <span>{pregunta}</span>
        <span aria-hidden="true" className="text-xl leading-none group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="hidden text-xl leading-none group-open:inline">
          −
        </span>
      </summary>
      <p className="max-w-[56ch] pb-5 pr-10 text-[17px] leading-[1.6] text-ink">
        {respuesta}
      </p>
    </details>
  );
}

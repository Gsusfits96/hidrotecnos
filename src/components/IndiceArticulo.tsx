"use client";

import type { EntradaIndice } from "@/lib/content/migration";
import { track } from "@/lib/tracking";

/**
 * Índice de contenidos de un artículo.
 *
 * Por qué existe: los artículos heredados tienen 8 o más secciones y 1.300
 * palabras de media. Sin índice, quien llega desde un buscador tiene que
 * desplazarse a ciegas para saber si la página responde a su pregunta, y lo
 * normal es que se vaya antes de averiguarlo.
 *
 * Tres decisiones:
 *
 *  1. **Es un `<nav>` con enlaces reales, no un menú de JavaScript.** Un índice
 *     que necesita hidratación no lo ve nadie hasta que carga el script, y el
 *     rastreador tampoco lo sigue. Con enlaces `href="#ancla"` funciona desde el
 *     primer byte y Google puede usarlo para los enlaces de salto de sección.
 *  2. **No se muestra en artículos cortos.** Con dos o tres secciones el índice
 *     estorba más de lo que ayuda; el umbral está en cuatro.
 *  3. **Va antes del cuerpo**, no flotando al costado. En un artículo de
 *     lectura, una columna lateral fija compite con el texto en pantallas
 *     medianas y desaparece en móvil, que es de donde llega la mayoría del
 *     tráfico.
 *
 * Es componente de cliente por una sola razón: medir qué secciones se abren. El
 * enlace sigue siendo un `href` normal, así que el índice funciona completo
 * aunque el JavaScript no llegue; lo único que se pierde en ese caso es el
 * evento.
 */
const MINIMO_SECCIONES = 4;

export default function IndiceArticulo({ indice }: { indice: EntradaIndice[] }) {
  if (indice.length < MINIMO_SECCIONES) return null;

  return (
    <nav
      aria-labelledby="indice-articulo"
      className="mt-6 max-w-[42rem] panel-tinte p-5 md:p-6"
    >
      <h2 id="indice-articulo" className="text-sm font-bold uppercase tracking-wide text-brand-deep">
        En esta guía
      </h2>
      <ol className="mt-3 grid gap-1.5 sm:grid-cols-2 sm:gap-x-6">
        {indice.map((entrada, i) => (
          <li key={entrada.id} className="flex gap-2 text-sm leading-snug">
            <span aria-hidden="true" className="tabular-nums text-ink-muted">
              {String(i + 1).padStart(2, "0")}
            </span>
            <a
              href={`#${entrada.id}`}
              onClick={() =>
                track("indice_usado", { contexto: entrada.texto.slice(0, 60), ubicacion: "indice" })
              }
              className="text-ink-muted underline-offset-4 hover:text-brand-deep hover:underline"
            >
              {entrada.texto}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

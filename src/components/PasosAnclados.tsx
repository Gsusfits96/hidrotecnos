"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Pasos que se recorren mientras la columna se queda anclada.
 *
 * Es el gesto que hace Apple en sus páginas de producto: a la izquierda se
 * queda el texto (o la imagen) y a la derecha pasan los pasos, de forma que el
 * visitante los lee en orden sin tener que hacer nada más que bajar. Convierte
 * una lista en un recorrido.
 *
 * Cómo está hecho, que importa más que el efecto:
 *
 *  · **Es scroll normal.** No hay scroll secuestrado ni altura falsa: la columna
 *    de pasos existe de verdad y la de al lado se ancla con `sticky`, que es CSS
 *    y no JavaScript. Quien desactive el script sigue leyendo la misma página en
 *    el mismo orden.
 *  · **No hay animación que ocultar.** El paso activo se marca con color y
 *    posición; los demás siguen visibles. Nada se esconde esperando a un
 *    observador: si el observador no dispara, se ven los cuatro.
 *  · **El estado activo sale del scroll real**, medido con un observador por
 *    paso, no de un temporizador. Lo que se lee es lo que está en pantalla.
 */

type Paso = {
  numero: string;
  titulo: string;
  texto: string;
};

export default function PasosAnclados({
  pasos,
  /** Qué se queda fijo a la izquierda mientras se recorre. */
  children,
}: {
  pasos: Paso[];
  children: React.ReactNode;
}) {
  const [activo, setActivo] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observadores = refs.current.map((el, i) => {
      if (!el) return null;
      const io = new IntersectionObserver(
        (entradas) => {
          if (entradas.some((e) => e.isIntersecting)) setActivo(i);
        },
        // La banda estrecha del centro de la pantalla es la que decide qué paso
        // está «leyéndose»: con un margen amplio, dos pasos se marcan a la vez y
        // el resaltado salta.
        { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
      );
      io.observe(el);
      return io;
    });
    return () => observadores.forEach((o) => o?.disconnect());
  }, [pasos.length]);

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* Lo que se queda fijo. */}
      <div className="lg:sticky lg:top-24 lg:self-start">{children}</div>

      {/* Lo que pasa. */}
      <ol className="space-y-3">
        {pasos.map((paso, i) => {
          const esActivo = i === activo;
          return (
            <li
              key={paso.numero}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className={[
                "rounded-lg border p-6 transition-all duration-500",
                esActivo
                  ? "border-brand bg-brand-50 shadow-card-brand"
                  : "border-line bg-surface opacity-60",
              ].join(" ")}
            >
              <span
                className={[
                  "text-sm font-bold transition-colors duration-500",
                  esActivo ? "text-brand" : "text-ink-subtle",
                ].join(" ")}
              >
                {paso.numero}
              </span>
              <h3 className="mt-1 text-lg font-bold text-brand-deep">
                {paso.titulo}
              </h3>
              <p className="mt-2 leading-relaxed text-ink-muted">
                {paso.texto}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

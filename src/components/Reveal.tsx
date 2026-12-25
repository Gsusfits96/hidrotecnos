"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/**
 * Aparición al entrar en pantalla.
 *
 * Es el gesto que hace que una página se sienta viva sin que nada parpadee: el
 * bloque entra desplazándose doce píxeles y apareciendo, una vez, y se queda
 * quieto. No se repite al subir y bajar, porque un elemento que se anima cada
 * vez que pasa por delante cansa a la tercera vez.
 *
 * Tres decisiones que importan más que la animación en sí:
 *
 *  1. **Quien pida menos movimiento, no lo ve.** Se consulta
 *     `prefers-reduced-motion` en JavaScript, no solo en CSS: si la animación la
 *     gobernara una transición de Tailwind, la regla global la dejaría a cero y
 *     el bloque se quedaría invisible esperando un cambio que ya ocurrió. Aquí
 *     se muestra directamente.
 *  2. **Sin JavaScript, se ve igual.** El estado inicial oculta el bloque, así
 *     que el layout incluye un `<noscript>` que lo devuelve a la vista. Ocultar
 *     contenido y confiar en que el script llegue es la forma más común de
 *     dejar una página en blanco.
 *  3. **Si el observador no dispara, se muestra.** Un temporizador de seguridad
 *     lo revela a los dos segundos y medio. Vale más un bloque sin animación
 *     que un bloque que nunca aparece.
 */

type Props = {
  children: ReactNode;
  /** Retardo en milisegundos, para escalonar varios bloques. */
  delay?: number;
  /** Etiqueta a renderizar. Por defecto un `div`. */
  as?: ElementType;
  className?: string;
};

export default function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Quien pide menos movimiento lo ve ya, sin transición.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    // Si el bloque ya está en pantalla al cargar (el héroe, sin ir más lejos),
    // se muestra sin esperar a que el observador avise.
    const caja = el.getBoundingClientRect();
    if (caja.top < window.innerHeight * 0.9) {
      setVisible(true);
      return;
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setVisible(true);
          observador.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    observador.observe(el);

    // Red de seguridad: nunca dejar un bloque invisible para siempre.
    const reloj = window.setTimeout(() => setVisible(true), 2500);

    return () => {
      observador.disconnect();
      window.clearTimeout(reloj);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal={visible ? "si" : "no"}
      style={{ transitionDelay: visible ? `${delay}ms` : undefined }}
      className={[
        "transition-[opacity,transform] duration-700 ease-out will-change-[opacity,transform]",
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
        className,
      ].join(" ")}
    >
      {children}
    </Tag>
  );
}

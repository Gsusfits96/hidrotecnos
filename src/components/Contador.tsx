"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Un número que sube hasta su valor cuando entra en pantalla.
 *
 * Es el recurso que usan las webs de producto para dar peso a una cifra: 76
 * artículos, 24 meses, 10 días. Contarlos hacia arriba hace que el ojo se pare,
 * que es exactamente lo que se busca con un dato que resume algo.
 *
 * Reglas que sigue, y que importan más que el efecto:
 *
 *  · **El valor real está en el HTML desde el primer momento.** Si el navegador
 *    no ejecuta el script, o si el visitante prefiere menos movimiento, se lee
 *    el número final y ya está: nada se queda en cero. El cero solo existe entre
 *    el montaje y el primer fotograma de la animación.
 *  · **No se dispara dos veces.** Un contador que vuelve a subir cada vez que
 *    pasas por delante deja de ser un dato y pasa a ser un truco.
 *  · Dura menos de un segundo y medio. Más que eso y el visitante espera a que
 *    termine en vez de leer.
 */
export default function Contador({
  valor,
  /** Texto que acompaña al número, si lo hay. */
  sufijo = "",
  prefijo = "",
  duracion = 1100,
  className = "",
}: {
  valor: number;
  sufijo?: string;
  prefijo?: string;
  duracion?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  // Arranca en el valor final: es lo que se sirve en el HTML y lo que se ve si
  // nada de esto llega a ejecutarse.
  const [mostrado, setMostrado] = useState(valor);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cuadro = 0;
    let reloj = 0;

    const observador = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        observador.disconnect();

        const inicio = performance.now();
        const paso = (ahora: number) => {
          const t = Math.min((ahora - inicio) / duracion, 1);
          // Suavizado de salida: rápido al principio, se posa al final.
          const suave = 1 - Math.pow(1 - t, 3);
          setMostrado(Math.round(valor * suave));
          if (t < 1) cuadro = requestAnimationFrame(paso);
        };

        setMostrado(0);
        cuadro = requestAnimationFrame(paso);
      },
      { threshold: 0.4 },
    );
    observador.observe(el);

    // Si el observador no dispara, el número se queda como estaba: el valor
    // final. Nunca en cero.
    reloj = window.setTimeout(() => {
      setMostrado((m) => (m === 0 ? valor : m));
    }, 3000);

    return () => {
      observador.disconnect();
      cancelAnimationFrame(cuadro);
      window.clearTimeout(reloj);
    };
  }, [valor, duracion]);

  return (
    <span ref={ref} className={className}>
      {prefijo}
      {mostrado}
      {sufijo}
    </span>
  );
}

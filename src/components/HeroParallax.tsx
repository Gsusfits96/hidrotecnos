"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Héroe con vídeo de fondo y parallax.
 *
 * El vídeo se mueve más despacio que la página (un tercio de la velocidad del
 * scroll) y el texto se desvanece al subir. Es lo que hace que la portada se
 * sienta con profundidad en lugar de ser una imagen plana que se va hacia
 * arriba. Abajo hay un degradado que disuelve el vídeo en el contenido, para que
 * no termine en un corte seco.
 *
 * Cuatro decisiones que importan más que el efecto:
 *
 *  · **Un póster pinta la primera pantalla.** El vídeo son megabytes; el póster
 *    son kilobytes. Con `poster`, el navegador enseña el fotograma de inmediato
 *    y el vídeo entra después, así que el héroe nunca aparece en negro ni retrasa
 *    el primer pintado.
 *  · **Quien pida menos movimiento, ve el póster y nada más.** No se reproduce
 *    el vídeo ni se aplica el parallax. Un vídeo en bucle es exactamente lo que
 *    esa preferencia existe para evitar.
 *  · **Sin JavaScript, se ve igual.** El vídeo y el texto están en el HTML; el
 *    parallax solo añade el desplazamiento. Si el script no llega, la sección se
 *    ve entera y quieta.
 *  · **Se escribe con `transform`, no con `top`.** Va en la capa que compone la
 *    GPU; tocar propiedades de posición en cada fotograma del scroll es la forma
 *    habitual de que un parallax vaya a tirones.
 */

export default function HeroParallax({ children }: { children: ReactNode }) {
  const seccion = useRef<HTMLElement | null>(null);
  const capa = useRef<HTMLDivElement | null>(null);
  const contenido = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const s = seccion.current;
    const c = capa.current;
    const t = contenido.current;
    if (!s || !c || !t) return;

    const video = c.querySelector("video");

    // Menos movimiento: se queda el póster y no se reproduce nada.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video?.pause();
      return;
    }

    // El vídeo arranca aquí y no con `autoPlay`: así no compite con el primer
    // pintado de la página, que es lo que decide si el héroe se siente rápido.
    // La promesa se ignora a propósito (un navegador puede rechazar el arranque
    // automático y eso no es un error que haya que contar) y queda el póster.
    if (video) {
      video.play().catch(() => {
        /* sin reproducción automática: se queda el póster */
      });
    }

    let pendiente = false;

    const pinta = () => {
      pendiente = false;
      const alto = s.offsetHeight;
      const y = Math.min(Math.max(window.scrollY, 0), alto);
      const avance = y / alto;

      // La capa baja a un tercio de la velocidad: eso es el parallax.
      c.style.transform = `translate3d(0, ${(y * 0.34).toFixed(1)}px, 0) scale(${(1 + avance * 0.08).toFixed(3)})`;
      // El texto se va antes que el vídeo, para que no se solapen al final.
      t.style.opacity = String(Math.max(0, 1 - avance * 1.6));
      t.style.transform = `translate3d(0, ${(-y * 0.12).toFixed(1)}px, 0)`;
    };

    const alScroll = () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(pinta);
    };

    pinta();
    window.addEventListener("scroll", alScroll, { passive: true });
    window.addEventListener("resize", alScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", alScroll);
      window.removeEventListener("resize", alScroll);
    };
  }, []);

  return (
    <section
      ref={seccion}
      data-hero="inicio"
      // El héroe sube por debajo de la cabecera para que el vídeo llegue al
      // borde superior de la ventana. Por eso lleva margen negativo y crece en
      // la misma medida: sin las dos cosas, o queda un hueco blanco arriba o el
      // vídeo termina antes del pliegue. El alto de la cabecera es 4rem en móvil
      // y 5rem a partir de escritorio.
      //
      // Es `min-h` y no `h` a propósito: en una pantalla baja, con el titular, los
      // botones y la franja de certificaciones, el contenido puede pasar de la
      // altura de la ventana. Con altura fija se recortaría (la sección lleva
      // `overflow-hidden`) y la franja quedaría fuera. Creciendo, se ve todo.
      className="relative isolate -mt-10 flex min-h-[calc(100svh+4rem)] items-center overflow-hidden bg-brand-900 md:-mt-12 md:min-h-[calc(100svh+5rem)]"
    >
      {/* La capa que se mueve. */}
      <div ref={capa} className="absolute inset-0 -z-10 will-change-transform">
        {/* `preload="none"` a propósito: el póster son 53 KB y el vídeo 3,7 MB.
            Con carga diferida, la primera pantalla se pinta con el póster y el
            vídeo entra después, cuando el script lo arranca. Si el script no
            llega, queda el póster: se ve el héroe igual, sin movimiento. */}
        <video
          poster="/video/hero-poster.webp"
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className="h-full w-full object-cover"
        >
          <source src="/video/hero.webm" type="video/webm" />
          <source src="/video/hero.mp4" type="video/mp4" />
        </video>
      </div>

      {/* El velo. Sin esto, el texto blanco se pierde sobre los planos claros
          del vídeo, y el vídeo cambia de claro a oscuro sin avisar. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/30 to-black/70"
      />

      <div ref={contenido} className="container-page relative w-full pt-10 md:pt-12">
        {children}
      </div>

      {/* La transición al contenido: el vídeo se disuelve en el fondo del sitio
          en lugar de cortarse. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-surface via-surface/70 to-transparent"
      />
    </section>
  );
}

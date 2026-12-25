"use client";

import { useEffect } from "react";

/**
 * Aparición de los bloques al entrar en pantalla, para todo el sitio.
 *
 * ## Un solo observador, no uno por bloque
 *
 * El componente `Reveal` monta un `IntersectionObserver` por cada bloque que
 * envuelve, y tiene su lógica de respaldo. Eso está bien para cuatro bloques y
 * no para una página de 14.500 px con decenas: un observador por elemento es
 * un objeto por elemento, y cada uno se desconecta por su cuenta.
 *
 * Aquí hay **un** observador para toda la página. Recoge los elementos marcados
 * una vez al montar y los va soltando (`unobserve`) a medida que aparecen, así
 * que en cuanto se ha recorrido la página el observador se queda sin trabajo.
 *
 * ## Qué se anima
 *
 * No hace falta marcar cada tarjeta a mano en cada componente. El observador
 * busca:
 *
 *   · `[data-encabezado]`: el titular de cada sección. Una sola marca cubre los
 *     títulos de todas las páginas.
 *   · `.panel` y `article.tarjeta`: las tarjetas, que son la mayoría del
 *     contenido repetido del sitio.
 *   · `li` y `div` dentro de una rejilla o una lista corta: los pasos, las
 *     cifras, los términos del glosario.
 *
 * Con eso, cualquier página que use el sistema se anima sin tocar su código.
 *
 * ## Las tres garantías que importan más que la animación
 *
 *  1. **Nada se oculta sin JavaScript.** El estado inicial (opacidad 0) solo se
 *     aplica cuando este componente ha puesto `data-animaciones="si"` en
 *     `<html>`. Si el script no llega, no se ejecuta o falla, el CSS no oculta
 *     nada y la página se ve completa. Es la diferencia entre un realce y una
 *     página en blanco.
 *  2. **Quien pide menos movimiento no ve ninguna.** Se consulta
 *     `prefers-reduced-motion` antes de marcar, así que no hay ni transición.
 *  3. **Red de seguridad.** Si el observador no dispara (un elemento dentro de
 *     un contenedor con `overflow` raro, por ejemplo), un temporizador revela
 *     todo a los tres segundos. Nunca queda un bloque invisible para siempre.
 *
 * ## El escalonado
 *
 * Cada elemento recibe `--i`, su posición entre sus hermanos, y el CSS lo usa
 * para retrasar la entrada. Se corta a ocho: a partir de ahí el retraso deja de
 * aportar y solo hace esperar.
 */
const SELECTOR = [
  /*
   * `[data-encabezado]` y no `[data-aparece]`.
   *
   * La marca `data-aparece` la pone ESTE componente, en el navegador, solo en
   * los elementos que ha decidido animar. Si el marcado del servidor la lleva
   * de antemano, un elemento que el filtro descarta (por estar ya en pantalla)
   * se queda con la marca puesta y sin `data-visible`, y el CSS lo oculta para
   * siempre. Es lo que pasaba en /equipos/: dos elementos invisibles al final
   * del recorrido.
   */
  "[data-encabezado]",
  ".panel",
  "article.tarjeta",
  "main ul.grid > li",
  "main ol.grid > li",
  "main dl.grid > div",
  ".grid > article",
  // Los artículos y las políticas son prosa: se anima cada bloque de nivel
  // superior (párrafos, listas, tablas), no cada palabra. Animando el texto
  // corrido párrafo a párrafo la lectura se siente entrecortada.
  ".prose-editorial > *",
  // Las páginas legales no usan tarjetas: son apartados con ancla. El `id` es
  // lo que los distingue de un `section` cualquiera, y animarlos por apartado
  // es lo que hace legible una página de 6.400 px de texto seguido.
  "main section[id]",
].join(",");

/** Tope del escalonado. Más de ocho pasos se siente lento, no elegante. */
const MAXIMO_ESCALON = 8;

export default function AnimacionesDeEntrada() {
  useEffect(() => {
    const raiz = document.documentElement;

    // Sin movimiento preferido, sin observador y sin marcar nada.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Navegadores sin IntersectionObserver: se queda todo visible. No se marca
    // `data-animaciones`, así que el CSS no oculta nada.
    if (!("IntersectionObserver" in window)) return;

    const elementos = Array.from(
      document.querySelectorAll<HTMLElement>(SELECTOR),
    ).filter((el) => {
      // Fuera del contenido (cabecera, pie, banner) no se anima: son zonas que
      // el visitante espera quietas, y el banner de cookies aparecería tarde.
      if (!el.closest("main")) return false;
      // Las páginas aprobadas por el cliente se ven tal cual su maqueta, que no
      // tiene animaciones de entrada.
      if (el.closest(".pa")) return false;
      // Los que ya están en el primer pantallazo no se animan: animar lo que el
      // visitante ya está mirando al cargar retrasa la lectura sin aportar nada.
      const caja = el.getBoundingClientRect();
      if (caja.top < window.innerHeight * 0.85) return false;
      return true;
    });

    if (elementos.length === 0) return;

    // Se marca el documento antes de que el CSS aplique el estado inicial. A
    // partir de aquí solo se ocultan los elementos de la lista, que son
    // exactamente los que el observador va a revelar.
    raiz.setAttribute("data-animaciones", "si");

    // Escalonado por posición entre hermanos.
    const contadores = new Map<Element | null, number>();
    for (const el of elementos) {
      const padre = el.parentElement;
      const n = contadores.get(padre) ?? 0;
      el.style.setProperty("--i", String(Math.min(n, MAXIMO_ESCALON)));
      contadores.set(padre, n + 1);
      el.setAttribute("data-aparece", "");
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          (entrada.target as HTMLElement).setAttribute("data-visible", "si");
          observador.unobserve(entrada.target);
        }
      },
      {
        // Un poco antes de que el borde inferior llegue al elemento: cuando el
        // visitante lo ve, la animación ya ha terminado.
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.01,
      },
    );

    for (const el of elementos) observador.observe(el);

    // Red de seguridad: si algo no se reveló, se revela todo.
    const reloj = window.setTimeout(() => {
      for (const el of elementos) {
        if (!el.hasAttribute("data-visible")) el.setAttribute("data-visible", "si");
      }
    }, 3000);

    return () => {
      observador.disconnect();
      window.clearTimeout(reloj);
    };
  }, []);

  return null;
}

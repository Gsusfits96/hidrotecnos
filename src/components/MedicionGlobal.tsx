"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { track } from "@/lib/tracking";

/**
 * Medición que no pertenece a ningún componente concreto.
 *
 * Tres cosas que solo se pueden medir escuchando el documento entero, y que en
 * conjunto responden a la pregunta que ningún evento de clic contesta: **¿el
 * contenido se lee?**
 *
 *  1. **Profundidad de scroll.** 25, 50, 75 y 100 por ciento, cada uno una sola
 *     vez por página. Es el indicador más barato de si una guía sirve: un
 *     artículo con muchas visitas y pocas llegadas al 75% tiene un problema de
 *     título o de entradilla, no de tráfico.
 *  2. **Enlaces salientes.** A qué dominios se va la gente (mapas, redes,
 *     fabricantes). Se registra el dominio, nunca la URL completa: una URL puede
 *     llevar datos en los parámetros.
 *  3. **Artículo leído.** Se dispara al llegar al 75% de scroll en una página de
 *     artículo. Es la señal de lectura real, distinta de la visita.
 *
 * ## Por qué delegación y no un manejador por enlace
 *
 * El menú superpuesto, el pie y los artículos montan decenas de enlaces. Un
 * manejador por enlace son decenas de funciones y de listeners; uno solo en el
 * documento los cubre todos, incluidos los que se montan después.
 *
 * ## Coste
 *
 * Un listener de scroll con `passive` y un listener de clic. Ninguno bloquea el
 * desplazamiento ni la navegación. El scroll se calcula sobre el documento, no
 * sobre cada elemento, para que no fuerce un reflow por evento.
 */

/** Umbrales de scroll, en porcentaje. */
const UMBRALES = [25, 50, 75, 100] as const;

/**
 * ¿La ruta es un artículo?
 *
 * En esta arquitectura los artículos viven a dos niveles (`/grupo/slug/`), y las
 * páginas que no lo son a esa profundidad están en esta lista. Se enumeran en vez
 * de deducirlas porque una heurística acabaría contando como artículo la página
 * de contacto, que no se lee como una guía.
 */
const NO_SON_ARTICULO = new Set([
  "/hidrotecnos/contacto/",
  "/hidrotecnos/equipo/",
  "/recursos/hogar/",
  "/recursos/oficina/",
  "/recursos/calculadoras/",
  "/calidad/certificaciones/",
  "/calidad/fichas-tecnicas/",
  "/calidad/laboratorio/",
  "/calidad/metodologia/",
  "/planes/precios/",
  "/planes/comparativa/",
  "/planes/suscripcion/",
  "/planes/alquiler-opcion-a-compra/",
  "/planes/venta/",
  "/equipos/modelos/",
  "/equipos/llenadores-de-botellas/",
  "/equipos/osmosis-inversa/",
  "/equipos/fuentes-touchless/",
]);

function esArticulo(ruta: string): boolean {
  const partes = ruta.split("/").filter(Boolean);
  if (partes.length !== 2) return false;
  return !NO_SON_ARTICULO.has(ruta);
}

export default function MedicionGlobal() {
  const ruta = usePathname();
  const alcanzados = useRef<Set<number>>(new Set());
  const medido = useRef(false);

  // Reinicia el estado en cada navegación: una página nueva vuelve a empezar.
  useEffect(() => {
    alcanzados.current = new Set();
    medido.current = false;
  }, [ruta]);

  useEffect(() => {
    let pendiente = false;

    function alDesplazar() {
      // Se agrupa en un frame: el scroll dispara decenas de eventos por segundo
      // y calcular la posición en cada uno es trabajo tirado.
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => {
        pendiente = false;
        const alto = document.documentElement.scrollHeight - window.innerHeight;
        if (alto <= 0) return;
        const porcentaje = Math.min(100, Math.round((window.scrollY / alto) * 100));

        for (const umbral of UMBRALES) {
          if (porcentaje >= umbral && !alcanzados.current.has(umbral)) {
            alcanzados.current.add(umbral);
            track("scroll_profundidad", { porcentaje: umbral });
          }
        }

        if (porcentaje >= 75 && !medido.current && esArticulo(ruta)) {
          medido.current = true;
          track("articulo_leido", { ubicacion: "articulo", porcentaje: 75 });
        }
      });
    }

    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, [ruta]);

  useEffect(() => {
    function alPulsar(e: MouseEvent) {
      const enlace = (e.target as HTMLElement | null)?.closest?.("a");
      if (!enlace) return;
      const href = enlace.getAttribute("href");
      if (!href || !/^https?:/i.test(href)) return;

      let destino = "";
      try {
        destino = new URL(href).hostname.replace(/^www\./, "");
        // Los enlaces propios no son salientes, aunque vengan con dominio
        // absoluto (canonical, datos estructurados).
        if (destino.endsWith("hidrotecnos.com")) return;
      } catch {
        return;
      }

      track("enlace_saliente", { destino, etiqueta: (enlace.textContent ?? "").trim().slice(0, 60) });
    }

    document.addEventListener("click", alPulsar);
    return () => document.removeEventListener("click", alPulsar);
  }, []);

  return null;
}

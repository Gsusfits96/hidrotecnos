"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { etapas } from "@/lib/etapas";

/**
 * Recorrido anclado por las cuatro etapas.
 *
 * Es el gesto que hace Apple en sus páginas de producto: se queda la imagen y
 * van pasando los textos al lado, de forma que el visitante recorre el sistema
 * sin hacer nada más que bajar. Convierte una rejilla de cuatro tarjetas (que se
 * leen o no) en una secuencia que se sigue.
 *
 * En escritorio son dos columnas: la ilustración cuadrada anclada a la izquierda
 * y los textos pasando por la derecha.
 *
 * **En móvil eso no funcionaba**, y el arreglo no era de estilos sino de dónde
 * está la imagen. Con una sola columna, la ilustración quedaba arriba del todo y
 * se iba con el scroll: el visitante veía un dibujo, cuatro cajas y ninguna
 * relación entre ellos. El cambio de etapa ocurría fuera de la pantalla, así que
 * el efecto que da sentido a la sección no se veía.
 *
 * Lo que se hace en su lugar:
 *
 *  · **La ilustración va en una franja pegada bajo la cabecera**, baja, con el
 *    nombre de la etapa y los puntos de avance. Se queda mientras los textos
 *    pasan, que es exactamente lo que hace la columna de escritorio.
 *  · **Las tarjetas no se atenúan.** En escritorio la imagen fija explica por sí
 *    sola cuál está activa, así que atenuar el resto ayuda. En un teléfono, tres
 *    de cuatro tarjetas al 50% dejan la sección lavada y cuesta leerla. Se
 *    distingue solo la activa, por borde y fondo.
 *  · **Las etapas se encadenan con una línea** entre tarjeta y tarjeta. Es el
 *    «en serie» del título: sin ella son cuatro cajas sueltas.
 *
 * Tres decisiones que importan más que el efecto:
 *
 *  · **Es scroll normal.** La columna de textos existe de verdad, con su altura,
 *    y la de la izquierda se ancla con `sticky`, que es CSS. No hay scroll
 *    secuestrado ni alturas falsas: quien desactive el script sigue leyendo la
 *    misma página en el mismo orden. Lo único que hace el script es decidir qué
 *    etapa se marca, y lo hace escuchando el scroll como la cabecera, no con un
 *    observador de intersección: la banda donde una etapa cuenta como leída
 *    depende de la maquetación, y con un margen fijo la primera etapa se
 *    quedaba fuera en móvil.
 *  · **Nada se esconde.** Los cuatro textos están siempre visibles; el que toca
 *    se marca. Si el script no corriera, se verían los cuatro igual.
 *  · **Sin JavaScript sigue funcionando.** El primero viene marcado por defecto,
 *    así que la franja nunca aparece vacía, ni siquiera en el HTML servido.
 *
 * La ilustración se escribe una vez por sitio donde se ve (la franja y la
 * columna) y no se duplica para quien lee con lector de pantalla: una de las dos
 * está con `display: none` en cada ancho, así que solo una existe para la
 * máquina.
 */

export default function RecorridoAnclado({
  detallado = false,
}: {
  /**
   * Si se muestran también el «por qué va aquí» de cada etapa.
   *
   * En la portada no: allí el recorrido es para mirar, y cada etapa lleva una
   * sola línea. En /tecnologia/ sí, porque esa página existe justamente para
   * explicar, y sin el motivo el recorrido se queda en una lista de nombres.
   */
  detallado?: boolean;
} = {}) {
  const [activo, setActivo] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const franjaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const tarjetas = refs.current.filter(Boolean) as HTMLLIElement[];
    if (tarjetas.length === 0) return;

    let pendiente = false;

    /**
     * Qué etapa se está leyendo.
     *
     * Se decide por una banda horizontal de la ventana, y **la banda no es la
     * misma en los dos anchos porque la maquetación tampoco lo es**:
     *
     *  · En escritorio las tarjetas miden 45vh y la ilustración se queda fija a
     *    la izquierda, así que la que manda es la que está delante, en el
     *    centro de la pantalla. Es la banda de siempre.
     *
     *  · En móvil las tarjetas son cortas y la franja ocupa la parte de arriba.
     *    Con la banda del centro, al entrar en la sección ya estaba marcada la
     *    segunda etapa y la primera no llegaba a verse nunca: el recorrido
     *    empezaba por el medio. Aquí la banda va justo debajo de la franja, que
     *    es donde el visitante está mirando.
     *
     * Si ninguna tarjeta toca la banda, se queda la que estaba: así la franja
     * nunca aparece vacía al pasar por un hueco entre dos etapas.
     */
    const pinta = () => {
      pendiente = false;
      const alto = window.innerHeight;
      const escritorio = window.matchMedia("(min-width: 1024px)").matches;

      const banda = escritorio
        ? { arriba: alto * 0.45, abajo: alto * 0.55 }
        : (() => {
            const debajo = (franjaRef.current?.getBoundingClientRect().bottom ?? 0) + 24;
            return { arriba: debajo, abajo: debajo + Math.max(60, alto * 0.1) };
          })();

      let elegida = -1;
      tarjetas.forEach((tarjeta, i) => {
        const r = tarjeta.getBoundingClientRect();
        if (r.bottom >= banda.arriba && r.top <= banda.abajo) elegida = i;
      });
      if (elegida >= 0) setActivo(elegida);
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

  const etapa = etapas[activo] ?? etapas[0];
  const total = etapas.length;

  /** Los puntos de avance: dicen por dónde va sin ocupar sitio. */
  const puntos = (
    <span aria-hidden="true" className="flex shrink-0 gap-1.5">
      {etapas.map((e, i) => (
        <span
          key={e.numero}
          className={[
            "h-1.5 rounded-full transition-all duration-500",
            i === activo ? "w-6 bg-brand" : "w-1.5 bg-brand-200",
          ].join(" ")}
        />
      ))}
    </span>
  );

  return (
    <div className="mt-8" data-recorrido>
      {/* Lo que se queda fijo en móvil: una franja baja pegada bajo la cabecera
          (`top-16` es lo que mide la cabecera en móvil). Los márgenes negativos
          la llevan de borde a borde; el relleno la devuelve a su sitio. */}
      <div
        ref={franjaRef}
        className="sticky top-[84px] z-20 -mx-[5vw] mb-5 border-b border-line bg-surface-alt/95 px-5 py-3 backdrop-blur lg:hidden"
        data-etapa={etapa.numero}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-white">
            <Image
              key={etapa.imagen.src}
              src={etapa.imagen.src}
              alt={etapa.imagen.alt}
              width={etapa.imagen.width}
              height={etapa.imagen.height}
              sizes="48px"
              className="h-9 w-auto animate-aparecer object-contain"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-brand">
              Etapa {etapa.numero} de {total}
            </span>
            <span className="block truncate font-bold text-brand-deep">
              {etapa.nombre}
            </span>
          </span>
          {puntos}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-16">
        {/* Lo que se queda fijo en escritorio. */}
        <div className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
            {/* La imagen cambia con la etapa activa. `key` fuerza el remontaje
                para que la transición de opacidad se dispare de nuevo. */}
            <Image
              key={etapa.imagen.src}
              src={etapa.imagen.src}
              alt={etapa.imagen.alt}
              width={etapa.imagen.width}
              height={etapa.imagen.height}
              sizes="(max-width: 1024px) 100vw, 520px"
              className="h-[70%] w-auto animate-aparecer object-contain"
            />

            <span className="absolute left-6 top-6 rounded-full bg-surface/90 px-4 py-1.5 text-sm font-bold text-brand-deep backdrop-blur">
              Etapa {etapa.numero}
            </span>

            <span className="absolute bottom-6">{puntos}</span>
          </div>
        </div>

        {/* Lo que pasa. */}
        <ol className="space-y-4">
          {etapas.map((e, i) => {
            const esActiva = i === activo;
            return (
              <li
                key={e.numero}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className={[
                  "relative rounded-[20px] border p-6 transition-all duration-500",
                  "lg:min-h-[45vh] lg:flex lg:flex-col lg:justify-center",
                  // La línea que encadena una etapa con la siguiente. Ocupa el
                  // hueco que deja `space-y-4` y no existe ni en la última ni en
                  // escritorio, donde la columna fija ya cuenta la secuencia.
                  "after:absolute after:left-1/2 after:top-full after:h-4 after:w-0.5 after:-translate-x-1/2 after:bg-brand-200 after:content-['']",
                  "last:after:hidden lg:after:hidden",
                  esActiva
                    ? "border-brand bg-brand-50 shadow-card-brand"
                    : // El atenuado es cosa de escritorio: allí la ilustración
                      // fija dice cuál toca, y aquí dejaría tres de cuatro
                      // tarjetas a medio leer.
                      "border-line bg-surface lg:opacity-50",
                ].join(" ")}
              >
                <span
                  className={[
                    "text-sm font-bold transition-colors duration-500",
                    esActiva ? "text-brand" : "text-ink-subtle",
                  ].join(" ")}
                >
                  Etapa {e.numero}
                </span>
                <h3 className="mt-1 text-2xl font-bold tracking-tight text-brand-deep">
                  {e.nombre}
                </h3>
                {/* En la portada, una sola línea por etapa: el «por qué va aquí»
                    convertiría el gesto en un artículo. En /tecnologia/ se
                    muestra, porque ahí el detalle es el contenido. */}
                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{e.retiene}</p>
                {detallado && (
                  <p className="mt-3 leading-relaxed text-ink-subtle">
                    {e.porque}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

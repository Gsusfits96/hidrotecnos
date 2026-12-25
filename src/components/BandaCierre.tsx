import { Encabezado, PROFUNDO } from "@/components/Encabezado";

/**
 * Banda de cierre o de pausa.
 *
 * Es el gesto de la portada: un bloque de azul profundo con el texto en blanco
 * y el botón claro, que corta la página y vuelve a enganchar. En una página
 * larga de texto, una sola de estas bandas a mitad de recorrido hace más por la
 * lectura que cualquier adorno: marca un antes y un después.
 *
 * Va como máximo una vez por página. Dos bandas iguales dejan de ser un acento
 * y se convierten en el fondo.
 *
 * El dibujo son dos gotas trazadas, no una fotografía: sobre azul profundo, la
 * gota recortada del cliente trae fondo blanco y se vería el rectángulo. Trazada
 * en blanco al 10%, da profundidad sin traer un bloque de otro color.
 */
export default function BandaCierre({
  titulo,
  entrada,
  cta,
  href,
  className = "",
}: {
  titulo: string;
  entrada?: string;
  cta: string;
  href: string;
  className?: string;
}) {
  return (
    <div
      className={`relative isolate overflow-hidden rounded-[20px] px-6 py-11 md:px-12 md:py-14 ${className}`}
      style={{ background: PROFUNDO }}
    >
      {/* Decoración: dos gotas grandes, trazadas. `aria-hidden` y sin
          interacción: no son contenido. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="pointer-events-none absolute -right-10 -top-16 h-[280px] w-[280px] text-white/[0.09] md:-right-6 md:h-[360px] md:w-[360px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M100 22c30 36 54 62 54 90a54 54 0 0 1-108 0c0-28 24-54 54-90Z" />
        <path d="M138 8c12 15 22 25 22 36a22 22 0 0 1-44 0c0-11 10-21 22-36Z" />
      </svg>

      <div className="relative">
        <Encabezado claro centrado titulo={titulo} entrada={entrada} />
        {/*
          El botón va dentro de un párrafo centrado, no suelto.

          `.boton-claro` es un `inline-flex` con `width: fit-content`, así que
          se coloca donde empieza la línea de texto: con el encabezado centrado
          y el botón fuera de él, el botón quedaba pegado al borde izquierdo y
          el bloque se veía desequilibrado. Con `text-center` en el contenedor,
          la píldora se centra con el mismo eje que el titular.
        */}
        <p className="mt-7 text-center">
          <a href={href} className="boton-claro">
            {cta}
          </a>
        </p>
      </div>
    </div>
  );
}

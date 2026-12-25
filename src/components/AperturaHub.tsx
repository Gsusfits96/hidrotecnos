import Image from "next/image";
import type { ReactNode } from "react";

import { Encabezado } from "@/components/Encabezado";

/**
 * Apertura de un hub: el titular a la izquierda y una fotografía a la derecha.
 *
 * Es la composición del héroe de la portada, en versión compacta. La portada se
 * siente terminada porque el ojo aterriza en la fotografía; los hubs abrían con
 * antetítulo, titular y párrafo, tres bloques de texto seguidos, y por eso se
 * leían como documentos. Con la imagen al lado, la página empieza igual que la
 * portada y el resto se lee como continuación de algo.
 *
 * ## La altura de la foto está fijada, y no es un capricho
 *
 * Primero se maquetó con una proporción (4:3) y las columnas alineadas arriba.
 * Medido en el navegador: la foto pedía 406 px y el texto ocupaba 123, así que
 * quedaban **284 px de blanco** debajo del titular. En una página que empieza
 * así, ese hueco se lee como un bloque que no cargó.
 *
 * Ahora la foto tiene alto fijo por punto de ruptura y el texto se centra
 * contra ella, así que el aire sobrante se reparte arriba y abajo en vez de
 * amontonarse en un solo sitio. Y lo que de verdad cierra el hueco es
 * `children`: las cifras del hub caben en la columna de texto, donde estaban
 * vacías, en lugar de ocupar una sección entera más abajo.
 *
 * Solo se usa donde hay una fotografía del cliente que aporte. Un hub que no
 * tiene foto buena no lleva una de relleno: ahí el punto focal lo pone un
 * bloque interactivo o una cita.
 */
export default function AperturaHub({
  antetitulo,
  titulo,
  entrada,
  foto,
  children,
}: {
  antetitulo?: string;
  titulo: string;
  entrada?: string;
  foto?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    /**
     * `cover` para fotografías, que llenan el marco. `contain` para recortes
     * sobre fondo blanco (un cartucho, una persona sin fondo): con `cover` el
     * recorte se comería medio producto.
     */
    encaje?: "cover" | "contain";
  };
  /** Contenido bajo la entrada: las cifras, enlaces, una llamada a la acción. */
  children?: ReactNode;
}) {
  return (
    /* Sin foto, una sola columna: cobertura y casos son hubs sin imagen de
       apertura, y la rejilla de dos columnas les dejaba la derecha vacía.
       Con foto, el texto ocupa la izquierda y la imagen la derecha. */
    <div
      className={
        foto
          ? "grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12"
          : "grid"
      }
    >
      <div className="text-center">
        <Encabezado
          nivel={1}
          antetitulo={antetitulo}
          titulo={titulo}
          entrada={entrada}
        />
        {children}
      </div>

      {foto && (
        <figure className="relative h-[240px] overflow-hidden rounded-[16px] border border-[#E2EEF3] sm:h-[300px] lg:h-[360px]">
          <Image
            src={foto.src}
            alt={foto.alt}
            width={foto.width}
            height={foto.height}
            sizes="(max-width: 1024px) 94vw, 620px"
            /* `priority`: en un hub esta foto es el candidato a LCP. Sin la
               marca, el navegador la descubre tarde y el titular, que es texto,
               le gana el turno. */
            priority
            className={`foto-zoom h-full w-full ${
              foto.encaje === "contain"
                ? "bg-white object-contain p-6"
                : "object-cover"
            }`}
          />
        </figure>
      )}
    </div>
  );
}

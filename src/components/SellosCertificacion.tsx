import Image from "next/image";

import { sellos } from "@/lib/sellos";

/**
 * Escalas.
 *
 * `heroe` es la del primer pantallazo: el sello pasa de 44 a 88 px en
 * escritorio, el doble, porque en el héroe tienen que leerse sin buscarlos.
 * En móvil se queda en 56: el héroe mide 692 px de alto y una fila de sellos de
 * 88 px empujaría el titular fuera de pantalla.
 *
 * `panel` es la de una tarjeta de contenido, donde no compiten por atención y
 * basta con que se lean.
 */
const ESCALAS = {
  heroe: {
    img: "h-14 md:h-[5.5rem]",
    hueco: "gap-x-4 gap-y-3 md:gap-x-7 md:gap-y-4",
    sizes: "(max-width: 767px) 64px, 110px",
  },
  panel: {
    img: "h-14 md:h-20",
    hueco: "gap-x-4 gap-y-3 md:gap-x-6",
    sizes: "(max-width: 767px) 64px, 90px",
  },
} as const;

export type EscalaSellos = keyof typeof ESCALAS;

type Props = {
  escala?: EscalaSellos;
  /** `claro` cuando el fondo es claro; `oscuro` cuando hay fotografía detrás. */
  tono?: "claro" | "oscuro";
  /**
   * Centrado para cuando la fila vive bajo un texto centrado, como en
   * «Certificaciones». En el héroe se queda a la izquierda, que es donde va
   * el titular.
   */
  centrado?: boolean;
};

export default function SellosCertificacion({
  escala = "heroe",
  tono = "oscuro",
  centrado = false,
}: Props) {
  const estilo = ESCALAS[escala];

  return (
    <ul
      className={`flex flex-wrap items-center ${estilo.hueco} ${
        centrado ? "justify-center" : ""
      }`}
    >
      {sellos.map((sello, indice) => (
        <li
          key={sello.src}
          className="sello relative"
          style={{ animationDelay: `${120 + indice * 90}ms` }}
        >
          <Image
            src={sello.src}
            alt={sello.alt}
            width={sello.width}
            height={sello.height}
            sizes={estilo.sizes}
            className={`sello-marca w-auto object-contain ${estilo.img}`}
          />
          <span
            aria-hidden="true"
            className="sello-nombre pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-bold leading-none shadow-sm"
            style={
              tono === "claro"
                ? { background: "#024EA2", color: "#ffffff" }
                : { background: "rgba(2, 78, 162, 0.92)", color: "#ffffff" }
            }
          >
            {sello.nombre}
          </span>
        </li>
      ))}
    </ul>
  );
}

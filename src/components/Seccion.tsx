import type { ReactNode } from "react";

/**
 * Una sección de página, con el ritmo y la banda de la portada.
 *
 * La portada se compone de secciones separadas por `py-4 md:py-6`, alternando
 * blanco con el azul muy claro (#F4FAFC), y todas dentro de `container-page`.
 * Ese ritmo es lo que hace que la página se lea como una sola pieza en vez de
 * como bloques pegados, y hasta ahora solo existía en la portada: el resto del
 * sitio apilaba bloques con `mt-8` sobre un blanco continuo.
 *
 * Se declara una vez aquí para que no se pueda quedar una sección atrás. El
 * componente no decide el contenido ni el encabezado: eso sigue siendo de cada
 * página, con `Encabezado`.
 *
 * # El ritmo tiene tres niveles, y cada uno significa una cosa
 *
 * El primer montaje usaba `py-4 md:py-6` (24 px) en todas las secciones. Medido
 * en la portada: seis de nueve secciones con 24 px exactos, y convivían una de
 * 841 px y otra de 279 px con el mismo aire. En una página de 6.727 px, 24 px
 * son el 0,36 % del recorrido: la separación entre dos párrafos, no entre dos
 * capítulos. Con el aire constante, el ojo no encuentra las articulaciones y la
 * página se lee como una lista.
 *
 * El aire no se elige por gusto: **es proporcional al salto de tema**.
 *
 *   · `seguido`  24 px. Dos bloques del mismo asunto que se siguen.
 *   · `cambio`   64 px en escritorio. Cambia el asunto dentro de la página.
 *   · `capitulo` 112 px en escritorio. Empieza otra cosa.
 *
 * `capitulo` se usa dos o tres veces por página como mucho. Si se usa en todas,
 * vuelve a ser constante y se pierde otra vez.
 *
 * `ancho`:
 *   · `pagina`   el ancho del sitio (90%, hasta 90rem). Es el de casi todo.
 *   · `angosto`  columna de lectura de 46rem, centrada. Para texto corrido,
 *                políticas y glosarios, donde la medida manda.
 *   · `amplio`   1200 px, el que usa la portada para las dos tarjetas de
 *                producto. Sirve cuando el contenido es de dos columnas.
 */
const RITMOS = {
  seguido: "py-4 md:py-6",
  cambio: "py-10 md:py-12",
  capitulo: "py-12 md:py-20",
} as const;

export type Ritmo = keyof typeof RITMOS;
const ANCHOS = {
  pagina: "container-page",
  angosto: "mx-auto w-full max-w-[46rem] px-6",
  amplio: "mx-auto w-[90%] max-w-[1200px]",
} as const;

export default function Seccion({
  children,
  tinte = false,
  ancho = "pagina",
  ritmo = "cambio",
  id,
  etiquetada,
  className = "",
}: {
  children: ReactNode;
  /** Fondo alterno de la portada. Alternar dos secciones seguidas no aporta. */
  tinte?: boolean;
  ancho?: keyof typeof ANCHOS;
  /**
   * Cuánto aire lleva la sección. Por defecto `cambio`, porque una sección
   * nueva normalmente es un asunto nuevo; `seguido` es la excepción que hay que
   * pedir a propósito.
   */
  ritmo?: Ritmo;
  id?: string;
  /** `id` del encabezado que titula la sección, para `aria-labelledby`. */
  etiquetada?: string;
  className?: string;
}) {
  return (
    <section
      data-seccion
      data-ritmo={ritmo}
      id={id}
      aria-labelledby={etiquetada}
      className={`${RITMOS[ritmo]} ${tinte ? "banda-tinte" : ""} ${className}`}
    >
      <div className={ANCHOS[ancho]}>{children}</div>
    </section>
  );
}

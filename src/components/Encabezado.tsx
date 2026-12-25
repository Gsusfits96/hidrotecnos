export const AZUL = "#2968FE";

/**
 * Azul del antetítulo sobre fondo claro.
 *
 * El azul B9 (#2968FE) llega a 4.65:1 sobre blanco y sobre el papel #FAFAFB,
 * así que no hace falta un tono oscurecido para el antetítulo.
 */
export const AZUL_LEGIBLE = "#2968FE";

/** Tinta B9: títulos, texto corrido fuerte y fondos de banda. */
export const PROFUNDO = "#101828";

/** Borde suave de tarjetas y tablas (B9: #E3E6EA). */
export const BORDE = "#E3E6EA";

/** Color del texto corrido (B9: #666666). */
export const TEXTO = "#666666";

/** Texto secundario, un paso más claro que el corrido (B9: #7A808A). */
export const SECUNDARIO = "#7A808A";

/** Fondos claros que alternan las secciones (B9: papel #FAFAFB). */
export const FONDO_CELESTE = "#FAFAFB";
export const FONDO_CLARO = "#FAFAFB";

export function Encabezado({
  antetitulo,
  titulo,
  entrada,
  claro = false,
  nivel = 2,
  tamano,
  centrado = true,
  id,
  entradaBlanca = false,
  className = "",
}: {
  antetitulo?: string;
  titulo: string;
  entrada?: string;
  claro?: boolean;
  /**
   * Etiqueta del titular. La portada usa `h2` en sus secciones; una página
   * interior necesita `h1` en su encabezado. El tamaño no cambia con la
   * etiqueta: lo decide `tamano`, para que un `h1` de página no obligue a
   * repetir las clases del modelo.
   */
  nivel?: 1 | 2;
  /**
   * `pagina` es el encabezado de una página; `seccion`, el de un bloque; y
   * `destacado`, el de una sección de portada, que en B9 va un peldaño por
   * encima del de las subpáginas (64 px frente a 56).
   */
  tamano?: "pagina" | "seccion" | "destacado";
  centrado?: boolean;
  /**
   * Entrada en blanco puro en vez de #E3EEFA.
   *
   * `claro` da al subtítulo un blanco ligeramente azulado, que sobre el azul
   * profundo liso del cierre de la portada se lee bien y no compite con el
   * titular. Sobre una fotografía con velo, ese mismo tono pierde contraste: el
   * fondo no es un color fijo. Ahí se usa blanco puro, que es lo máximo que se
   * puede dar.
   */
  entradaBlanca?: boolean;
  /**
   * Identificador del titular.
   *
   * Hace falta porque varias secciones se anuncian con
   * `aria-labelledby="..."` apuntando al `h2`. Sin poder ponerle el `id` al
   * titular, cambiar el `<h2>` de un componente por este encabezado dejaría la
   * referencia rota y la sección sin nombre para un lector de pantalla.
   */
  id?: string;
  className?: string;
}) {
  const Tag = (nivel === 1 ? "h1" : "h2") as "h1" | "h2";
  const escala = tamano ?? (nivel === 1 ? "pagina" : "seccion");

  return (
    <div
      data-encabezado
      className={`${centrado ? "mx-auto items-center text-center" : ""} flex flex-col gap-3 ${
        centrado ? "" : "max-w-[760px]"
      } ${className}`}
    >
      {antetitulo && (
        <span
          className="text-[13px] font-bold uppercase tracking-[0.14em]"
          style={{ color: claro ? "#9FE3F0" : AZUL_LEGIBLE }}
        >
          {antetitulo}
        </span>
      )}
      <Tag
        id={id}
        className={
          /*
           * La escala B9: 64 px para el h1 de página y 56 px para los
           * títulos de sección, los dos en Lato 700 con la tinta #101828.
           * En móvil bajan a 36 px (el corte de la plantilla a 900 px).
           */
          escala === "pagina"
            ? "text-[36px] font-bold leading-[1.05] tracking-[-0.03em] md:text-[64px]"
            : escala === "destacado"
              ? "text-[36px] font-bold leading-[1.08] tracking-[-0.02em] md:text-[64px]"
              : "text-[36px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[56px]"
        }
        style={{ color: claro ? "#ffffff" : PROFUNDO }}
      >
        {titulo}
      </Tag>
      {entrada && (
        <p
          className={`max-w-[62ch] text-[19px] leading-[1.6] ${
            centrado ? "mx-auto" : ""
          }`}
          style={{ color: claro ? (entradaBlanca ? "#ffffff" : "#dbe4f3") : TEXTO }}
        >
          {entrada}
        </p>
      )}
    </div>
  );
}

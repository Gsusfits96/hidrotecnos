/**
 * Franja de cifras.
 *
 * La portada tiene sus cinco tarjetas de diferencial y el resto del sitio no
 * tenía ni un número a la vista: los hubs abrían con texto y seguían con más
 * texto. Esta franja da el mismo anclaje visual en cualquier página, con datos
 * que ya están publicados y verificados (la prueba, el plazo, el mantenimiento,
 * la cobertura, la cuota mínima).
 *
 * Deliberadamente sin tarjeta: cuatro columnas separadas por una línea superior
 * se leen como una ficha técnica. Metidas en recuadros competirían con las
 * tarjetas de contenido que vienen debajo.
 *
 * ## Dos formas, según dónde vaya
 *
 *  · **Ancha** (por defecto): a todo el ancho de la página, cuatro columnas.
 *    Es la que va sola en su sección.
 *  · **Compacta**: dentro de la columna de texto de una apertura con foto. Ahí
 *    el ancho es la mitad de la página, y cuatro columnas dejarían cada número
 *    en un tercio de lo que necesita: `6 meses` partido en dos líneas y la
 *    etiqueta en tres. En compacta van dos columnas y el numeral baja de 36 a
 *    30 px.
 */
export type Cifra = { valor: string; etiqueta: string };

/**
 * Las columnas, escritas de una en una.
 *
 * Con `lg:grid-cols-${n}` la clase no existiría: Tailwind solo genera las que
 * encuentra escritas en el código, así que una plantilla de cadena produce una
 * clase que nadie compila y la franja se queda en una sola columna.
 */
const COLUMNAS = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
} as const;

export default function FranjaCifras({
  cifras,
  compacta = false,
  className = "",
}: {
  cifras: Cifra[];
  /** Dos columnas y numeral menor. Para la columna de una apertura con foto. */
  compacta?: boolean;
  className?: string;
}) {
  /* En compacta, dos columnas desde el móvil. Apiladas en un teléfono, las
     cuatro cifras ocupan 340 px y empujan la foto fuera de la primera pantalla:
     el hub abriría con una lista de números y nada más. */
  const columnas = compacta
    ? "grid-cols-2"
    : `sm:grid-cols-2 ${COLUMNAS[Math.min(cifras.length, 4) as 2 | 3 | 4] ?? COLUMNAS[4]}`;

  return (
    <dl
      className={`grid gap-x-8 ${
        compacta ? "gap-y-5" : "gap-y-7"
      } ${columnas} ${className}`}
    >
      {cifras.map((cifra) => (
        <div
          key={cifra.etiqueta}
          /* El `dd` va después del `dt` en el marcado y se pinta arriba con
             `flex-col-reverse`: así un lector de pantalla anuncia «prueba:
             10 días» y no un número suelto. */
          className="flex flex-col-reverse items-center border-t-2 border-brand-200 pt-4 text-center"
        >
          <dt
            /* La etiqueta en versalitas pequeñas se lee como metadato, no como
               frase. El texto del cliente queda intacto en el DOM; el uppercase
               es solo presentación, y es lo que aligera la franja: el ojo va
               al número y la etiqueta acompaña sin competir. */
            className={`mt-3 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle ${
              compacta ? "leading-relaxed" : ""
            }`}
          >
            {cifra.etiqueta}
          </dt>
          <dd
            className={`font-black leading-none tracking-[-0.02em] text-brand-deep ${
              compacta ? "text-[28px]" : "text-[36px]"
            }`}
          >
            {cifra.valor}
          </dd>
        </div>
      ))}
    </dl>
  );
}

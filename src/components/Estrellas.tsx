/**
 * Valoración en estrellas, con relleno proporcional.
 *
 * ## Por qué con relleno parcial y no redondeando
 *
 * Una nota de 4,7 redondeada a 5 estrellas diría «perfecto», que es más de lo
 * que dice el dato. Redondeada a 4 diría menos. El relleno proporcional enseña
 * exactamente lo que hay: cuatro estrellas enteras y el 70 % de la quinta.
 *
 * ## Accesibilidad
 *
 * Las estrellas son decorativas (`aria-hidden`) y el valor real va en un
 * `<span>` con texto para lectores de pantalla. Un lector que anuncie «caja,
 * caja, caja…» no informa de nada; «4,7 de 5 estrellas, según 13 opiniones en
 * Google» sí.
 *
 * ## Sin JavaScript
 *
 * Es un componente de servidor: el SVG se pinta en el HTML. No hay hidratación
 * ni parpadeo, y el dato se ve desde el primer byte.
 */

type Props = {
  /** Nota sobre 5. Admite decimales. */
  nota: number;
  /** Número de opiniones que sostienen la nota. */
  total: number;
  /** Dónde están las opiniones, para el texto accesible. */
  origen?: string;
  /** Tamaño de cada estrella, en píxeles. */
  tamano?: number;
};

/** Estrella de cinco puntas, con el mismo trazado para las dos capas. */
const ESTRELLA =
  "M12 2.2l2.95 6.02 6.64.97-4.8 4.68 1.13 6.61L12 17.35l-5.92 3.13 1.13-6.61-4.8-4.68 6.64-.97L12 2.2z";

export default function Estrellas({ nota, total, origen = "Google", tamano = 18 }: Props) {
  const valor = Math.max(0, Math.min(5, nota));

  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="inline-flex items-center gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => {
          // Cuánto de esta estrella está llena: 0, 1 o una fracción.
          const fraccion = Math.max(0, Math.min(1, valor - i));
          return (
            <span
              key={i}
              className="relative inline-block"
              style={{ width: tamano, height: tamano }}
            >
              {/* Capa vacía: el contorno. */}
              <svg
                viewBox="0 0 24 24"
                width={tamano}
                height={tamano}
                className="absolute inset-0"
                fill="none"
                stroke="#c7dce5"
                strokeWidth="1.4"
                strokeLinejoin="round"
              >
                <path d={ESTRELLA} />
              </svg>
              {/* Capa llena, recortada al porcentaje de esta estrella. */}
              {fraccion > 0 && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fraccion * 100}%` }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width={tamano}
                    height={tamano}
                    fill="#f5a623"
                    stroke="#f5a623"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  >
                    <path d={ESTRELLA} />
                  </svg>
                </span>
              )}
            </span>
          );
        })}
      </span>

      <span className="text-sm">
        <strong className="text-brand-deep">
          {valor.toLocaleString("es-PA", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
        </strong>
        <span className="text-ink-muted">
          {" "}
          de 5 · {total} opiniones en {origen}
        </span>
      </span>
    </span>
  );
}

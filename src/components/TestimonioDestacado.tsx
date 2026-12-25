/**
 * Un testimonio, a tamaño de cita.
 *
 * En /casos/ las trece reseñas van en tarjetas, que es lo correcto para
 * compararlas. Pero una rejilla de tarjetas iguales no tiene punto focal: el
 * ojo no sabe dónde entrar. Una de ellas, contada a tamaño de cita, hace ese
 * trabajo y de paso demuestra que las reseñas son largas y concretas, no
 * «excelente servicio».
 *
 * El texto se publica tal cual, sin retocar, igual que en las tarjetas.
 */
export default function TestimonioDestacado({
  nombre,
  zona,
  cita,
  cuando,
}: {
  nombre: string;
  zona?: string;
  cita: string;
  cuando?: string;
}) {
  const iniciales = nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <figure className="relative overflow-hidden panel p-7 md:p-11">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 right-6 select-none text-[140px] font-black leading-none text-brand-50"
      >
        “
      </span>

      <blockquote className="relative">
        <p className="max-w-[46rem] text-[21px] font-light leading-snug text-brand-deep md:text-[24px]">
          «{cita}»
        </p>
      </blockquote>

      <figcaption className="mt-7 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-deep text-sm font-black text-white"
        >
          {iniciales}
        </span>
        <span>
          <span className="block font-bold text-brand-deep">{nombre}</span>
          <span className="block text-sm text-ink-muted">
            {[zona, cuando].filter(Boolean).join(" · ")}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

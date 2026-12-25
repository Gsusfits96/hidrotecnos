import { Encabezado } from "@/components/Encabezado";
import Estrellas from "@/components/Estrellas";
import TestimonioDestacado from "@/components/TestimonioDestacado";
import { opinion } from "@/lib/negocio";
import {
  FICHA_GOOGLE,
  respuestasDestacadas,
  testimonios,
  zonasMencionadas,
} from "@/lib/testimonios";

/** Reseñas y enlace a la ficha pública. */
export default function Testimonios() {
  return (
    <section aria-labelledby="opiniones">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Encabezado
            id="opiniones"
            titulo="Lo que dicen quienes ya lo tienen"
            entrada={`${testimonios.length} opiniones de clientes publicadas en la ficha de Google de Hidrotecnos Panamá, citadas sin corregir la redacción. La ficha tiene ${opinion.total} en total.`}
          />

          {/*
           * La nota media se muestra como texto, no como marcado.
           *
           * El dato está verificado en la ficha (4,7 con 13 opiniones) y se
           * puede comprobar con el enlace. Pero declararlo en `aggregateRating`
           * dentro del schema incumpliría las normas de Google: no admite
           * reseñas que el negocio recoge sobre sí mismo y publica en su propio
           * sitio. Mostrarlo aquí informa igual y no arriesga una acción manual.
           */}
          <div className="mt-4">
            <Estrellas nota={opinion.nota} total={opinion.total} tamano={20} />
          </div>
        </div>
        <a
          href={FICHA_GOOGLE}
          target="_blank"
          rel="noopener noreferrer"
          className="link-inline text-sm font-bold"
        >
          Ver la ficha en Google
        </a>
      </div>

      {/* La primera reseña, a tamaño de cita. Una rejilla de tarjetas iguales no
          tiene punto focal; esta lo da, y de paso enseña que las reseñas son
          largas y concretas. Se usa la de Richard porque es la que cuenta el
          caso completo: el sabor a cloro, los botellones que pesan y la
          decisión. */}
      {testimonios[0] && (
        <div className="mt-8">
          <TestimonioDestacado
            nombre={testimonios[0].nombre}
            zona={testimonios[0].zona}
            cita={testimonios[0].cita}
            cuando={testimonios[0].cuando}
          />
        </div>
      )}

      <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {testimonios.slice(1).map((t) => (
          <li
            key={t.nombre + t.cuando}
            className="flex flex-col items-center panel p-6 text-center"
          >
            <blockquote className="flex-1 text-[15px] leading-relaxed text-ink-muted">
              <p>{t.cita}</p>
            </blockquote>

            <footer className="mt-4 w-full border-t border-line pt-4">
              <p className="font-bold text-brand-deep">{t.nombre}</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {t.zona ? `${t.zona} · ` : ""}
                {t.cuando}
              </p>
              {t.refere && (
                <p className="mt-2 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-deep">
                  {t.refere}
                </p>
              )}
            </footer>
          </li>
        ))}
      </ul>

      {/* Respuestas del negocio. Se muestran porque una respuesta rápida y
          concreta dice del servicio más que cualquier texto de la web. */}
      <div className="mt-8 panel-tinte p-6 md:p-8">
        <h3 className="text-[19px] font-black leading-snug text-brand-deep">
          Y lo que responde la empresa
        </h3>
        <p className="measure mx-auto mt-2 text-center text-sm leading-relaxed text-ink-muted">
          Las respuestas públicas a esas mismas reseñas, tal como se publicaron
          en Google.
        </p>
        <ul className="mt-5 space-y-4">
          {respuestasDestacadas.map((r) => (
            <li key={r.aQuien} className="border-l-2 border-brand pl-4">
              <p className="text-sm leading-relaxed text-ink-muted">
                «{r.respuesta}»
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Respuesta a {r.aQuien}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Zonas: es el dato que más busca quien duda si llega la cobertura. */}
      <div className="mt-6 panel p-6">
        <h3 className="text-[19px] font-black leading-snug text-brand-deep">
          Dónde están instalados
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Zonas que mencionan los propios clientes en sus reseñas:
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {zonasMencionadas.map((zona) => (
            <li
              key={zona}
              className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-sm font-bold text-brand-deep"
            >
              {zona}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm">
          <a href="/cobertura/" className="link-inline font-bold">
            Ver la cobertura completa
          </a>
        </p>
      </div>
    </section>
  );
}

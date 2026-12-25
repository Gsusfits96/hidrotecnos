"use client";

import Image from "next/image";
import { useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { cuotaDe, equipos, type Espacio } from "@/lib/equipos";
import { whatsappHref } from "@/lib/site";

/**
 * Recomendador de equipo.
 *
 * Tres preguntas y una respuesta. Es la interacción que más rinde de todas las
 * que se pueden poner en esta web, por una razón simple: la duda de quien llega
 * es exactamente esta («¿cuál me sirve?») y hoy la contesta un listado de cinco
 * fichas que hay que leer entero para descartar cuatro.
 *
 * El motor es una regla honesta, no una caja negra: cada respuesta descarta
 * equipos por un motivo que se puede comprobar con los datos del cliente. El
 * agua caliente solo la da un equipo de la gama, así que pedirla decide la
 * elección sola. Mucha gente a la vez exige el de mayor caudal. Nada más.
 *
 * Y siempre dice **por qué**. Una recomendación sin motivo no es una
 * recomendación, es una sugerencia, y el visitante no tiene forma de saber si
 * acertó.
 *
 * Si ninguna combinación de respuestas deja un equipo, lo dice en vez de
 * recomendar el menos malo.
 */

type EspacioResp = Espacio;
type Personas = "pocas" | "varias" | "muchas";

const PREGUNTAS = [
  {
    id: "espacio",
    titulo: "¿Dónde lo vas a poner?",
    opciones: [
      { id: "casa", etiqueta: "En una casa" },
      { id: "oficina", etiqueta: "En una oficina" },
      { id: "alto-trafico", etiqueta: "Donde bebe mucha gente" },
    ],
  },
  {
    id: "personas",
    titulo: "¿Cuántas personas van a beber de él?",
    opciones: [
      { id: "pocas", etiqueta: "Menos de 10" },
      { id: "varias", etiqueta: "Entre 10 y 40" },
      { id: "muchas", etiqueta: "Más de 40" },
    ],
  },
  {
    id: "caliente",
    titulo: "¿Hace falta agua caliente?",
    opciones: [
      { id: "si", etiqueta: "Sí, para café o cocina" },
      { id: "no", etiqueta: "No, solo fría o al tiempo" },
    ],
  },
] as const;

type Respuestas = {
  espacio?: EspacioResp;
  personas?: Personas;
  caliente?: "si" | "no";
};

/** La regla, escrita como la explicaría un vendedor con buena fe. */
function recomendar(r: Respuestas): { clave: string; motivo: string } | null {
  const quiereCaliente = r.caliente === "si";
  const bebeMuchaGente = r.personas === "muchas" || r.espacio === "alto-trafico";

  // El agua caliente es el dato que más decide: un solo equipo de la gama la da.
  if (quiereCaliente) {
    return {
      clave: "ultrafiltracion-4-etapas",
      motivo:
        "Es el único equipo de la gama que entrega agua caliente además de fría y a temperatura ambiente. Si lo vas a usar para café o para cocina, no hay otra opción que mirar.",
    };
  }

  if (bebeMuchaGente) {
    return {
      clave: "ultrafiltracion-4-etapas",
      motivo:
        "Con más de 40 personas bebiendo, lo que decide no es el espacio que ocupa el equipo sino cuánto tarda en recuperarse después de un pico. Este es el de mayor caudal de la gama.",
    };
  }

  if (r.espacio === "oficina" && r.personas === "varias") {
    return {
      clave: "ultrafiltracion-4-etapas",
      motivo:
        "Para un equipo de trabajo de entre 10 y 40 personas, el criterio es que nadie tenga que esperar en la hora de más movimiento. Este entrega de forma continua.",
    };
  }

  if (r.espacio === "casa" && r.personas === "pocas") {
    return {
      clave: "plumita",
      motivo:
        "Para una casa, lo que se busca es no volver a cargar un garrafón. La Plumita sale directamente del grifo, ocupa menos que un dispensador de pie y es el equipo de entrada de la gama.",
    };
  }

  if (r.espacio === "oficina" && r.personas === "pocas") {
    return {
      clave: "fuente-de-agua",
      motivo:
        "En una oficina pequeña donde cada uno se sirve lo suyo, la fuente de agua se compra una vez y no añade cuota mensual. Si prefieres suscripción, cualquier equipo de la gama se puede contratar así.",
    };
  }

  // Agua fría para mucha gente sin caliente: el de mayor caudal sigue siendo la
  // respuesta, y se dice por qué.
  if (r.espacio === "casa" && r.personas !== "pocas") {
    return {
      clave: "osmosis-5-etapas",
      motivo:
        "Si en casa bebe bastante gente, conviene subir de la ultrafiltración simple. La ósmosis inversa de cinco etapas es el mayor grado de filtración de la gama.",
    };
  }

  return null;
}

export default function RecomendadorEquipo({
  /** Dónde se está mostrando, para el mensaje de WhatsApp. */
  origen,
}: {
  origen: string;
}) {
  const [respuestas, setRespuestas] = useState<Respuestas>({});
  const completas = Object.keys(respuestas).length === PREGUNTAS.length;
  const resultado = completas ? recomendar(respuestas) : null;
  const equipo = resultado
    ? equipos.find((e) => e.clave === resultado.clave)
    : undefined;

  return (
    <section
      aria-labelledby="recomendador"
      className="mt-8 rounded-[16px] border border-brand-200 bg-gradient-to-br from-brand-50 to-surface p-6 md:p-10"
    >
      <Encabezado
        id="recomendador"
        titulo="¿No sabes cuál te conviene?"
        entrada="Tres preguntas. Te decimos qué equipo encaja y, sobre todo, por qué."
      />

      <div className="mt-8 space-y-7">
        {PREGUNTAS.map((p, i) => {
          const elegida = respuestas[p.id];
          return (
            <fieldset key={p.id} className="min-w-0">
              <legend className="flex max-w-full flex-wrap items-baseline gap-3">
                <span className="text-sm font-bold text-brand-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-bold text-brand-deep">{p.titulo}</span>
              </legend>
              <div className="mt-3 flex min-w-0 flex-wrap gap-2">
                {p.opciones.map((op) => {
                  const activa = elegida === op.id;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      aria-pressed={activa}
                      onClick={() =>
                        setRespuestas((r) => ({ ...r, [p.id]: op.id }))
                      }
                      className={[
                        "max-w-full whitespace-normal break-words rounded-full border px-4 py-3 text-sm font-bold transition-all duration-200",
                        activa
                          ? "border-brand bg-brand text-white shadow-card-brand"
                          : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
                      ].join(" ")}
                    >
                      {op.etiqueta}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-8">
        {!completas && (
          <p className="text-sm text-ink-subtle">
            Faltan {PREGUNTAS.length - Object.keys(respuestas).length}{" "}
            {PREGUNTAS.length - Object.keys(respuestas).length === 1
              ? "respuesta"
              : "respuestas"}
            .
          </p>
        )}

        {completas && !equipo && (
          <div className="animate-aparecer panel-tinte p-6">
            <p className="font-bold text-brand-deep">
              Con esas respuestas no te voy a recomendar nada
            </p>
            <p className="measure mx-auto mt-2 text-center text-ink-muted">
              Ninguna combinación de la gama encaja bien con lo que has dicho.
              Cuéntanoslo y lo miramos: es mejor eso que venderte el equipo que
              menos te sirve.
            </p>
            <a
              href={whatsappHref(
                "Hola, quiero asesoría para elegir un equipo.",
                origen,
              )}
              className="mt-4 inline-block rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
            >
              Contarlo por WhatsApp
            </a>
          </div>
        )}

        {completas && equipo && resultado && (
          <div className="grid animate-aparecer gap-6 rounded-lg border-2 border-brand bg-surface p-6 sm:grid-cols-[160px_minmax(0,1fr)]">
            <div className="flex items-center justify-center rounded-md border border-line bg-white p-3">
              {equipo.imagen ? (
                <Image
                  src={equipo.imagen.src}
                  alt={equipo.imagen.alt}
                  width={equipo.imagen.width}
                  height={equipo.imagen.height}
                  unoptimized={equipo.imagen.animada === true}
                  sizes="160px"
                  className="h-32 w-auto object-contain"
                />
              ) : (
                <Image
                  src="/images/Hidrotecnos-logo-blue.svg"
                  alt=""
                  width={92}
                  height={66}
                  sizes="120px"
                  className="h-20 w-auto opacity-20"
                />
              )}
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
                Lo que te encaja
              </p>
              <h3 className="mt-1 text-[20px] font-black leading-snug text-brand-deep">
                {equipo.nombre}
              </h3>
              <p className="measure mx-auto mt-3 text-center leading-relaxed text-ink-muted">
                {resultado.motivo}
              </p>
              {cuotaDe(equipo.clave) && (
                <p className="mt-3 font-bold text-brand">
                  {cuotaDe(equipo.clave)}
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={whatsappHref(
                    `Hola, me interesa el ${equipo.nombre}. Quiero la prueba de 10 días.`,
                    origen,
                  )}
                  className="rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
                >
                  Pedir la prueba
                </a>
                <button
                  type="button"
                  onClick={() => setRespuestas({})}
                  className="rounded-[12px] border border-brand-deep/50 bg-surface px-5 py-2.5 font-bold text-brand-deep transition-colors hover:bg-brand-50"
                >
                  Empezar de nuevo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

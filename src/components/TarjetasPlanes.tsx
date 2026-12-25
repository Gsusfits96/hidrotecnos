"use client";

import { useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { IMPUESTO, cuotaMinima } from "@/lib/precios";

/**
 * Las tres formas de contratar, como tarjetas.
 *
 * Antes eran tres bloques de texto seguidas de una lista de enlaces: nada
 * destacaba y las tres se leían igual aunque no lo sean. Aquí la diferencia se
 * ve antes de leer: la cuota manda, lo que incluye va en una lista con marcas, y
 * la modalidad más contratada se distingue.
 *
 * El interruptor de al mes / a 24 meses sale de una pregunta que todo el mundo
 * hace y que ninguna página respondía: «¿cuánto acabo pagando?». La respuesta
 * es aritmética sobre la cuota mínima publicada, no una estimación inventada, y
 * se dice de dónde sale. Comparar cuotas mensuales sin ver el total es lo que
 * hace que la venta parezca siempre la opción cara.
 *
 * Las animaciones son de acompañamiento: entrada escalonada de 12px y elevación
 * al pasar por encima. Todas quedan anuladas por la regla de
 * `prefers-reduced-motion` de globals.css, así que nadie que pida menos
 * movimiento las verá.
 */

const MESES = 24;

/** La cuota mínima publicada, en número, para poder multiplicarla. */
const CUOTA = Number(cuotaMinima.replace("$", ""));
const TOTAL = (CUOTA * MESES).toFixed(2);

type Plan = {
  id: string;
  nombre: string;
  /** La línea que resume de qué va el plan. */
  promesa: string;
  /** Cómo se paga. */
  precio: string;
  /** Aclaración del precio. */
  notaPrecio: string;
  incluye: string[];
  href: string;
  cta: string;
  /** La modalidad más contratada. Solo una. */
  destacado?: boolean;
};

const planes: Plan[] = [
  {
    id: "suscripcion",
    nombre: "Suscripción",
    promesa:
      "Pagas el servicio y nada más. El equipo no se compra: se contrata, y sigue siendo nuestro.",
    precio: `desde ${cuotaMinima}`,
    notaPrecio: `+ ${IMPUESTO} al mes`,
    incluye: [
      "El equipo, instalado y funcionando",
      "Mantenimiento preventivo incluido",
      "Cambio de filtros cuando toca",
      "Sin costo de entrada y sin permanencia obligatoria",
    ],
    href: "/planes/suscripcion/",
    cta: "Ver el plan de suscripción",
  },
  {
    id: "alquiler",
    nombre: "Alquiler con opción a compra",
    promesa:
      "Pagas el uso y acabas siendo dueño. La mitad de cada cuota se abona al precio del equipo.",
    precio: `desde ${cuotaMinima}`,
    notaPrecio: `+ ${IMPUESTO} al mes · 24 meses`,
    incluye: [
      "El 50% de cada cuota va al precio del equipo",
      "A los 24 meses el equipo es tuyo",
      "Financiación al 0% de interés",
      "Instalación y mantenimiento incluidos",
    ],
    href: "/planes/alquiler-opcion-a-compra/",
    cta: "Ver el alquiler con opción a compra",
    destacado: true,
  },
  {
    id: "venta",
    nombre: "Venta",
    promesa:
      "Compras el equipo desde el primer día. Tuyo de inmediato, sin cuota mensual.",
    precio: "pago único",
    notaPrecio: `precio del equipo + ${IMPUESTO}`,
    incluye: [
      "Propiedad inmediata, sin cuota",
      "Garantía según el modelo y el fabricante",
      "Mantenimiento aparte, si se quiere contratar",
      "La fuente de agua se vende así",
    ],
    href: "/planes/venta/",
    cta: "Ver el plan de venta",
  },
];

export default function TarjetasPlanes() {
  const [verTotal, setVerTotal] = useState(false);

  return (
    <section aria-labelledby="tarjetas-planes">
      <Encabezado
        id="tarjetas-planes"
        titulo="Las tres formas de contratar"
        entrada="La diferencia real no es la cuota: es quién acaba siendo dueño del equipo y qué cubre el pago. Cambia la vista y mira el total, no solo el mes."
      />

      <div
        role="group"
        aria-label="Cómo ver los importes"
        className="mt-6 inline-flex rounded-full border border-line bg-surface-alt p-1"
      >
        {[
          { id: false, etiqueta: "Al mes" },
          { id: true, etiqueta: `A ${MESES} meses` },
        ].map((op) => (
          <button
            key={String(op.id)}
            type="button"
            onClick={() => setVerTotal(op.id)}
            aria-pressed={verTotal === op.id}
            className={[
              "rounded-full px-5 py-3 text-sm font-bold transition-all duration-200",
              verTotal === op.id
                ? "bg-brand text-white shadow-card-brand"
                : "text-brand-deep hover:bg-brand-50",
            ].join(" ")}
          >
            {op.etiqueta}
          </button>
        ))}
      </div>

      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-3">
        {planes.map((plan, indice) => {
          const esMensual = plan.id !== "venta";
          const importe = verTotal && esMensual ? `≈$${TOTAL}` : plan.precio;
          const nota =
            verTotal && esMensual
            ? `en ${MESES} meses, a la cuota mínima publicada`
            : plan.notaPrecio;

          return (
          <article
            key={plan.id}
            style={{ animationDelay: `${indice * 90}ms` }}
            className={[
              "tarjeta group relative flex animate-aparecer flex-col panel p-7",
              /* La tarjeta normal se queda con el borde del sistema (`.panel`,
                 #E2EEF3). Antes forzaba `border-line` (#E5E5E5) y era la única
                 tarjeta del sitio con otro gris.

                 La destacada mantenía un borde azul de 1 px, que rompía el
                 gris único del sistema: en B9 el realce de una tarjeta no lo
                 lleva el borde, lo lleva el anillo exterior y el distintivo
                 azul. Con `ring` el borde sigue siendo el del sistema y la
                 tarjeta se sigue distinguiendo. */
              plan.destacado ? "ring-2 ring-brand/25 lg:-my-2" : "",
            ].join(" ")}
          >
            {plan.destacado && (
              <span className="absolute -top-3 left-7 rounded-[12px] bg-brand px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                La más contratada
              </span>
            )}

            <h3 className="text-[19px] font-black leading-snug text-brand-deep">{plan.nombre}</h3>

            <p className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-brand-deep">
                {importe}
              </span>
            </p>
            <p className="mt-1 text-sm text-ink-subtle">{nota}</p>

            <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
              {plan.promesa}
            </p>

            <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-6">
              {plan.incluye.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-ink-muted">
<svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  >
                    <path d="M3 8.5 6.5 12 13 4.5" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <a
              href={plan.href}
              className={[
                "mt-7 block rounded-[12px] px-6 py-3.5 text-center font-bold transition-colors duration-300",
                plan.destacado
                  ? "bg-brand text-white hover:bg-brand-700"
                  : "border border-brand-deep/50 bg-surface text-brand-deep hover:bg-brand-50",
              ].join(" ")}
            >
              {plan.cta}
            </a>
          </article>
          );
        })}
      </div>

      <p className="measure mx-auto mt-6 text-center text-sm text-ink-muted">
        El total se calcula multiplicando la cuota mínima publicada
        ({cuotaMinima} + {IMPUESTO}) por {MESES} meses. No es una oferta: la
        cuota real depende del equipo. En el alquiler con opción a compra, la
        mitad de cada cuota se abona al precio del equipo y al final es tuyo. Los
        tres planes incluyen la prueba de 10 días sin compromiso.{" "}
        <a href="/planes/precios/" className="link-inline font-bold">
          Ver los precios publicados
        </a>
      </p>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { Icono } from "@/components/Iconos";
import { etapas, problemasDelAgua } from "@/lib/etapas";

/**
 * Simulador del recorrido del agua.
 *
 * La pregunta que sigue a «¿cómo funciona?» es siempre la misma: «¿y eso me
 * sirve a mí?». Hasta ahora la página contestaba con cuatro desplegables que hay
 * que leer enteros para deducir cuál de las cuatro etapas se ocupa de lo que a
 * cada uno le preocupa.
 *
 * Aquí el visitante dice qué nota en su agua y ve por dónde pasa. Las cuatro
 * etapas están siempre a la vista (nada se esconde) y la que se ocupa del
 * problema se enciende mientras las otras se atenúan.
 *
 * Lo que no hace: prometer un resultado. Dice qué etapa actúa sobre qué, que es
 * lo que el cliente declara de cada una. No dice cuánto se elimina, porque esa
 * cifra necesita el informe de laboratorio y sigue sin publicarse.
 */

export default function SimuladorEtapas() {
  const [elegido, setElegido] = useState<string | null>(null);

  const encargadas = elegido
    ? etapas.filter((e) => e.problemas.includes(elegido))
    : [];
  const activa = encargadas[0];

  return (
    <section aria-labelledby="simulador">
      <Encabezado
        id="simulador"
        titulo="¿Qué le pasa a tu agua?"
        entrada="Dinos lo que notas y te decimos por dónde pasa el agua. No es un diagnóstico: es el recorrido."
      />

      <div
        role="group"
        aria-label="Qué notas en tu agua"
        className="mt-6 flex flex-wrap gap-2"
      >
        {problemasDelAgua.map((p) => {
          const a = elegido === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={a}
              onClick={() => setElegido(a ? null : p.id)}
              className={[
                "rounded-full border px-4 py-3 text-sm font-bold transition-all duration-200",
                a
                  ? "border-brand bg-brand text-white shadow-card-brand"
                  : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
              ].join(" ")}
            >
              {p.etiqueta}
            </button>
          );
        })}
      </div>

      {/* El recorrido. Las cuatro etapas, siempre visibles. */}
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {etapas.map((etapa, i) => {
          const esLaQueActua = activa?.numero === etapa.numero;
          const haySeleccion = elegido !== null;
          const atenuada = haySeleccion && !esLaQueActua;

          return (
            <li
              key={etapa.numero}
              style={{ transitionDelay: `${i * 40}ms` }}
              className={[
                "relative rounded-[20px] border p-5 transition-all duration-500",
                esLaQueActua
                  ? "-translate-y-1 border-brand bg-brand-50 shadow-card-brand"
                  : "border-line bg-surface",
                atenuada ? "opacity-40" : "opacity-100",
              ].join(" ")}
            >
              {/* El latido del agua entre una etapa y la siguiente. Solo cuando
                  no hay nada elegido: con una etapa encendida, el movimiento
                  compete con la respuesta. */}
              {i < etapas.length - 1 && !haySeleccion && (
                <span
                  aria-hidden="true"
                  className="absolute -right-4 top-1/2 hidden h-px w-4 overflow-hidden bg-line lg:block"
                >
                  <span className="block h-full w-full animate-fluir bg-brand" />
                </span>
              )}

              <div className="flex items-center gap-3">
                <span className="flex h-16 w-14 shrink-0 items-center justify-center rounded-md border border-line bg-white p-1.5">
                  <Image
                    src={etapa.imagen.src}
                    alt=""
                    width={etapa.imagen.width}
                    height={etapa.imagen.height}
                    sizes="56px"
                    className="h-full w-auto object-contain"
                  />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wide text-brand-700">
                    Etapa {etapa.numero}
                  </span>
                  <span className="block font-bold text-brand-deep">
                    {etapa.nombre}
                  </span>
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {etapa.retiene}
              </p>

              {esLaQueActua && (
                <p className="mt-3 animate-aparecer text-sm font-bold text-brand">
                  Se ocupa de lo que has elegido
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div aria-live="polite" className="mt-6">
        {activa && elegido && (
          <div className="animate-aparecer flex flex-col items-center rounded-[20px] border-2 border-brand bg-brand-50 p-6 text-center">
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-deep">
                <Icono nombre="gota" className="h-5 w-5" />
              </span>
              <p className="text-sm font-bold uppercase tracking-wide text-brand-700">
                {problemasDelAgua.find((p) => p.id === elegido)?.etiqueta}
              </p>
            </span>
            <h3 className="mt-4 text-[19px] font-black leading-snug text-brand-deep">
              Lo atrapa la etapa {activa.numero}: {activa.nombre}
            </h3>
            <p className="mx-auto mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-muted">
              {activa.retiene}
            </p>
            <p className="mx-auto mt-3 max-w-[52ch] leading-relaxed text-ink-subtle">
              {activa.porque}
            </p>
          </div>
        )}

        {!elegido && (
          <p className="text-sm text-ink-subtle">
            Elige lo que notes y verás qué etapa se ocupa de ello.
          </p>
        )}
      </div>

      <p className="measure mx-auto mt-6 text-center text-sm text-ink-subtle">
        Esto describe el recorrido, no un resultado. Cuánto se retiene de cada
        cosa es algo que solo puede decir un informe de laboratorio.
      </p>
    </section>
  );
}

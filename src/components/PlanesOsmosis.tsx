"use client";

import Image from "next/image";
import { useState } from "react";

import { planesOsmosis } from "@/lib/osmosis";
import { track } from "@/lib/tracking";

/**
 * Los tres planes de ósmosis, en pestañas.
 *
 * El modelo del cliente los presenta así: tres botones arriba y una sola
 * tarjeta debajo, porque los tres explican lo mismo con distinto compromiso y
 * verlos a la vez obliga a comparar columnas que no se corresponden.
 *
 * Se implementa con `role="tablist"` y navegación por teclado con las flechas,
 * que es lo que espera un lector de pantalla al oír «pestaña». El modelo original
 * era un botón sin semántica; aquí no se copia eso.
 *
 * El hueco del precio se conserva aunque no haya importe: cuando el cliente
 * aporte el respaldo, `cuota` deja de ser null y aparece solo.
 */

const FONDO_TARJETA = "#FFFFFF";

export default function PlanesOsmosis({ whatsapp }: { whatsapp: string }) {
  const [activo, setActivo] = useState(1);
  const plan = planesOsmosis[activo];

  /** Cambio de pestaña: qué plan despierta interés real, no cuál se muestra. */
  const elegir = (i: number) => {
    setActivo(i);
    track("plan_consultado", { contexto: planesOsmosis[i]?.clave, ubicacion: "planes-osmosis" });
  };

  const mover = (delta: number) => {
    setActivo((previo) => (previo + delta + planesOsmosis.length) % planesOsmosis.length);
  };

  return (
    <div>
      <div role="tablist" aria-label="Planes de ósmosis inversa" className="flex flex-wrap gap-2">
        {planesOsmosis.map((item, indice) => {
          const seleccionado = indice === activo;
          return (
            <button
              key={item.clave}
              type="button"
              role="tab"
              id={`pestana-${item.clave}`}
              aria-selected={seleccionado}
              aria-controls={`panel-${item.clave}`}
              tabIndex={seleccionado ? 0 : -1}
              onClick={() => elegir(indice)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  mover(1);
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  mover(-1);
                }
              }}
              className="min-h-[44px] rounded-full px-5 py-3 text-[15px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              style={
                seleccionado
                  ? { background: "#2968FE", color: "#ffffff", border: "1.5px solid #2968FE" }
                  : { background: "#ffffff", color: "#101828", border: "1.5px solid #D5DAE1" }
              }
            >
              {item.pestana}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${plan.clave}`}
        aria-labelledby={`pestana-${plan.clave}`}
        tabIndex={0}
        className="mt-6 flex flex-wrap gap-10 rounded-3xl border p-8"
        style={{ background: FONDO_TARJETA, borderColor: "#E3E6EA" }}
      >
        <div className="flex min-h-[300px] flex-1 basis-[360px] items-center justify-center p-5">
          <Image
            src={plan.imagen.src}
            alt={plan.imagen.alt}
            width={plan.imagen.width}
            height={plan.imagen.height}
            className="max-h-[260px] w-auto object-contain"
          />
        </div>

        <div className="flex flex-1 basis-[420px] flex-col gap-4">
          {plan.distintivo && (
            <span
              className="w-fit rounded-full px-3 py-1 text-xs font-black tracking-wide"
              style={{ background: "#F0F5FF", color: "#2968FE" }}
            >
              {plan.distintivo}
            </span>
          )}

          <h3 className="text-[26px] font-black text-brand-deep">{plan.titulo}</h3>

          <p className="text-[17px] font-light leading-relaxed text-ink">
            {plan.resumen}
          </p>

          {/* Hueco del precio, con la misma jerarquía que en el modelo. */}
          <div className="flex flex-wrap gap-3">
            <div
              className="rounded-[14px] border px-4 py-3.5"
              style={{ background: "#FAFAFB", borderColor: "#E3E6EA" }}
            >
              <p className="text-[13px] text-ink-subtle">Cuota mensual</p>
              <p className="text-[22px] font-black text-brand-deep">
                {plan.cuota ?? "A cotizar"}
              </p>
              <p className="text-[13px] text-ink-subtle">Según el equipo y el plazo</p>
            </div>
          </div>

          <ol className="flex list-decimal flex-col gap-2 pl-5 text-base text-ink">
            {plan.pasos.map((paso) => (
              <li key={paso}>{paso}</li>
            ))}
          </ol>

          <a
            href={plan.href}
            className="mt-1 w-fit rounded-full px-6 py-3.5 font-bold text-white transition-colors hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            style={{ background: "#2968FE" }}
          >
            {plan.cta}
          </a>

          {plan.nota && (
            <span className="text-[13px] text-ink-subtle">{plan.nota}</span>
          )}

          <a
            href={whatsapp}
            className="w-fit text-[15px] font-bold text-brand underline decoration-brand/40 underline-offset-4"
          >
            O pregunta por este plan
          </a>
        </div>
      </div>
    </div>
  );
}

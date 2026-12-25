"use client";

import { useState } from "react";

import { planes } from "@/lib/fuentes-llenador";
import { track } from "@/lib/tracking";

/**
 * Los tres planes, en pestañas.
 *
 * Mismo patrón que los planes de ósmosis: tres botones arriba y una tarjeta
 * debajo, porque los tres llevan el mismo equipo y lo que cambia es cómo se
 * paga. Verlos a la vez obliga a comparar columnas que no se corresponden.
 *
 * Accesible por teclado con las flechas, que es lo que espera un lector de
 * pantalla al oír «pestaña».
 */
const FONDO_TARJETA = "#0A3F80";
const FONDO_PRECIO = "#024EA2";

export default function PlanesFuente({ whatsapp }: { whatsapp: string }) {
  const [activo, setActivo] = useState(0);
  const plan = planes[activo];

  const mover = (delta: number) =>
    setActivo((previo) => (previo + delta + planes.length) % planes.length);

  const elegir = (i: number) => {
    setActivo(i);
    track("plan_consultado", { contexto: planes[i]?.clave, ubicacion: "fuentes-llenador" });
  };

  return (
    <div>
      <div role="tablist" aria-label="Planes de fuente de agua" className="flex flex-wrap gap-2">
        {planes.map((item, indice) => {
          const seleccionado = indice === activo;
          return (
            <button
              key={item.clave}
              type="button"
              role="tab"
              id={`pestana-fuente-${item.clave}`}
              aria-selected={seleccionado}
              aria-controls={`panel-fuente-${item.clave}`}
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
              className="min-h-[44px] rounded-full px-5 py-3 text-[15px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              style={
                seleccionado
                  ? { background: "#ffffff", color: "#024EA2" }
                  : { background: "transparent", color: "#E3EEFA", border: "1px solid #3E70AE" }
              }
            >
              {item.pestana}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-fuente-${plan.clave}`}
        aria-labelledby={`pestana-fuente-${plan.clave}`}
        tabIndex={0}
        className="mt-6 flex flex-wrap gap-10 rounded-3xl p-8"
        style={{ background: FONDO_TARJETA }}
      >
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
          {plan.distintivo && (
            <span
              className="w-fit rounded-full px-3 py-1 text-xs font-black tracking-wide"
              style={{ background: "#49C4DB", color: "#02305F" }}
            >
              {plan.distintivo}
            </span>
          )}

          <h3 className="text-[26px] font-black text-white">{plan.titulo}</h3>

          <p className="text-[17px] font-light leading-relaxed" style={{ color: "#E3EEFA" }}>
            {plan.resumen}
          </p>

          <div className="w-fit rounded-[14px] px-5 py-4" style={{ background: FONDO_PRECIO }}>
            <p className="text-[26px] font-black leading-tight text-white">{plan.precio}</p>
            <p className="mt-1 text-[13px]" style={{ color: "#C9DCF2" }}>
              {plan.precioNota}
            </p>
          </div>

          <ul className="flex flex-col gap-2">
            {plan.pasos.map((paso) => (
              <li key={paso} className="flex gap-2 text-base" style={{ color: "#E3EEFA" }}>
                <span aria-hidden="true" style={{ color: "#49C4DB" }}>
                  ✓
                </span>
                <span>{paso}</span>
              </li>
            ))}
          </ul>

          <a
            href={whatsapp}
            className="mt-1 w-fit rounded-full bg-white px-6 py-3.5 font-bold transition-colors hover:bg-[#EAF6FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            style={{ color: "#024EA2" }}
          >
            {plan.cta}
          </a>

          {plan.nota && (
            <span className="text-[13px]" style={{ color: "#C9DCF2" }}>
              {plan.nota}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

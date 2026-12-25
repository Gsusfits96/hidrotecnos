"use client";

import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";

export type PlanPestana = {
  id: string;
  titulo: string;
  texto: string;
  imagen: { src: string; alt: string; width: number; height: number };
  pasos: { titulo: string; texto: string }[];
  href: string;
  cta: string;
};

/**
 * Las tres formas de contratar, en pestañas.
 *
 * Reproduce las pestañas del sitio actual: controles centrados, el activo en
 * azul profundo, y dentro una imagen con el proceso en tres pasos. Se hace con
 * botones y `role="tab"` en lugar de con divs clicables para que se pueda
 * recorrer con el teclado, que es lo que el componente de Divi no ofrecía.
 */
export default function PlanesTabs({ planes }: { planes: PlanPestana[] }) {
  const [activo, setActivo] = useState(0);
  const base = useId();
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  function mover(destino: number) {
    const i = (destino + planes.length) % planes.length;
    setActivo(i);
    botones.current[i]?.focus();
  }

  function alTeclado(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      mover(activo + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      mover(activo - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      mover(0);
    } else if (event.key === "End") {
      event.preventDefault();
      mover(planes.length - 1);
    }
  }

  const plan = planes[activo];

  return (
    <div className="mt-6">
      <div
        role="tablist"
        aria-label="Planes de contratación"
        className="flex flex-wrap justify-center gap-1"
      >
        {planes.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              botones.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${p.id}`}
            aria-selected={i === activo}
            aria-controls={`${base}-panel-${p.id}`}
            tabIndex={i === activo ? 0 : -1}
            onClick={() => setActivo(i)}
            onKeyDown={alTeclado}
            className={[
              "min-h-[3rem] rounded-t-[10px] px-5 py-3 text-center text-lg font-semibold transition-colors",
              i === activo
                ? "bg-brand-deep text-white"
                : "bg-[#f4f4f4] text-brand-deep hover:bg-brand-100",
            ].join(" ")}
          >
            {p.titulo}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${base}-panel-${plan.id}`}
        aria-labelledby={`${base}-tab-${plan.id}`}
        className="rounded-b-[24px] border border-line bg-white p-6 md:p-10"
      >
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <Image
            src={plan.imagen.src}
            alt={plan.imagen.alt}
            width={plan.imagen.width}
            height={plan.imagen.height}
            sizes="(max-width: 1024px) 90vw, 520px"
            className="h-auto w-full rounded-[16px] object-cover"
          />

          <div>
            <h3 className="text-[26px] font-black leading-tight text-brand-deep">
              {plan.titulo}
            </h3>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
              {plan.texto}
            </p>

            <p className="mt-7 text-lg font-bold text-brand-deep">
              Cómo funciona: el proceso en 3 pasos
            </p>

            <ol className="mt-5 grid gap-5 sm:grid-cols-3">
              {plan.pasos.map((paso, i) => (
                <li key={paso.titulo}>
                  <span
                    aria-hidden="true"
                    className="block text-3xl font-bold leading-none text-brand"
                  >
                    0{i + 1}
                  </span>
                  <p className="mt-2 font-bold text-brand-deep">
                    {paso.titulo}
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink">
                    {paso.texto}
                  </p>
                </li>
              ))}
            </ol>

            <a href={plan.href} className="boton-accion mt-8">
              {plan.cta}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { track } from "@/lib/tracking";

import Campo from "@/components/calculators/Campo";
import TrackedContact from "@/components/TrackedContact";
import {
  calcularCapacidad,
  describirEspacio,
  MARGEN_SEGURIDAD,
} from "@/lib/calculators";
import { whatsappHref } from "@/lib/site";

/**
 * Calculadora: qué capacidad de equipo necesita un espacio.
 *
 * El cálculo no adivina el modelo: estima cuánta agua hace falta en la franja
 * de mayor demanda, que es el dato que decide si un equipo se queda corto. El
 * modelo concreto lo propone un asesor, porque depende del punto de instalación.
 *
 * Los valores de partida son suposiciones declaradas, no datos del cliente:
 * litros por persona al día, duración de la franja punta y qué parte del
 * consumo cae en ella. Se explican uno por uno para que se puedan corregir.
 */

const n = (v: string): number => {
  const parsed = Number(v.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
};

const num = (v: number): string =>
  v.toLocaleString("es-PA", { maximumFractionDigits: 2 });

export default function CalculadoraCapacidad() {
  const [personas, setPersonas] = useState("25");
  const [litros, setLitros] = useState("1.5");
  const [horas, setHoras] = useState("2");
  const [fraccion, setFraccion] = useState("50");

  /** Igual que en la calculadora de garrafón: cuenta el primer uso real. */
  const yaMedido = useRef(false);
  useEffect(() => {
    if (yaMedido.current) return;
    yaMedido.current = true;
    track("calculadora_usada", {
      herramienta: "capacidad-oficina",
      ubicacion: "calculadora",
    });
  }, [personas, litros, horas, fraccion]);

  const resultado = useMemo(
    () =>
      calcularCapacidad({
        personas: n(personas),
        litrosPorPersonaDia: n(litros),
        horasDeMayorDemanda: n(horas),
        fraccionEnLaFranja: n(fraccion) / 100,
      }),
    [personas, litros, horas, fraccion],
  );

  const espacio = describirEspacio(resultado.capacidadSugeridaLitros);
  const sinDatos = n(personas) <= 0;

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form
        className="space-y-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Datos del espacio"
      >
        <fieldset className="space-y-6">
          <legend className="text-lg font-bold text-brand-deep">
            Tu espacio
          </legend>

          <Campo
            id="cap-personas"
            label="Cuántas personas lo usan"
            value={personas}
            onChange={setPersonas}
            suffix="personas"
            hint="Cuenta a todas las que beben agua allí, no solo la plantilla fija."
          />

          <Campo
            id="cap-litros"
            label="Litros por persona al día"
            value={litros}
            onChange={setLitros}
            suffix="litros"
            step={0.1}
            hint="1,5 litros es una referencia habitual de consumo de agua al día en un entorno de trabajo. Cámbiala si en tu caso beben más."
          />

          <Campo
            id="cap-horas"
            label="Duración de la franja de mayor demanda"
            value={horas}
            onChange={setHoras}
            suffix="horas"
            step={0.5}
            min={0.25}
            hint="El rato en que casi todos coinciden: el recreo, el cambio de turno, la pausa de la mañana."
          />

          <Campo
            id="cap-fraccion"
            label="Qué parte del consumo diario cae en esa franja"
            value={fraccion}
            onChange={setFraccion}
            suffix="%"
            min={0}
            hint="Si no tienes el dato, deja el 50%: es una suposición razonable y el resultado se puede ajustar."
          />
        </fieldset>
      </form>

      <div className="space-y-6">
        <div className="panel-tinte p-6" aria-live="polite">
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink-subtle">
            Consumo diario
          </h2>
          <p className="mt-2 text-3xl font-bold tabular-nums text-brand-deep">
            {num(resultado.litrosPorDia)}
            <span className="text-base font-normal text-ink-muted"> litros</span>
          </p>
        </div>

        <div className="panel-tinte p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink-subtle">
            En la franja de mayor demanda
          </h2>
          <p className="mt-2 text-3xl font-bold tabular-nums text-brand-deep">
            {num(resultado.litrosEnLaFranja)}
            <span className="text-base font-normal text-ink-muted"> litros</span>
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Equivale a {num(resultado.litrosPorHoraEnLaFranja)} litros por hora.
          </p>
        </div>

        <div className="rounded-[20px] border border-brand-200 bg-brand-50 p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink-subtle">
            Capacidad recomendada
          </h2>
          <p className="mt-2 text-3xl font-bold tabular-nums text-brand-deep">
            {num(resultado.capacidadSugeridaLitros)}
            <span className="text-base font-normal text-ink-muted"> litros</span>
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Incluye un margen del {MARGEN_SEGURIDAD * 100}% para no quedarse corto
            en el peor momento.
          </p>

          <div className="mt-4 border-t border-brand-200 pt-4">
            <p className="font-bold text-brand-deep">{espacio.etiqueta}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              {espacio.detalle}
            </p>
          </div>

          {!sinDatos && (
            <TrackedContact
              channel="whatsapp"
              location="calculadora-capacidad"
              context="capacidad-oficina"
              href={whatsappHref(
                `Hola, necesito dimensionar un equipo para ${num(resultado.litrosPorDia)} litros al día.`,
                "calculadora-capacidad",
              )}
              className="mt-5 inline-block rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
            >
              Que un asesor confirme el equipo
            </TrackedContact>
          )}
        </div>

        <details className="panel p-6">
          <summary className="cursor-pointer py-2.5 font-bold text-brand-deep">
            Cómo se calcula
          </summary>
          <div className="mt-4 space-y-1.5 text-sm">
            {resultado.metodo.map((paso) => (
              <p key={paso} className="font-mono text-xs leading-relaxed text-ink-muted">
                {paso}
              </p>
            ))}
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-subtle">
              Qué no tiene en cuenta
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-subtle">
              <li>
                La temperatura a la que se pide el agua. El agua fría exige más
                al equipo que la de temperatura ambiente.
              </li>
              <li>
                La capacidad del punto de suministro donde se instala, que es lo
                que en la práctica limita el caudal.
              </li>
              <li>
                Los picos extraordinarios: una jornada abierta al público, un
                evento puntual.
              </li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ink-subtle">
              Por eso el resultado es una estimación de partida y no una
              recomendación final de modelo.
            </p>
          </div>
        </details>
      </div>
    </div>
  );
}

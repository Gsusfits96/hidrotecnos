"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { track } from "@/lib/tracking";

import Campo from "@/components/calculators/Campo";
import TrackedContact from "@/components/TrackedContact";
import {
  calcularGarrafonVsPurificador,
  LITROS_POR_GARRAFON,
} from "@/lib/calculators";
import { whatsappHref } from "@/lib/site";

const n = (v: string): number => {
  const parsed = Number(v.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
};

const dinero = (v: number): string =>
  v.toLocaleString("es-PA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function CalculadoraGarrafon() {
  const [garrafones, setGarrafones] = useState("8");
  const [precio, setPrecio] = useState("3.50");
  const [entrega, setEntrega] = useState("5");
  const [cuota, setCuota] = useState("");
  const [instalacion, setInstalacion] = useState("0");
  const [meses, setMeses] = useState("24");

  /**
   * Una sola medición por visita a la calculadora.
   *
   * Se dispara con el primer cambio real de un valor, no al montar: montar no
   * significa usar, y quien abre la página y se va sin tocar nada no ha usado
   * la herramienta. El `ref` evita que cada tecla cuente como un uso.
   */
  const yaMedido = useRef(false);
  useEffect(() => {
    if (yaMedido.current) return;
    yaMedido.current = true;
    track("calculadora_usada", {
      herramienta: "garrafon-vs-purificador",
      ubicacion: "calculadora",
    });
  }, [garrafones, precio, entrega, cuota, instalacion, meses]);

  const resultado = useMemo(
    () =>
      calcularGarrafonVsPurificador({
        garrafonesPorMes: n(garrafones),
        precioGarrafon: n(precio),
        costoEntregaMensual: n(entrega),
        cuotaPlanMensual: cuota.trim() === "" ? null : n(cuota),
        costoInstalacion: n(instalacion),
        meses: Math.round(n(meses)) || 1,
      }),
    [garrafones, precio, entrega, cuota, instalacion, meses],
  );

  const hayCuota = resultado.costoMensualPurificador !== null;
  const planMasCaro = hayCuota && (resultado.ahorroMensual ?? 0) < 0;

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* ---------------------------------------------------------- entradas */}
      <form
        className="space-y-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Datos para la comparación"
      >
        <fieldset className="space-y-6">
          <legend className="text-lg font-bold text-brand-deep">
            Lo que gastas hoy
          </legend>

          <Campo
            id="calc-garrafones"
            label="Garrafones al mes"
            value={garrafones}
            onChange={setGarrafones}
            suffix="garrafones"
            hint={`Un garrafón son ${LITROS_POR_GARRAFON} litros.`}
          />

          <Campo
            id="calc-precio"
            label="Precio de cada garrafón"
            value={precio}
            onChange={setPrecio}
            prefix="$"
            step={0.01}
          />

          <Campo
            id="calc-entrega"
            label="Cargo por entrega al mes"
            value={entrega}
            onChange={setEntrega}
            prefix="$"
            step={0.01}
            hint="Déjalo en 0 si no te cobran la entrega aparte."
          />
        </fieldset>

        <fieldset className="space-y-6 border-t border-line pt-6">
          <legend className="text-lg font-bold text-brand-deep">
            El plan que te cotizamos
          </legend>

          <Campo
            id="calc-cuota"
            label="Cuota mensual del plan"
            value={cuota}
            onChange={setCuota}
            prefix="$"
            step={0.01}
            placeholder="la de tu cotización"
            hint="Escribe la cuota que te hayamos dado. No publicamos tarifas en la web: dependen del modelo y del consumo de tu espacio."
          />

          <Campo
            id="calc-instalacion"
            label="Costo de instalación"
            value={instalacion}
            onChange={setInstalacion}
            prefix="$"
            step={0.01}
            hint="Con los planes actuales es 0."
          />

          <Campo
            id="calc-meses"
            label="Comparar a"
            value={meses}
            onChange={setMeses}
            suffix="meses"
            min={1}
            hint="Se usa para repartir la instalación y calcular el ahorro acumulado."
          />
        </fieldset>
      </form>

      {/* ---------------------------------------------------------- resultado */}
      <div className="space-y-6">
        <div
          className="panel-tinte p-6"
          aria-live="polite"
        >
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink-subtle">
            Con garrafones
          </h2>
          <p className="mt-2 text-3xl font-bold tabular-nums text-brand-deep">
            ${dinero(resultado.costoMensualGarrafones)}
            <span className="text-base font-normal text-ink-muted"> al mes</span>
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {resultado.litrosPorMes.toLocaleString("es-PA")} litros al mes.
          </p>
        </div>

        {hayCuota ? (
          <>
            <div className="panel-tinte p-6">
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink-subtle">
                Con el plan
              </h2>
              <p className="mt-2 text-3xl font-bold tabular-nums text-brand-deep">
                ${dinero(resultado.costoMensualPurificador ?? 0)}
                <span className="text-base font-normal text-ink-muted"> al mes</span>
              </p>
            </div>

            <div
              className={`rounded-lg border p-6 ${
                planMasCaro
                  ? "border-danger/30 bg-danger-bg"
                  : "border-brand-200 bg-brand-50"
              }`}
            >
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink-subtle">
                {planMasCaro ? "Diferencia" : "Ahorro"}
              </h2>
              <p
                className={`mt-2 text-3xl font-bold tabular-nums ${
                  planMasCaro ? "text-danger" : "text-brand-deep"
                }`}
              >
                {planMasCaro ? "−" : "+"}${dinero(Math.abs(resultado.ahorroMensual ?? 0))}
                <span className="text-base font-normal text-ink-muted"> al mes</span>
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {planMasCaro
                  ? `Con estos números el plan cuesta más que los garrafones. No te lo vamos a maquillar: conviene revisar el modelo o el consumo.`
                  : `${dinero(Math.abs(resultado.ahorroEnHorizonte ?? 0))} de ${
                      resultado.ahorroEnHorizonte && resultado.ahorroEnHorizonte < 0 ? "diferencia" : "ahorro"
                    } en el periodo comparado.`}
              </p>
              {resultado.mesesHastaEquilibrio !== null &&
                resultado.mesesHastaEquilibrio > 0 &&
                !planMasCaro && (
                  <p className="mt-2 text-sm text-ink-muted">
                    La instalación se recupera a los{" "}
                    <strong className="text-ink">
                      {resultado.mesesHastaEquilibrio.toFixed(1)} meses
                    </strong>
                    .
                  </p>
                )}
            </div>
          </>
        ) : (
          <div className="panel p-6">
            <h2 className="text-lg font-bold">Falta un dato para comparar</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Escribe la cuota mensual de tu cotización y la comparación se
              completa al instante. Si todavía no la tienes, pídela y te decimos
              también qué equipo encaja mejor con tu consumo.
            </p>
            <TrackedContact
              channel="whatsapp"
              location="calculadora-garrafon"
              context="garrafon-vs-purificador"
              href={whatsappHref(
                "Hola, quiero la cuota mensual de un plan de purificador.",
                "calculadora-garrafon",
              )}
              className="mt-4 inline-block rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
            >
              Pedir la cuota por WhatsApp
            </TrackedContact>
          </div>
        )}

        {/* La metodología va visible, no escondida. Quien no pueda comprobar el
            número no tiene por qué creérselo. */}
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
          <p className="mt-4 max-w-[68ch] text-xs leading-relaxed text-ink-subtle">
            Los valores iniciales son un ejemplo editable, no una tarifa. El
            precio de cada garrafón y el consumo son datos tuyos: ajústalos a lo
            que pagas de verdad.
          </p>
        </details>
      </div>
    </div>
  );
}

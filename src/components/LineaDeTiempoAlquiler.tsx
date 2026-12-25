"use client";

import { useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { IMPUESTO, cuotaMinima } from "@/lib/precios";

/**
 * El alquiler con opción a compra, mes a mes.
 *
 * Es la modalidad que menos se entiende y la que más se vende, y hasta ahora se
 * explicaba en una frase: «la mitad de cada cuota se abona al equipo y a los 24
 * meses es tuyo». Esa frase es cierta y no dice nada. Lo que la gente quiere
 * saber es qué pasa en el mes 7, o en el 18.
 *
 * Aquí se mueve una barra por los 24 meses y se ve, en cada punto, cuánto se ha
 * pagado y cuánto de eso ya está abonado al equipo. Es la misma información que
 * ya estaba publicada (el 50%, los 24 meses) puesta donde se puede recorrer.
 *
 * Dos cosas que este bloque NO hace:
 *
 *  · **No dice cuánto cuesta el equipo.** El cliente publica cuotas por equipo,
 *    no precios de lista para todos, así que calcular un «precio total» sería
 *    inventarlo. Lo que se enseña es lo abonado, que es un dato que se deriva de
 *    lo publicado.
 *  · **No promete que a los 24 meses esté pagado al 100% por aritmética.** Dice
 *    lo que el cliente dice: cumplidos los 24 meses, el equipo es tuyo.
 *
 * La cifra de partida es la cuota mínima publicada, y se dice que es un ejemplo.
 */

const MESES = 24;

/** La cuota mínima publicada, en número, para poder multiplicarla. */
const CUOTA = Number(cuotaMinima.replace("$", ""));

/** Lo que se abona al equipo de cada cuota. El cliente publica la mitad. */
const FRACCION_ABONO = 0.5;

const euros = (n: number) =>
  n.toLocaleString("es-PA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function LineaDeTiempoAlquiler() {
  const [mes, setMes] = useState(12);

  const pagado = CUOTA * mes;
  const abonado = pagado * FRACCION_ABONO;
  const restantes = MESES - mes;
  const porcentaje = Math.round((mes / MESES) * 100);
  const esTuyo = mes >= MESES;

  return (
    <section aria-labelledby="linea-alquiler">
      <Encabezado
        id="linea-alquiler"
        titulo="¿Y en qué mes pasa qué?"
        entrada={`Mueve la barra y mira cómo avanza el alquiler con opción a compra. La cuota del ejemplo es la mínima publicada, ${cuotaMinima} + ${IMPUESTO} al mes.`}
      />

      <div className="mt-8 panel p-6 md:p-8">
        <label
          htmlFor="mes"
          className="flex flex-wrap items-baseline justify-between gap-2"
        >
          <span className="font-bold text-brand-deep">
            Mes {mes} de {MESES}
          </span>
          <span className="text-sm text-ink-subtle">
            {esTuyo ? "El equipo ya es tuyo" : `Faltan ${restantes} meses`}
          </span>
        </label>

        <input
          id="mes"
          type="range"
          min={1}
          max={MESES}
          step={1}
          value={mes}
          onChange={(e) => setMes(Number(e.target.value))}
          aria-valuetext={`Mes ${mes} de ${MESES}`}
          className="deslizador mt-4"
        />

        {/* La barra de avance. Es decorativa: el porcentaje va escrito al lado,
            así que quien no la ve no pierde el dato. */}
        <div
          aria-hidden="true"
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-brand-100"
        >
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
            style={{ width: `${porcentaje}%` }}
          />
        </div>

        <dl className="mt-8 grid gap-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm font-bold uppercase tracking-wide text-brand-700">
              Llevas pagado
            </dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-brand-deep">
              ${euros(pagado)}
            </dd>
            <dd className="mt-1 text-sm text-ink-subtle">
              {mes} {mes === 1 ? "cuota" : "cuotas"} de {cuotaMinima}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-bold uppercase tracking-wide text-brand-700">
              Abonado a tu equipo
            </dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-brand">
              ${euros(abonado)}
            </dd>
            <dd className="mt-1 text-sm text-ink-subtle">
              la mitad de cada cuota
            </dd>
          </div>
          <div>
            <dt className="text-sm font-bold uppercase tracking-wide text-brand-700">
              Propiedad
            </dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-brand-deep">
              {esTuyo ? "Tuya" : `${porcentaje}%`}
            </dd>
            <dd className="mt-1 text-sm text-ink-subtle">
              {esTuyo
                ? "cumplidos los 24 meses, el equipo pasa a ser tuyo"
                : `al mes ${MESES}`}
            </dd>
          </div>
        </dl>

        <p className="mt-6 max-w-[72ch] border-t border-line pt-4 text-sm leading-relaxed text-ink-muted">
          La financiación es al <strong>0% de interés</strong>: el total no crece
          con el tiempo, así que pagar en cuotas no cuesta más que pagar de una
          vez. Y la cuota real depende del equipo que elijas; la de este ejemplo
          es la mínima publicada.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href="/planes/alquiler-opcion-a-compra/"
            className="rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
          >
            Ver el plan completo
          </a>
          <a
            href="/planes/precios/"
            className="rounded-[12px] border border-brand-deep/50 bg-surface px-5 py-2.5 font-bold text-brand-deep transition-colors hover:bg-brand-50"
          >
            Ver las cuotas por equipo
          </a>
        </div>
      </div>
    </section>
  );
}

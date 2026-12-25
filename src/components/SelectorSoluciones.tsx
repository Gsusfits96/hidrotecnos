"use client";

import { useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { cuotaDe } from "@/lib/equipos";
import { whatsappHref } from "@/lib/site";

/**
 * Soluciones por caso de uso.
 *
 * El hub listaba artículos. Quien llega a /soluciones/ no viene a leer: viene a
 * reconocerse en un caso («esto es para mi casa», «esto es para mi oficina») y a
 * ver qué implica. Sigue el patrón de las webs que mejor lo hacen: el producto
 * como héroe, texto breve y una sola llamada a la acción por opción, con el aire
 * suficiente para que se vea.
 *
 * Los tres casos son los del propio cliente: hogar, oficina y alta afluencia.
 * Los equipos y las cuotas salen de la tabla publicada, no de una estimación.
 */

type Caso = {
  id: string;
  etiqueta: string;
  titulo: string;
  resumen: string;
  /** Lo que cambia respecto a los otros dos. */
  puntos: string[];
  /** Equipos que encajan, por su clave en la tabla de precios. */
  equipos: Parameters<typeof cuotaDe>[0][];
  href: string;
};

const casos: Caso[] = [
  {
    id: "hogar",
    etiqueta: "En mi casa",
    titulo: "Agua purificada en la cocina",
    resumen:
      "Un equipo conectado a la red, sin garrafones que cargar, limpiar ni almacenar. Se instala sobre el fregadero o en el suelo, según el espacio que tengas.",
    puntos: [
      "Se acaban los botellones y las idas al supermercado",
      "Instalación incluida y sin costo de entrada",
      "Prueba de 10 días antes de decidir",
    ],
    equipos: ["plumita", "osmosis-5-etapas"],
    href: "/soluciones/hogar/",
  },
  {
    id: "oficina",
    etiqueta: "En mi oficina",
    titulo: "Agua para el equipo de trabajo",
    resumen:
      "Para espacios donde bebe gente todos los días. El criterio deja de ser el sitio que ocupa y pasa a ser cuánta agua hace falta en la hora de más movimiento.",
    puntos: [
      "Agua fría, caliente y a temperatura ambiente",
      "Mantenimiento y cambio de filtros incluidos en el plan",
      "Sin que nadie tenga que estar pendiente de reponer nada",
    ],
    equipos: ["ultrafiltracion-4-etapas", "fuente-de-agua"],
    href: "/soluciones/oficina/",
  },
  {
    id: "alto-trafico",
    etiqueta: "Mucha gente a la vez",
    titulo: "Colegios, bodegas y plantas",
    resumen:
      "Donde el consumo se concentra en franjas cortas: el cambio de turno, el recreo. Lo que decide aquí no es el tamaño del equipo, sino cuánto tarda en recuperarse después de un pico.",
    puntos: [
      "Suministro continuo, sin botellones que reponer",
      "Fuentes con sensor: se sirve sin tocar superficie",
      "Mantenimiento programado sin parar la operación",
    ],
    equipos: ["ultrafiltracion-4-etapas"],
    href: "/soluciones/alto-trafico/",
  },
];

export default function SelectorSoluciones() {
  const [activo, setActivo] = useState(casos[0].id);
  const caso = casos.find((c) => c.id === activo) ?? casos[0];

  return (
    <section aria-labelledby="soluciones-selector">
      <Encabezado
        id="soluciones-selector"
        titulo="¿Dónde lo vas a poner?"
        entrada="Los tres casos son distintos de verdad: cambia el equipo, cambia la instalación y cambia cuánta agua tiene que dar en el peor momento."
      />

      <div
        role="tablist"
        aria-label="Caso de uso"
        className="mt-6 flex flex-wrap gap-2"
      >
        {casos.map((c) => {
          const a = c.id === activo;
          return (
            <button
              key={c.id}
              role="tab"
              type="button"
              aria-selected={a}
              onClick={() => setActivo(c.id)}
              className={[
                "rounded-full border px-5 py-2.5 font-bold transition-all duration-200",
                a
                  ? "border-brand bg-brand text-white shadow-card-brand"
                  : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
              ].join(" ")}
            >
              {c.etiqueta}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-live="polite"
        key={caso.id}
        className="mt-6 grid animate-aparecer gap-8 rounded-xl border border-line bg-gradient-to-br from-brand-50 to-surface p-8 shadow-card lg:grid-cols-[1.4fr_1fr]"
      >
        <div className="text-center">
          <h3 className="text-[26px] font-black leading-tight text-brand-deep">{caso.titulo}</h3>
          <p className="mx-auto mt-4 max-w-[56ch] text-[15px] leading-relaxed text-ink-muted">
            {caso.resumen}
          </p>

          {/* Cada punto va centrado como una unidad: el check y el texto
              juntos, bajo el título centrado. Antes el título quedaba a la
              izquierda y el párrafo centrado: dos ejes en el mismo bloque. */}
          <ul className="mt-6 space-y-3">
            {caso.puntos.map((punto) => (
              <li key={punto} className="flex items-center justify-center gap-3 text-ink-muted">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 shrink-0 text-brand"
                >
                  <path d="M3 8.5 6.5 12 13 4.5" />
                </svg>
                <span>{punto}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={whatsappHref(
                `Hola, quiero un equipo para ${caso.etiqueta.toLowerCase()}.`,
                "soluciones",
              )}
              className="rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
            >
              Pedir la prueba de 10 días
            </a>
            <a
              href={caso.href}
              className="rounded-[12px] border border-brand-deep/50 bg-surface px-6 py-3 font-bold text-brand-deep transition-colors hover:bg-brand-100"
            >
              Ver esta solución
            </a>
          </div>
        </div>

        {/* Los equipos que encajan, con su cuota publicada. */}
        <div className="panel p-6">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-700">
            Equipos que encajan
          </p>
          <ul className="mt-4 space-y-4">
            {caso.equipos.map((clave) => {
              const cuota = cuotaDe(clave);
              return (
                <li key={clave} className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-bold text-brand-deep">
                    {nombreDe(clave)}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-brand">
                    {cuota ?? "al cotizar"}
                  </span>
                </li>
              );
            })}
          </ul>
          <a
            href="/equipos/"
            className="mt-5 inline-block font-bold text-brand-deep transition-colors hover:text-brand"
          >
            Ver la vitrina completa<span aria-hidden="true"> →</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * El nombre comercial de un equipo a partir de su clave.
 *
 * Se resuelve aquí y no importando la lista entera para que el componente de
 * cliente no arrastre descripciones y rutas de imagen que no necesita.
 */
function nombreDe(clave: string): string {
  const nombres: Record<string, string> = {
    plumita: "Plumita Cuello de Cisne",
    "osmosis-5-etapas": "Ósmosis Inversa Hidro-Super Pure",
    "ultrafiltracion-4-etapas": "Dispensador FlowLine FA-101",
    "fuente-de-agua": "Fuente Fountain Line",
    "filtro-de-ducha": "Filtro de Ducha Hidro-Super Pure",
  };
  return nombres[clave] ?? clave;
}

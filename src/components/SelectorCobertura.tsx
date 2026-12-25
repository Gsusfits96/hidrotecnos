"use client";

import { Fragment, useMemo, useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { Icono } from "@/components/Iconos";
import { site, whatsappHref } from "@/lib/site";

type Zona = {
  nombre: string;
  /** Cómo lo escribe la gente. Sirve para contrastar lo que teclean. */
  alias: string[];
  detalle: string;
};

const zonas: Zona[] = [
  {
    nombre: "Ciudad de Panamá",
    alias: ["panama", "ciudad", "capital", "san miguelito", "tocumen", "betania", "juan diaz", "bella vista", "calidonia", "parque lefevre"],
    detalle:
      "Zona de instalación y servicio, con equipos ya funcionando. Incluye los corregimientos donde tenemos presencia.",
  },
  {
    nombre: "Panamá Oeste",
    alias: ["oeste", "arraijan", "la chorrera", "chorrera", "capira", "chame", "san carlos", "bugaba"],
    detalle:
      "Zona de instalación y servicio. Es la zona con más contenido e instalaciones documentadas en este sitio.",
  },
  {
    nombre: "Panamá Pacífico",
    alias: ["pacifico", "panama pacifico", "veracruz", "howard"],
    detalle:
      "Zona con promoción propia y prueba gratuita para residentes.",
  },
];

/** Las tres zonas, de oeste a este. Es el orden del esquema, no el de la lista. */
const ORDEN_GEOGRAFICO = ["Panamá Oeste", "Panamá Pacífico", "Ciudad de Panamá"];

/** Quita acentos y signos para que «Panamá» y «panama» sean lo mismo. */
function normalizar(t: string): string {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function SelectorCobertura({
  relacionados = {},
}: {
  /**
   * Guías que ya existen para cada zona, por nombre de zona.
   *
   * Lo calcula el servidor a partir del archivo del blog, no se escribe a mano:
   * si mañana se publica una guía sobre Panamá Pacífico, aparece sola. Y si una
   * zona no tiene ninguna, no se inventa un hueco: simplemente no se muestra
   * esa lista.
   */
  relacionados?: Record<string, { path: string; title: string }[]>;
}) {
  const [consulta, setConsulta] = useState("");
  const [elegida, setElegida] = useState<Zona | null>(null);

  const resultado = useMemo(() => {
    const q = normalizar(consulta);
    if (q.length < 2) return null;
    return (
      zonas.find(
        (z) =>
          normalizar(z.nombre).includes(q) ||
          z.alias.some((a) => q.includes(a) || a.includes(q)),
      ) ?? null
    );
  }, [consulta]);

  return (
    <section aria-labelledby="cobertura-selector">
      <Encabezado
        id="cobertura-selector"
        titulo="¿Llegamos a tu zona?"
        entrada="Escribe dónde lo quieres instalar. Te decimos si es una de las zonas donde ya damos servicio, y si no lo sabemos, lo decimos también."
      />

      <div className="mt-6 max-w-xl">
        <label
          htmlFor="zona"
          className="block text-sm font-bold text-brand-deep"
        >
          Tu zona, corregimiento o barrio
        </label>
        <input
          id="zona"
          type="text"
          value={consulta}
          onChange={(e) => {
            setConsulta(e.target.value);
            setElegida(null);
          }}
          placeholder="Por ejemplo: Arraiján, San Miguelito, Veracruz…"
          autoComplete="off"
          className="mt-2 w-full rounded-full border border-line bg-surface px-5 py-3 text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </div>

      {/* La respuesta. `aria-live` para que quien use lector de pantalla la oiga
          sin tener que buscarla. */}
      <div aria-live="polite" className="mt-5">
        {resultado ? (
          <div className="animate-aparecer rounded-[20px] border-2 border-brand bg-brand-50 p-5">
            <p className="text-sm font-bold uppercase tracking-wide text-brand-700">
              Sí llegamos
            </p>
            <p className="mt-1 text-xl font-bold text-brand-deep">
              {resultado.nombre}
            </p>
            <p className="measure mx-auto mt-2 text-center text-ink-muted">{resultado.detalle}</p>

            {relacionados[resultado.nombre]?.length ? (
              <div className="mt-4 border-t border-brand-200 pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
                  Guías sobre esta zona
                </p>
                <ul className="mt-2 space-y-1.5">
                  {relacionados[resultado.nombre].map((r) => (
                    <li key={r.path}>
                      <a
                        href={r.path}
                        className="link-inline text-sm font-bold text-brand-deep"
                      >
                        {r.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={whatsappHref(
                  `Hola, quiero instalar un purificador en ${resultado.nombre}.`,
                  "cobertura",
                )}
                className="rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
              >
                Pedir la prueba de 10 días
              </a>
              <a
                href="/planes/precios/"
                className="rounded-[12px] border border-brand-deep/50 bg-surface px-5 py-2.5 font-bold text-brand-deep transition-colors hover:bg-brand-100"
              >
                Ver precios
              </a>
            </div>
          </div>
        ) : consulta.trim().length >= 2 ? (
          <div className="animate-aparecer panel-tinte flex flex-col items-center p-5 text-center">
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-deep">
                <Icono nombre="mapa" className="h-4.5 w-4.5" />
              </span>
              <p className="font-bold text-brand-deep">
                No lo tenemos confirmado
              </p>
            </span>
            <p className="mx-auto mt-2 max-w-[52ch] text-ink-muted">
              «{consulta.trim()}» no aparece en las zonas que Hidrotecnos publica.
              Puede que lleguemos igual. Pregúntanos antes de dar nada por hecho y
              te lo confirmamos.
            </p>
            <a
              href={whatsappHref(
                `Hola, ¿atienden en ${consulta.trim()}?`,
                "cobertura",
              )}
              className="mt-4 inline-block rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
            >
              Preguntar por WhatsApp
            </a>
          </div>
        ) : null}
      </div>

      {/* El esquema del corredor.

          No es un mapa a escala y se dice. Lo único que se puede afirmar sin la
          lista oficial de zonas es cómo se sitúan las tres entre sí, y eso es
          geografía conocida: Panamá Oeste al oeste, Panamá Pacífico en la ribera
          oeste del canal, Ciudad de Panamá al este. Dibujar un polígono de
          cobertura sería inventar el dato que precisamente falta.

          El orden se declara aparte porque el de `zonas` es el de la lista de
          abajo, no el geográfico, y el esquema tiene que leerse de oeste a este. */}
      <div className="mt-6">
        <h3 className="text-[19px] font-black leading-snug text-brand-deep">Cómo se reparten</h3>
        <div className="mt-4 overflow-x-auto panel p-6">
          <div className="flex min-w-[560px] items-center gap-4">
            {ORDEN_GEOGRAFICO.map((nombre, i) => {
              const z = zonas.find((x) => x.nombre === nombre);
              if (!z) return null;
              const activa = elegida?.nombre === z.nombre;
              return (
                <Fragment key={z.nombre}>
                  {i === ORDEN_GEOGRAFICO.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="flex shrink-0 flex-col items-center px-3"
                    >
                      <span className="text-xs font-bold uppercase tracking-wide text-ink-subtle">
                        Canal
                      </span>
                      <span className="mt-2 h-14 w-px border-l border-dashed border-brand-200" />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setElegida(z);
                      setConsulta(z.nombre);
                    }}
                    aria-pressed={activa}
                    className={[
                      "flex-1 rounded-md border px-4 py-3 text-sm font-bold transition-all duration-300",
                      activa
                        ? "border-brand bg-brand text-white shadow-card-brand"
                        : "border-line bg-surface-alt text-brand-deep hover:border-brand-200 hover:bg-brand-50",
                    ].join(" ")}
                  >
                    {z.nombre}
                  </button>
                </Fragment>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-ink-subtle">
            Esquema de situación, no un mapa a escala.
          </p>
        </div>
      </div>

      {/* Las zonas publicadas, siempre visibles y pulsables. Es la lista del
          patrón de Baymard: lo que se puede elegir sin escribir. */}
      <h3 className="mt-6 text-lg font-bold text-brand-deep">
        Zonas donde ya damos servicio
      </h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {zonas.map((z, i) => {
          const activa = elegida?.nombre === z.nombre;
          return (
            <button
              key={z.nombre}
              type="button"
              onClick={() => {
                setElegida(z);
                setConsulta(z.nombre);
              }}
              aria-pressed={activa}
              style={{ animationDelay: `${i * 70}ms` }}
              className={[
                "animate-aparecer rounded-[20px] border p-5 text-left transition-all duration-300 hover:-translate-y-1",
                activa
                  ? "border-brand bg-brand-50 shadow-card-brand"
                  : "border-line bg-surface shadow-card hover:border-brand-200",
              ].join(" ")}
            >
              <p className="font-bold text-brand-deep">{z.nombre}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {z.detalle}
              </p>
            </button>
          );
        })}
      </div>

      <p className="measure mx-auto mt-6 text-center text-sm text-ink-subtle">
        Instalamos y damos servicio en {site.coverage.join(", ")}. Si tu zona no
        aparece, pregúntanos y te lo confirmamos antes de que cuentes con
        nosotros.
      </p>
    </section>
  );
}

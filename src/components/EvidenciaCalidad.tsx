"use client";

import { useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { Icono } from "@/components/Iconos";
import SellosCertificacion from "@/components/SellosCertificacion";

const parametros = [
  {
    nombre: "pH",
    queMide: "La acidez o la alcalinidad del agua.",
    porque:
      "Es el parámetro que decide si el agua es agresiva con las tuberías o con el propio equipo. Un pH fuera de rango no se nota al beber, pero se nota en la instalación con el tiempo.",
  },
  {
    nombre: "Cloro residual",
    queMide: "Cuánto cloro queda en el agua después del tratamiento.",
    porque:
      "El cloro es el desinfectante del agua de red, y es también lo que más se nota en el sabor. Medirlo es la forma de comprobar que el filtro de carbón está haciendo su trabajo.",
  },
  {
    nombre: "Turbiedad",
    queMide: "La cantidad de partículas en suspensión que enturbian el agua.",
    porque:
      "Es la medida de lo que se ve. Un agua turbia no es necesariamente peligrosa, pero sí es la señal más rápida de que algo ha cambiado en la fuente o en la instalación.",
  },
  {
    nombre: "Olor",
    queMide: "La percepción olfativa del agua.",
    porque:
      "Es un parámetro organoléptico: lo mide una persona, no un aparato. Vale la pena porque es exactamente lo que percibe quien bebe, y ninguna cifra sustituye a eso.",
  },
  {
    nombre: "Sabor",
    queMide: "La percepción gustativa del agua.",
    porque:
      "Igual que el olor, se evalúa con los sentidos. Es el motivo por el que la mayoría de la gente compra un purificador, y por eso tiene que estar entre los parámetros declarados.",
  },
  {
    nombre: "Color",
    queMide: "La apariencia visual del agua.",
    porque:
      "Aunque parezca redundante con la turbiedad, mide otra cosa: no cuántas partículas hay, sino qué tono tiene el agua. Un agua puede estar clara y aun así tener color.",
  },
];

export default function EvidenciaCalidad() {
  const [abierto, setAbierto] = useState<string | null>(null);

  return (
    <section aria-labelledby="evidencia">
      <Encabezado
        id="evidencia"
        titulo="Qué se puede comprobar, y qué no"
        entrada="En una categoría donde quien compra no puede verificar por sí mismo la calidad del agua que recibe, la evidencia es todo. Esta es la que Hidrotecnos puede enseñar hoy."
      />

      {/* 1: Lo que está declarado y se puede afirmar. */}
      <div className="mt-6 panel p-6">
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-deep">
            <Icono nombre="documento" className="h-4.5 w-4.5" />
          </span>
          <h3 className="text-[19px] font-black leading-snug text-brand-deep">
            Lo que Hidrotecnos declara verificar
          </h3>
        </span>
        <p className="mx-auto mt-3 max-w-[56ch] text-center text-[15px] leading-relaxed text-ink-muted">
          La empresa declara analizar el agua por laboratorio contra la norma
          panameña de agua potable, <strong>COPANIT 21-2019</strong>, y cumplirla
          en seis parámetros. Pulsa cada uno para ver qué mide.
        </p>

        {/* Dos columnas: seis filas apiladas de texto son media página de
            párrafos; en rejilla ocupan la mitad y la página se lee como la
            home, con cada parámetro como una ficha corta. */}
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {parametros.map((p, indice) => {
            const activo = abierto === p.nombre;
            return (
              <li key={p.nombre}>
                {/*
                  Filas uniformes: misma altura mínima, el texto en el centro
                  del hueco y el + siempre en el mismo sitio.

                  Antes la explicación se abría DENTRO de la fila y la rejilla
                  se descuadraba: una celda crecía y su vecina se quedaba
                  corta, y las filas siguientes quedaban a dos alturas. Ahora
                  la explicación se muestra abajo, fuera de la rejilla, y las
                  seis filas quedan alineadas pase lo que pase.
                */}
                <button
                  type="button"
                  onClick={() => setAbierto(activo ? null : p.nombre)}
                  aria-expanded={activo}
                  style={{ animationDelay: `${indice * 50}ms` }}
                  className={[
                    "flex min-h-[72px] w-full animate-aparecer items-center gap-4 rounded-[14px] border p-4 text-left transition-all duration-200",
                    activo
                      ? "border-brand bg-brand-50 shadow-card-brand"
                      : "border-line bg-surface-alt hover:border-brand-200 hover:bg-brand-50",
                  ].join(" ")}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-deep">
                    <Icono nombre="gota" className="h-4 w-4" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[15px] font-bold leading-snug text-brand-deep">
                      {p.nombre}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-ink-muted">
                      {p.queMide}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={[
                      "shrink-0 text-xl font-bold leading-none text-brand transition-transform duration-300",
                      activo ? "rotate-45" : "",
                    ].join(" ")}
                  >
                    +
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* La explicación, en un solo sitio y siempre centrada. */}
        {abierto && (
          <p className="mx-auto mt-4 max-w-[56ch] animate-aparecer text-center text-[15px] leading-relaxed text-ink-muted">
            {parametros.find((p) => p.nombre === abierto)?.porque}
          </p>
        )}

        <p className="measure mx-auto mt-5 text-center text-sm text-ink-subtle">
          El detalle está en{" "}
          <a href="/calidad/laboratorio/" className="link-inline font-bold">
            calidad del agua potable y ensayos de laboratorio
          </a>
          .
        </p>
      </div>

      {/* 2: Los sellos del cliente. */}
      <div className="mt-8 panel p-6">
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-deep">
            <Icono nombre="escudo" className="h-4.5 w-4.5" />
          </span>
          <h3 className="text-[19px] font-black leading-snug text-brand-deep">Certificaciones</h3>
        </span>
        <p className="mx-auto mt-3 max-w-[56ch] text-center text-[15px] leading-relaxed text-ink-muted">
          Sellos de certificación que Hidrotecnos muestra en su web actual. Cada
          uno se publica con dos datos que lo convierten en evidencia y no en
          adorno: la entidad que certifica y el documento que lo respalda.
        </p>

        {/* Sin recuadro detrás: los cinco archivos son azul sobre
            transparente, así que el marco solo los separaba del fondo. */}
        <div className="mt-6">
          <SellosCertificacion escala="panel" tono="claro" centrado />
        </div>
      </div>

    </section>
  );
}

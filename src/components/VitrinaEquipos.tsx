"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { IconoEnCirculo } from "@/components/Iconos";
import { cuotaDe, equipos, espacios, fichaDe, type Espacio } from "@/lib/equipos";

import { resumenEtapas, type Ficha } from "@/lib/fichas";

const MAX_COMPARAR = 3;

/**
 * El nombre del sistema, solo cuando añade algo.
 *
 * Tres tarjetas ya se llaman como su sistema: «Ósmosis Inversa Hidro-Super
 * Pure», «Filtro de Ducha Hidro-Super Pure» y «Ósmosis Hidro-Super Pure
 * Compacta». Repetirlo debajo del título no informa, ocupa dos líneas y empuja
 * el resumen hacia abajo. En el resto sí aporta: «Plumita Cuello de Cisne» no
 * dice en ningún sitio que por dentro sea un Hidro Ultra Pure System, ni
 * «Dispensador Ultra de Pie» que su tren es un Hidro Ultra Pure System 5-Stage
 * Filtration.
 */
function sistemaVisible(nombre: string, sistema: string | undefined): string | null {
  if (!sistema) return null;
  const plano = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  const clave = "hidrosuperpure";
  if (plano(nombre).includes(clave) && plano(sistema).includes(clave)) return null;
  return sistema;
}

/** El primer valor cuya etiqueta empiece por el prefijo dado. */
function datoDe(ficha: Ficha | undefined, prefijo: string): string | null {
  return (
    ficha?.especificaciones.find((d) =>
      d.etiqueta.toLowerCase().startsWith(prefijo.toLowerCase()),
    )?.valor ?? null
  );
}

const FILAS_DE_FICHA: { etiqueta: string; valor: (f: Ficha | undefined) => string | null }[] = [
  { etiqueta: "Modelo", valor: (f) => f?.modelo ?? null },
  { etiqueta: "Sistema", valor: (f) => f?.sistema ?? null },
  { etiqueta: "Etapas", valor: (f) => (f ? resumenEtapas(f) : null) },
  { etiqueta: "Temperaturas", valor: (f) => f?.temperaturas ?? null },
  {
    etiqueta: "Tanque de agua fría",
    valor: (f) => {
      if (!f) return null;
      // Solo el tanque. La fuente HT100BFS declara «Capacidad: 8.0 G.P.H», que
      // es caudal y no volumen: meterlo aquí publicaba un tanque de ocho
      // galones por hora, que no existe.
      const tanque = datoDe(f, "Tanque de agua fría");
      if (tanque) return tanque;
      // Sin agua fría no hay tanque que medir.
      if (!/fr[ií]a/i.test(f.temperaturas)) return "Sin agua fría";
      return "La ficha no lo declara";
    },
  },
  {
    // Cuánto puede enfriar: es lo que decide si alcanza para la hora punta, y
    // es un dato distinto del flujo del grifo. Se separan a propósito, porque
    // sumarlos en una sola fila obligaría a etiquetarla de algo que no es.
    etiqueta: "Capacidad de agua fría",
    valor: (f) => {
      if (!f) return null;
      const capacidad =
        datoDe(f, "Capacidad de enfriamiento") ??
        datoDe(f, "Capacidad de refrigeración") ??
        datoDe(f, "Capacidad");
      if (capacidad) return capacidad;
      if (!/fr[ií]a/i.test(f.temperaturas)) return "Sin agua fría";
      return "La ficha no lo declara";
    },
  },
  { etiqueta: "Flujo de dispensación", valor: (f) => datoDe(f, "Flujo de dispensación") },
  { etiqueta: "Dimensiones", valor: (f) => datoDe(f, "Dimensiones") },
  {
    etiqueta: "Consumo eléctrico",
    valor: (f) => {
      if (!f) return null;
      const consumo = datoDe(f, "Consumo eléctrico");
      if (consumo) return consumo;
      // Se mira la fila del suministro de poder, no cualquier «no requerido»:
      // casi todas las fichas dicen «Desagüe: No requerido», y eso no tiene
      // nada que ver con si el equipo se enchufa.
      const poder = f.requisitos.find((r) =>
        r.etiqueta.toLowerCase().startsWith("suministro de poder"),
      );
      if (poder && /no requerido/i.test(poder.valor)) {
        return "Ninguno: no requiere electricidad";
      }
      return "La ficha no lo declara";
    },
  },
];

export default function VitrinaEquipos() {
  const [espacio, setEspacio] = useState<Espacio | "todos">("todos");
  const [comparando, setComparando] = useState<string[]>([]);

  const visibles = useMemo(
    () =>
      espacio === "todos"
        ? equipos
        : equipos.filter((e) => e.espacios.includes(espacio)),
    [espacio],
  );

  const seleccionados = equipos.filter((e) => comparando.includes(e.clave));

  function alternar(clave: string) {
    setComparando((actual) =>
      actual.includes(clave)
        ? actual.filter((c) => c !== clave)
        : actual.length >= MAX_COMPARAR
          ? actual
          : [...actual, clave],
    );
  }

  return (
    <section aria-labelledby="vitrina-equipos">
      <Encabezado
        id="vitrina-equipos"
        titulo="Los equipos, uno por uno"
        entrada={`Dinos dónde lo vas a poner y te quedas solo con los que encajan. Marca hasta ${MAX_COMPARAR} y los ves frente a frente.`}
      />

      <ol className="mt-7 grid gap-4 sm:grid-cols-3">
        {[
          {
            n: "1",
            icono: "mapa" as const,
            titulo: "Dónde va a estar",
            texto:
              "En una mesa o en el suelo. Filtra por espacio y desaparecen los que no encajan.",
          },
          {
            n: "2",
            icono: "equipo" as const,
            titulo: "Cuántas personas beben",
            texto:
              "No es lo mismo una casa de cuatro que una bodega de sesenta. La capacidad se paga.",
          },
          {
            n: "3",
            icono: "gota" as const,
            titulo: "Qué tiene tu agua",
            texto:
              "Sabor a cloro se resuelve con carbón. Agua de pozo con sales pide ósmosis inversa.",
          },
        ].map((paso) => (
          <li
            key={paso.n}
            className="panel panel-acento flex flex-col items-center p-5 text-center"
          >
            <span className="flex w-full items-center justify-between">
              <IconoEnCirculo nombre={paso.icono} />
              <span
                aria-hidden="true"
                className="text-[40px] font-black leading-none text-brand-100"
              >
                {paso.n}
              </span>
            </span>
            <h3 className="mt-4 text-[17px] font-black leading-snug text-brand-deep">
              {paso.titulo}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              {paso.texto}
            </p>
          </li>
        ))}
      </ol>

      {/* Filtro por espacio. Los botones dicen cuántos equipos quedan con cada
          uno, para que se vea el efecto antes de pulsar. */}
      <div
        role="group"
        aria-label="Filtrar equipos por espacio"
        className="mt-6 flex flex-wrap gap-2"
      >
        {espacios.map((op) => {
          const cuantos =
            op.id === "todos"
              ? equipos.length
              : equipos.filter((e) => e.espacios.includes(op.id as Espacio)).length;
          const activo = espacio === op.id;
          return (
            <button
              key={op.id}
              type="button"
              onClick={() => setEspacio(op.id)}
              aria-pressed={activo}
              className={[
                "rounded-full border px-4 py-3 text-sm font-bold transition-all duration-200",
                activo
                  ? "border-brand bg-brand text-white shadow-card-brand"
                  : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
              ].join(" ")}
            >
              {op.etiqueta}
              <span
                className={activo ? "text-brand-100" : "text-ink-subtle"}
                aria-hidden="true"
              >
                {" "}
                {cuantos}
              </span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="mt-3 text-sm text-ink-subtle">
        {visibles.length === equipos.length
          ? `Mostrando los ${equipos.length} equipos.`
          : `Mostrando ${visibles.length} de ${equipos.length} equipos para ${espacios.find((e) => e.id === espacio)?.etiqueta.toLowerCase()}.`}
      </p>

      {/* Rejilla de fichas. */}
      {/* La rejilla se queda en tres columnas: con dos, cada tarjeta mediría
          560 px y la foto vertical pediría 700 de alto, o sea una página de
          8.400 px para doce equipos. Tres columnas con la caja vertical es el
          punto donde el producto se ve grande sin que la página se haga
          interminable. */}
      <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibles.map((equipo, indice) => {
          const cuota = cuotaDe(equipo.clave);
          const esAnimada = equipo.imagen?.animada === true;
          const marcado = comparando.includes(equipo.clave);
          const lleno = comparando.length >= MAX_COMPARAR && !marcado;

          return (
            <article
              key={equipo.clave}
              style={{ animationDelay: `${indice * 60}ms` }}
              className={[
                "tarjeta group flex animate-aparecer flex-col overflow-hidden rounded-lg border bg-surface shadow-card",
                marcado ? "border-brand ring-2 ring-brand/25" : "border-line",
              ].join(" ")}
            >
              {/*
                Caja de la foto: cuadrada, como el catálogo de Brio.

                Las fotos de equipo se normalizan a un lienzo 1:1 con el
                producto al 86% del alto (scripts/prepara-fotos-equipo.py), así
                que la caja tiene que ser cuadrada para que no sobre aire
                arriba y abajo. Antes era 4:5 porque las fotos verticales del
                cliente lo pedían; con el lienzo nuevo esa proporción dejaba
                una banda blanca dentro del marco.
              */}
              <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-white">
                {equipo.imagen ? (
                  <Image
                    src={equipo.imagen.src}
                    alt={equipo.imagen.alt}
                    width={equipo.imagen.width}
                    height={equipo.imagen.height}
                    unoptimized={esAnimada}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px"
                    className="h-full w-full object-contain p-2.5 transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <Image
                    src="/images/Hidrotecnos-logo-blue.svg"
                    alt=""
                    width={92}
                    height={66}
                    sizes="180px"
                    className="h-32 w-auto opacity-20 transition-opacity duration-500 group-hover:opacity-30"
                  />
                )}

              </div>

              <div className="flex flex-1 flex-col p-6">
                {/*
                  La tecnología, encima del nombre y ya no sobre la foto.

                  Estaba dentro del marco, arriba a la izquierda. Con la caja
                  apaisada y el equipo pequeño en el centro, cabía. Con la caja
                  vertical el producto ocupa el encuadre y la etiqueta se le
                  montaba encima: en el dispensador negro tapaba el logotipo del
                  panel. En el texto no compite con nada y se lee igual.
                */}
                {/*
                  La línea se reserva siempre, aunque el equipo no declare
                  tecnología.

                  Solo cuatro de los doce equipos la tienen. Sin reservar el
                  hueco, en una misma fila hay tarjetas cuyo título empieza 28
                  px más arriba que el de al lado, y la rejilla se lee como una
                  escalera. El `min-h` mantiene la línea aunque el texto falte.
                */}
                <p className="mb-1.5 min-h-[1.1rem] text-xs font-bold uppercase tracking-wide text-brand-700">
                  {equipo.tecnologia ?? "\u00a0"}
                </p>
                <h3 className="text-[19px] font-black leading-snug text-brand-deep">
                  {equipo.nombre}
                </h3>
                {/* El nombre comercial que el cliente sí tiene. Sus fichas no
                    bautizan cada mueble por separado, pero sí dicen qué sistema
                    lleva dentro, y ese nombre va serigrafiado en el equipo. */}
                {sistemaVisible(equipo.nombre, fichaDe(equipo)?.sistema) && (
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink-subtle">
                    {sistemaVisible(equipo.nombre, fichaDe(equipo)?.sistema)}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {equipo.resumen}
                </p>

                {/* El detalle se despliega al pasar el cursor sobre la ficha, o
                    al llegar con el teclado. En pantallas sin cursor se ve
                    siempre. Ver `.revela` en globals.css. */}
                <div className="revela mt-4">
                  <div>
                    <ul className="space-y-1.5 border-t border-line pt-4">
                      {equipo.datos.map((dato) => (
                        <li
                          key={dato}
                          className="flex gap-2 text-sm text-ink-muted"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
                          />
                          <span>{dato}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {/*
                  El pie, en dos filas.

                  Con el precio grande al lado del botón, una cuota larga
                  («$3.95 + ITBMS al mes, $2.95 por unidad si se añaden dos o
                  más») se partía en tres líneas y descolocaba la tarjeta
                  respecto a sus vecinas, que tenían dos. El precio ocupa ahora
                  una fila entera y el enlace y el botón comparten la de abajo:
                  todas las tarjetas cierran con la misma altura de texto, y el
                  precio se lee de un vistazo.
                */}
                <div className="mt-5 flex flex-1 flex-col justify-end border-t border-line pt-4">
                  {cuota ? (
                    <p className="text-[19px] font-black leading-snug text-brand-deep">
                      {cuota}
                    </p>
                  ) : (
                    <p className="text-sm text-ink-subtle">Cuota al cotizar</p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-3">
                    {equipo.href ? (
                      <a
                        href={equipo.href}
                        className="font-bold text-brand-deep transition-colors hover:text-brand"
                      >
                        {equipo.href === "/equipos/"
                          ? "Ver la línea completa"
                          : "Ver ficha"}
                        <span aria-hidden="true"> →</span>
                      </a>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => alternar(equipo.clave)}
                      aria-pressed={marcado}
                      disabled={lleno}
                      title={
                        lleno
                          ? `Ya estás comparando ${MAX_COMPARAR}; quita uno para añadir otro`
                          : undefined
                      }
                      className={[
                        "shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                        marcado
                          ? "border-brand bg-brand text-white"
                          : lleno
                            ? "cursor-not-allowed border-line text-ink-subtle opacity-50"
                            : "border-line text-brand-deep hover:border-brand hover:bg-brand-50",
                      ].join(" ")}
                    >
                      {marcado ? "Comparando" : "Comparar"}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Comparador. Aparece solo cuando hay algo que comparar, y se puede
          vaciar de un botón en vez de destildando ficha por ficha. */}
      {seleccionados.length > 0 && (
        <div className="mt-6 animate-aparecer rounded-[20px] border border-brand-200 bg-brand-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-[19px] font-black leading-snug text-brand-deep">
              Comparando {seleccionados.length} de {MAX_COMPARAR}
            </h3>
            <button
              type="button"
              onClick={() => setComparando([])}
              className="rounded-[12px] border border-brand-deep/50 bg-surface px-4 py-3 text-sm font-bold text-brand-deep transition-colors hover:bg-brand-100"
            >
              Vaciar comparación
            </button>
          </div>

          {seleccionados.length === 1 ? (
            <p className="mt-4 text-sm text-ink-muted">
              Marca un segundo equipo (o un tercero) para verlos frente a frente.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Comparación de los equipos seleccionados
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="border-b border-brand-200 p-3 font-bold text-brand-deep">
                      Equipo
                    </th>
                    {seleccionados.map((e) => (
                      <th
                        key={e.clave}
                        scope="col"
                        className="border-b border-brand-200 p-3 font-bold text-brand-deep"
                      >
                        {e.nombre}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* La fila de tecnología solo aparece si alguno de los
                      equipos marcados la declara. Cuatro de los equipos de la
                      vitrina no están en las fichas técnicas, y una fila de
                      «no especificada» tres veces no informa de nada. */}
                  {seleccionados.some((e) => e.tecnologia) && (
                    <tr>
                      <th scope="row" className="border-b border-brand-200 p-3 font-bold text-ink">
                        Tecnología
                      </th>
                      {seleccionados.map((e) => (
                        <td key={e.clave} className="border-b border-brand-200 p-3 text-ink-muted">
                          {e.tecnologia ?? "No especificada"}
                        </td>
                      ))}
                    </tr>
                  )}
                  {/* Las filas que salen de la ficha técnica. Cada una se
                      pinta solo si al menos uno de los equipos marcados tiene
                      el dato: así el comparador enseña lo que sabe y no
                      rellena de guiones una tabla. */}
                  {FILAS_DE_FICHA.map((fila) => {
                    const valores = seleccionados.map((e) => fila.valor(fichaDe(e)));
                    if (valores.every((v) => v === null)) return null;
                    return (
                      <tr key={fila.etiqueta}>
                        <th scope="row" className="border-b border-brand-200 p-3 font-bold text-ink">
                          {fila.etiqueta}
                        </th>
                        {valores.map((valor, i) => (
                          <td
                            key={seleccionados[i].clave}
                            className="border-b border-brand-200 p-3 text-ink-muted"
                          >
                            {valor ?? "No declarado"}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                  <tr>
                    <th scope="row" className="border-b border-brand-200 p-3 font-bold text-ink">
                      Cuota publicada
                    </th>
                    {seleccionados.map((e) => (
                      <td key={e.clave} className="border-b border-brand-200 p-3 font-bold text-brand">
                        {cuotaDe(e.clave) ?? "al cotizar"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="border-b border-brand-200 p-3 font-bold text-ink">
                      Encaja en
                    </th>
                    {seleccionados.map((e) => (
                      <td key={e.clave} className="border-b border-brand-200 p-3 text-ink-muted">
                        {e.espacios
                          .map(
                            (esp) =>
                              espacios.find((x) => x.id === esp)?.etiqueta ?? esp,
                          )
                          .join(", ")}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="p-3 font-bold text-ink">
                      Para qué sirve
                    </th>
                    {seleccionados.map((e) => (
                      <td key={e.clave} className="p-3 text-ink-muted">
                        {e.resumen}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <p className="measure mx-auto mt-6 text-center text-sm text-ink-muted">
        La cuota es la que Hidrotecnos publica en sus anuncios y no incluye el
        impuesto; la tarifa aplicable se confirma al cotizar.{" "}
        <a href="/planes/precios/" className="link-inline font-bold">
          Ver todos los precios publicados
        </a>
      </p>
    </section>
  );
}

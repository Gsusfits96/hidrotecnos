"use client";

import { useMemo, useState } from "react";

import { Encabezado } from "@/components/Encabezado";

/**
 * Índice de recursos, con búsqueda y filtros.
 *
 * Es la página más «blog» que queda, y ahí conviene serlo: es el archivo, y su
 * trabajo es que 76 artículos se puedan encontrar. Lo que no sirve es una lista
 * plana de 76 tarjetas, que es lo que había: para llegar al artículo que
 * buscabas había que recorrerla entera.
 *
 * El patrón es el de un archivo bien hecho y no el de una portada: buscador
 * arriba, filtros que dicen cuántos quedan con cada uno, y el resultado
 * anunciado para quien no ve la pantalla.
 *
 * El filtro por público usa las mismas dos ramas que ya existen en el sitio
 * (casa y empresa), para que el índice y el blog no se organicen de dos formas
 * distintas.
 */

export type RecursoItem = {
  path: string;
  title: string;
  /** Grupo temático, si lo tiene. */
  grupo?: string;
  grupoEtiqueta?: string;
  /** «hogar», «oficina» o «transversal». */
  audiencia?: string;
};

/**
 * Los públicos disponibles, ya resueltos por quien renderiza.
 *
 * No se importan aquí desde `@/lib/audiences` a propósito: ese módulo lee
 * `content/audiences.json` del disco, y un componente de cliente no puede
 * arrastrar código de servidor al paquete del navegador. Se pasan como datos.
 */
export type Publico = { id: string; etiqueta: string };

/** Quita acentos y signos para que la búsqueda no dependa de cómo se escriba. */
function normalizar(t: string): string {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function IndiceRecursos({
  items,
  publicos,
}: {
  items: RecursoItem[];
  publicos: Publico[];
}) {
  const [consulta, setConsulta] = useState("");
  const [grupo, setGrupo] = useState<string | "todos">("todos");
  const [audiencia, setAudiencia] = useState<string | "todas">("todas");
  const [visibles, setVisibles] = useState(24);

  // Solo los grupos que realmente tienen artículos, con su recuento.
  const grupos = useMemo(() => {
    const cuenta = new Map<string, { etiqueta: string; cuantos: number }>();
    for (const it of items) {
      if (!it.grupo) continue;
      const actual = cuenta.get(it.grupo);
      cuenta.set(it.grupo, {
        etiqueta: it.grupoEtiqueta ?? it.grupo,
        cuantos: (actual?.cuantos ?? 0) + 1,
      });
    }
    return [...cuenta.entries()].sort((a, b) => b[1].cuantos - a[1].cuantos);
  }, [items]);

  const filtrados = useMemo(() => {
    const q = normalizar(consulta.trim());
    return items.filter((it) => {
      if (grupo !== "todos" && it.grupo !== grupo) return false;
      if (audiencia !== "todas" && it.audiencia !== audiencia) return false;
      if (q.length >= 2 && !normalizar(it.title).includes(q)) return false;
      return true;
    });
  }, [items, consulta, grupo, audiencia]);

  const aMostrar = filtrados;
  const hayFiltro =
    consulta.trim().length >= 2 || grupo !== "todos" || audiencia !== "todas";

  return (
    <section aria-labelledby="indice-recursos">
      <Encabezado
        id="indice-recursos"
        titulo="Buscar en las guías"
        entrada={`${items.length} guías sobre consumo, mantenimiento y elección de equipo. Filtra por tema o por público, o busca por lo que necesites.`}
      />

      <div className="mt-6 max-w-xl">
        <label
          htmlFor="buscar-recurso"
          className="block text-sm font-bold text-brand-deep"
        >
          Buscar
        </label>
        <input
          id="buscar-recurso"
          type="search"
          value={consulta}
          onChange={(e) => {
            setConsulta(e.target.value);
            setVisibles(24);
          }}
          placeholder="Por ejemplo: filtros, garrafones, mantenimiento…"
          autoComplete="off"
          className="mt-2 w-full rounded-full border border-line bg-surface px-5 py-3 text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
            Público
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              { id: "todas", etiqueta: "Todos" },
              ...publicos,
            ].map((op) => {
              const a = audiencia === op.id;
              const cuantos =
                op.id === "todas"
                  ? items.length
                  : items.filter((i) => i.audiencia === op.id).length;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => {
                    setAudiencia(op.id);
                    setVisibles(24);
                  }}
                  aria-pressed={a}
                  className={[
                    "rounded-full border px-4 py-3 text-sm font-bold transition-all duration-200",
                    a
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
                  ].join(" ")}
                >
                  {op.etiqueta}
                  <span className={a ? "text-brand-100" : "text-ink-subtle"}>
                    {" "}
                    {cuantos}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {grupos.length > 1 && (
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
            Tema
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setGrupo("todos");
                setVisibles(24);
              }}
              aria-pressed={grupo === "todos"}
              className={[
                "rounded-full border px-4 py-3 text-sm font-bold transition-all duration-200",
                grupo === "todos"
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
              ].join(" ")}
            >
              Todos
            </button>
            {grupos.map(([id, g]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setGrupo(id);
                  setVisibles(24);
                }}
                aria-pressed={grupo === id}
                className={[
                  "rounded-full border px-4 py-3 text-sm font-bold transition-all duration-200",
                  grupo === id
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
                ].join(" ")}
              >
                {g.etiqueta}
                <span
                  className={grupo === id ? "text-brand-100" : "text-ink-subtle"}
                >
                  {" "}
                  {g.cuantos}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <p aria-live="polite" className="mt-6 text-sm text-ink-subtle">
        {filtrados.length === items.length
          ? `${items.length} guías.`
          : `${filtrados.length} de ${items.length} guías.`}
      </p>

      {filtrados.length === 0 ? (
        <div className="measure mx-auto mt-6 text-center animate-aparecer panel-tinte p-6">
          <p className="font-bold text-brand-deep">Nada coincide con eso</p>
          <p className="mt-2 text-ink-muted">
            Prueba con otra palabra, o quita los filtros. Si lo que buscas no
            está, escríbenos y te lo contestamos directamente.
          </p>
          {hayFiltro && (
            <button
              type="button"
              onClick={() => {
                setConsulta("");
                setGrupo("todos");
                setAudiencia("todas");
                setVisibles(24);
              }}
              className="mt-4 rounded-[12px] border border-brand-deep/50 bg-surface px-4 py-3 text-sm font-bold text-brand-deep transition-colors hover:bg-brand-50"
            >
              Quitar los filtros
            </button>
          )}
        </div>
      ) : (
        <>
          {/*
            Índice editorial: filas con separador, no cajas.

            Setenta y seis tarjetas con borde eran la pared de texto del sitio:
            cada título dentro de su recuadro, ochenta recuadros por página. La
            misma información en dos columnas de filas con una línea fina se lee
            como un índice: el ojo va al título y la etiqueta acompaña a la
            derecha. Ocupa la mitad de la altura visual y no se pierde ni un
            enlace.
          */}
          <ul className="mt-4 grid gap-x-14 sm:grid-cols-2">
            {aMostrar.map((it, i) => (
              <li key={it.path} className={i >= visibles ? "hidden" : ""}>
                <a
                  href={it.path}
                  style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
                  className="tarjeta group flex animate-aparecer items-center justify-between gap-4 border-b border-line py-3"
                >
                  <span className="font-bold text-brand-deep transition-colors group-hover:text-brand">
                    {it.title}
                  </span>
                  {it.grupoEtiqueta && (
                    <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-ink-subtle">
                      {it.grupoEtiqueta}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>

          {visibles < filtrados.length && (
            <button
              type="button"
              onClick={() => setVisibles((v) => v + 24)}
              className="mt-8 block w-full rounded-[12px] border border-brand-deep/50 bg-surface px-6 py-3 font-bold text-brand-deep transition-colors hover:bg-brand-50"
            >
              Ver más guías ({filtrados.length - visibles} restantes)
            </button>
          )}
        </>
      )}
    </section>
  );
}

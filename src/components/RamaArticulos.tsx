"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import { Encabezado } from "@/components/Encabezado";


/**
 * Los artículos de una rama, con buscador y sin pared.
 *
 * Las dos ramas del blog eran las peores páginas del sitio según la auditoría:
 * 2.051 y 2.978 palabras, entre 45 y 72 tarjetas seguidas y **cero elementos
 * interactivos**. Para llegar al artículo que buscabas había que recorrerlas
 * enteras.
 *
 * Aquí se mantiene lo que el componente original hacía bien (separar lo que es
 * solo de ese perfil de lo que sirve para los dos) y se le quita lo que lo
 * hacía inmanejable: cada sección enseña nueve tarjetas y el resto queda detrás
 * de un botón, y un buscador filtra las dos a la vez.
 *
 * Las tarjetas se siguen renderizando **todas** en el HTML; lo que cambia es
 * cuántas se ven: las que pasan de la primera tanda quedan ocultas por CSS, no
 * fuera del documento. Es una distinción que importa y que costó un fallo: al
 * recortar la lista de verdad, los artículos que quedaban detrás del botón
dejaban de estar enlazados desde la rama, y la verificación de compilación lo
detectó (esperaba 45 enlaces en /recursos/hogar/ y encontró 16). `display:none`
no rompe el enlace; sacarlo del array sí.
 *
 * La tarjeta se dibuja aquí y no con `ArticleCard` a propósito: ese componente
 * importa el módulo de audiencias, que lee un archivo del disco, y un
 * componente de cliente no puede arrastrar código de servidor al paquete del
 * navegador. La compilación lo corta, y con razón.
 */

const POR_TANDA = 9;

type Item = {
  path: string;
  title: string;
  excerpt?: string;
  group?: string;
  /** La imagen destacada, ya resuelta por el servidor. */
  imagen?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
};

function normalizar(t: string): string {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function RamaArticulos({
  propias,
  comunes,
  etiquetaPerfil,
}: {
  propias: Item[];
  comunes: Item[];
  /** «tu casa» o «tu empresa», para los titulares. */
  etiquetaPerfil: string;
}) {
  const [consulta, setConsulta] = useState("");
  const [visiblesPropias, setVisiblesPropias] = useState(POR_TANDA);
  const [visiblesComunes, setVisiblesComunes] = useState(POR_TANDA);

  const q = normalizar(consulta.trim());
  const buscar = (lista: Item[]) =>
    q.length < 2 ? lista : lista.filter((i) => normalizar(i.title).includes(q));

  const fp = useMemo(() => buscar(propias), [propias, q]);
  const fc = useMemo(() => buscar(comunes), [comunes, q]);

  const total = propias.length + comunes.length;
  const encontrados = fp.length + fc.length;

  const sections = [
    {
      id: "propias",
      titulo: `Solo para ${etiquetaPerfil}`,
      intro: (n: number) =>
        `${n} artículos que tratan un caso que no se da en el otro perfil.`,
      items: fp,
      visibles: visiblesPropias,
      verMas: () => setVisiblesPropias((v) => v + POR_TANDA),
    },
    {
      id: "comunes",
      titulo: "Sirve para los dos casos",
      intro: (n: number) =>
        `${n} artículos sobre tecnología, mantenimiento, planes y evidencia. Valen igual en una casa que en una empresa.`,
      items: fc,
      visibles: visiblesComunes,
      verMas: () => setVisiblesComunes((v) => v + POR_TANDA),
    },
  ];

  return (
    <>
      <div className="mt-8 max-w-xl">
        <label
          htmlFor="buscar-rama"
          className="block text-sm font-bold text-brand-deep"
        >
          Buscar en estos artículos
        </label>
        <input
          id="buscar-rama"
          type="search"
          value={consulta}
          onChange={(e) => {
            setConsulta(e.target.value);
            setVisiblesPropias(POR_TANDA);
            setVisiblesComunes(POR_TANDA);
          }}
          placeholder="Por ejemplo: filtros, garrafones, mantenimiento…"
          autoComplete="off"
          className="mt-2 w-full rounded-full border border-line bg-surface px-5 py-3 text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <p aria-live="polite" className="mt-2 text-sm text-ink-subtle">
          {encontrados === total
            ? `${total} artículos.`
            : `${encontrados} de ${total} artículos.`}
        </p>
      </div>

      {sections.map((s) => {
        if (s.items.length === 0) return null;
        return (
          <section key={s.id} className="mt-12 first:mt-8">
            <Encabezado titulo={s.titulo} entrada={s.intro(s.items.length)} />

            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {s.items.map((item, i) => (
                <a
                  key={item.path}
                  href={item.path}
                  style={{ animationDelay: `${Math.min(i, 9) * 40}ms` }}
                  className={[
                    "tarjeta h-full animate-aparecer flex-col overflow-hidden panel",
                    // Ocultas, no ausentes: el enlace sigue en el documento y un
                    // buscador lo ve igual.
                    i >= s.visibles ? "hidden" : "flex",
                  ].join(" ")}
                >
                  {item.imagen && (
                    <Image
                      src={item.imagen.src}
                      alt={item.imagen.alt}
                      width={item.imagen.width}
                      height={item.imagen.height}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  )}
                  <span className="flex flex-1 flex-col p-5">
                    <span className="font-bold text-brand-deep">
                      {item.title}
                    </span>
                    {item.excerpt && (
                      <span className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
                        {item.excerpt}
                      </span>
                    )}
                    <span className="mt-4 font-bold text-brand">
                      Leer<span aria-hidden="true"> →</span>
                    </span>
                  </span>
                </a>
              ))}
            </div>

            {s.visibles < s.items.length && (
              <button
                type="button"
                onClick={s.verMas}
                className="mt-6 block w-full rounded-[12px] border border-brand-deep/50 bg-surface px-6 py-3 font-bold text-brand-deep transition-colors hover:bg-brand-50"
              >
                Ver más ({s.items.length - s.visibles} restantes)
              </button>
            )}
          </section>
        );
      })}

      {encontrados === 0 && (
        <div className="measure mx-auto mt-8 text-center animate-aparecer panel-tinte p-6">
          <p className="font-bold text-brand-deep">
            Nada coincide con «{consulta.trim()}»
          </p>
          <p className="mt-2 text-ink-muted">
            Prueba con otra palabra.{" "}
            <a href="/recursos/" className="link-inline font-bold">
              El índice completo de guías
            </a>{" "}
            tiene un buscador con más filtros.
          </p>
        </div>
      )}
    </>
  );
}

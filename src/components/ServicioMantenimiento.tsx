"use client";

import { useState } from "react";

import { Encabezado } from "@/components/Encabezado";
import { IconoEnCirculo } from "@/components/Iconos";
import { site, telHref, whatsappHref } from "@/lib/site";

/**
 * Servicio y mantenimiento.
 *
 * La página tenía 631 palabras, 15 imágenes y cero elementos con los que
 * interactuar: contaba que hay mantenimiento y reparación, pero no dejaba hacer
 * nada. Quien llega aquí casi siempre llega con un problema concreto.
 *
 * Sigue el patrón que recomiendan NN/g y CXL para las páginas de «cómo
 * funciona»: de tres a cinco pasos, numerados, en lenguaje llano, y una sola
 * llamada a la acción al final. Y le añade lo que esa guía no cubre pero esta
 * página necesita: un selector para decir qué le pasa al equipo, porque «tengo
 * una avería» no es una consulta, es el principio de una.
 *
 * Lo que NO hace: diagnosticar. Aquí no se dice «eso es la membrana» ni «eso se
 * arregla con un filtro». No hay formación técnica ni historial de averías que
 * lo respalde, y un diagnóstico inventado en una web es peor que no darlo. Lo
 * que se cuenta es qué pasa después: qué hacemos nosotros.
 */

const pasos = [
  {
    numero: "01",
    titulo: "Escribes con el problema",
    texto:
      "Por WhatsApp o por teléfono, en un minuto. Con saber qué equipo tienes y qué le pasa es suficiente para empezar.",
  },
  {
    numero: "02",
    titulo: "Coordinamos la visita",
    texto:
      "Te decimos cuándo podemos ir. Si el equipo está dentro de un plan, la visita va incluida.",
  },
  {
    numero: "03",
    titulo: "Revisamos el equipo en sitio",
    texto:
      "Se mira en tu espacio y no en un taller, porque la mitad de los problemas que se ven en un equipo tienen que ver con la instalación o con el agua de entrada.",
  },
  {
    numero: "04",
    titulo: "Se resuelve en la misma visita, si se puede",
    texto:
      "Los filtros y las piezas de mantenimiento se cambian ahí. Si hace falta algo que no llevamos, volvemos con ello.",
  },
  {
    numero: "05",
    titulo: "Queda programado el siguiente",
    texto:
      "El mantenimiento de rutina es cada 6 meses. Con un plan contratado no tienes que acordarte de llamar: te avisamos nosotros.",
  },
];

type Averia = {
  id: string;
  etiqueta: string;
  /** Qué pasa después, no qué es. */
  despues: string;
};

const averias: Averia[] = [
  {
    id: "sin-agua",
    etiqueta: "No sale agua o sale muy poca",
    despues:
      "Es de las consultas más frecuentes. Lo revisamos en sitio: si es cuestión de filtros o de mantenimiento pendiente, se resuelve en la misma visita. Si el equipo está en un plan, no pagas la reparación aparte.",
  },
  {
    id: "no-enfria",
    etiqueta: "El agua no enfría",
    despues:
      "Se revisa el equipo y el punto donde está instalado. En los equipos de alta afluencia, la causa más habitual tiene que ver con el uso en la hora punta más que con una avería, y eso también se comprueba en la visita.",
  },
  {
    id: "sabor",
    etiqueta: "El agua sabe o huele raro",
    despues:
      "Es la señal clásica de que un filtro ha cumplido su vida útil. Se cambia y se comprueba que el agua vuelva a saber como el primer día. Está incluido en los planes con mantenimiento.",
  },
  {
    id: "fuga",
    etiqueta: "Gotea o hay una fuga",
    despues:
      "Cuéntanoslo cuanto antes: además del agua, una fuga puede dañar el mueble o el suelo donde está el equipo. Coordinamos la visita con prioridad.",
  },
  {
    id: "ruido",
    etiqueta: "Hace un ruido que antes no hacía",
    despues:
      "Un cambio de ruido suele avisar antes de que el equipo deje de funcionar. Merece una visita: casi siempre sale más barato que esperar a que se pare.",
  },
  {
    id: "otro",
    etiqueta: "Es otra cosa",
    despues:
      "Descríbenos qué notas y te decimos si hace falta visita técnica o si se puede resolver por teléfono. Muchas consultas se contestan en la conversación.",
  },
];

/**
 * Icono de cada paso, en orden.
 *
 * El recorrido es el mismo en todas las visitas (llamada, visita, revisión,
 * reparación y seguimiento), así que el icono se fija por posición y no se
 * pregunta al dato. Es decoración: el orden lo dice el numeral.
 */
const ICONO_PASO = ["telefono", "mapa", "llave", "escudo", "reloj"] as const;

export default function ServicioMantenimiento() {
  const [averia, setAveria] = useState<Averia | null>(null);
  const [instalacion, setInstalacion] = useState("");

  /**
   * Las próximas visitas de mantenimiento.
   *
   * Son cada 6 meses, que es lo que el cliente declara en su plan. Se calculan
   * desde la fecha de instalación que escriba el visitante, no desde hoy: el
   * mantenimiento va atado a cuándo se puso el equipo, y ese dato lo tiene él.
   *
   * Si no ha escrito nada, no se muestra nada. Inventar un calendario a partir
   * de la fecha de hoy sería enseñar una fecha que no es la suya.
   */
  const proximas = (() => {
    if (!instalacion) return [];
    const [anio, mes] = instalacion.split("-").map(Number);
    if (!anio || !mes) return [];
    const base = new Date(anio, mes - 1, 1);
    const hoy = new Date();
    const visitas: Date[] = [];
    for (let n = 1; n <= 6 && visitas.length < 3; n++) {
      const fecha = new Date(base.getFullYear(), base.getMonth() + n * 6, 1);
      if (fecha >= new Date(hoy.getFullYear(), hoy.getMonth(), 1)) {
        visitas.push(fecha);
      }
    }
    return visitas;
  })();

  const formatoMes = new Intl.DateTimeFormat("es-PA", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      {/* El proceso. Numerado y corto, como recomiendan NN/g y CXL. */}
      <section aria-labelledby="como-funciona-servicio">
        <Encabezado
          id="como-funciona-servicio"
          titulo="Cómo funciona una visita de servicio"
          entrada="De la llamada al equipo arreglado, en cinco pasos. Sin talleres en medio y sin cuenta de horas: si tienes plan, la visita va incluida."
        />

        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {pasos.map((paso, indice) => (
            <li
              key={paso.numero}
              style={{ animationDelay: `${indice * 80}ms` }}
              className="tarjeta group relative flex animate-aparecer flex-col items-center panel panel-degradado overflow-hidden p-5 text-center"
            >
              {/* El número, como elemento gráfico y no como etiqueta.
                  La lista ya está ordenada (`<ol>`), así que el numeral visual
                  no necesita anunciarse: va oculto a lectores de pantalla y su
                  sitio lo ocupa el título. Un número grande en el fondo es lo
                  que convierte una fila de cinco tarjetas iguales en un
                  recorrido. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-4 select-none text-[72px] font-black leading-none text-brand-50 transition-colors group-hover:text-brand-100"
              >
                {paso.numero}
              </span>
              <IconoEnCirculo
                nombre={ICONO_PASO[indice] ?? "gota"}
                className="relative"
              />
              <h3 className="relative mt-4 text-[18px] font-black text-brand-deep">
                {paso.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {paso.texto}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* El selector. Aquí es donde el visitante dice qué le pasa. */}
      <section aria-labelledby="que-le-pasa" className="mt-12">
        <Encabezado
          id="que-le-pasa"
          titulo="¿Qué le pasa a tu equipo?"
          entrada="Elige lo que más se parezca a lo que notas y te contamos qué hacemos. No adivinamos la avería desde aquí: eso se ve en el equipo."
        />

        <div
          role="group"
          aria-label="Elegir qué le pasa al equipo"
          className="mt-6 flex flex-wrap gap-2"
        >
          {averias.map((a) => {
            const activa = averia?.id === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setAveria(activa ? null : a)}
                aria-pressed={activa}
                className={[
                  "rounded-full border px-4 py-3 text-sm font-bold transition-all duration-200",
                  activa
                    ? "border-brand bg-brand text-white shadow-card-brand"
                    : "border-line bg-surface text-brand-deep hover:border-brand-200 hover:bg-brand-50",
                ].join(" ")}
              >
                {a.etiqueta}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-5">
          {averia && (
            <div className="animate-aparecer rounded-[20px] border-2 border-brand bg-brand-50 p-6">
              <p className="text-sm font-bold uppercase tracking-wide text-brand-700">
                {averia.etiqueta}
              </p>
              <p className="measure mx-auto mt-3 text-center text-[15px] leading-relaxed text-ink-muted">
                {averia.despues}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={whatsappHref(
                    `Hola, tengo una consulta de servicio: ${averia.etiqueta.toLowerCase()}.`,
                    "servicio",
                  )}
                  className="rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700"
                >
                  Contarlo por WhatsApp
                </a>
                <a
                  href={telHref()}
                  className="rounded-[12px] border border-brand-deep/50 bg-surface px-5 py-2.5 font-bold text-brand-deep transition-colors hover:bg-brand-100"
                >
                  Llamar al {site.contact.phoneDisplay}
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
      {/* El calendario. Es la pregunta que sigue a «¿cada cuánto se cambia el
          filtro?»: «¿y a mí cuándo me toca?». */}
      <section aria-labelledby="proximo-mantenimiento" className="mt-12">
        <Encabezado
          id="proximo-mantenimiento"
          titulo="¿Cuándo te toca la próxima visita?"
          entrada="El mantenimiento de rutina es cada 6 meses. Dinos cuándo se instaló tu equipo y te decimos las tres fechas que vienen."
        />

        <div className="mt-6 max-w-sm">
          <label
            htmlFor="instalacion"
            className="block text-sm font-bold text-brand-deep"
          >
            Mes en que se instaló
          </label>
          <input
            id="instalacion"
            type="month"
            value={instalacion}
            onChange={(e) => setInstalacion(e.target.value)}
            className="mt-2 w-full rounded-full border border-line bg-surface px-5 py-3 text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </div>

        <div aria-live="polite" className="mt-5">
          {proximas.length > 0 && (
            <ol className="flex animate-aparecer flex-wrap gap-3">
              {proximas.map((fecha, i) => (
                <li
                  key={fecha.toISOString()}
                  style={{ animationDelay: `${i * 80}ms` }}
                  className="animate-aparecer rounded-[20px] border border-brand-200 bg-brand-50 px-5 py-4"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
                    {i === 0 ? "La próxima" : `En ${(i + 1) * 6} meses`}
                  </p>
                  <p className="mt-1 font-bold capitalize text-brand-deep">
                    {formatoMes.format(fecha)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>

        <p className="measure mx-auto mt-5 text-center text-sm text-ink-subtle">
          Con un plan contratado no tienes que acordarte de llamar: te avisamos
          nosotros. Las visitas y el cambio de filtros van incluidos.
        </p>
      </section>
    </>
  );
}

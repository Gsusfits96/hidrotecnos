"use client";

import { useCallback, useEffect, useState } from "react";

import {
  aceptarTodo,
  anunciarCambio,
  EVENTO_CONSENTIMIENTO,
  guardarEnNavegador,
  leerEnNavegador,
  soloNecesarias,
  type Consentimiento,
} from "@/lib/consent";

/** Evento para reabrir el banner desde cualquier parte del sitio. */
export const EVENTO_ABRIR_PREFERENCIAS = "hidrotecnos:abrir-preferencias";

/**
 * Banner de cookies y rastreo, en modelo de exclusión.
 *
 * El rastreo está activo desde la primera visita. El banner informa y ofrece la
 * salida; no pide permiso antes de empezar. Quien no quiere ser rastreado lo
 * dice con un botón, y a partir de ahí se deja de rastrear.
 *
 * ## Por qué es una tarjeta y no una banda
 *
 * Antes ocupaba el ancho completo pegada al borde inferior, con el título en
 * negrita, un párrafo de tres líneas y tres botones de 44 px. Era correcto y
 * pesaba demasiado: una barra a sangre cruzando la página se lee como un aviso
 * legal y compite con el contenido, que es justo lo contrario de lo que pide un
 * aviso informativo.
 *
 * Ahora es una tarjeta pequeña en una esquina, con el texto en dos líneas, los
 * dos botones en píldora discreta y «Configurar» como enlace de texto. Sigue
 * siendo imposible de ignorar por omisión, porque está ahí hasta que se decide,
 * pero no tapa la página ni empuja nada.
 *
 * Decisiones que se conservan:
 *
 *  1. **No bloquea el contenido.** Esquina, no muro. Un muro que impide leer
 *     hasta pulsar algo es lo que empuja a aceptar sin leer.
 *  2. **«No rastrear» está tan visible como «Entendido».** En un modelo de
 *     exclusión, esconder la salida sería lo único que lo haría deshonesto.
 *  3. **Se pregunta una sola vez.** Ni siquiera a quien dijo que no se le vuelve
 *     a preguntar: repetirlo sería acosar a quien ya contestó. El enlace del pie
 *     y la página de privacidad siguen ahí para cambiar de idea.
 *  4. **Sin JavaScript no aparece, y da igual.** El rastreo del navegador lo
 *     carga el propio JavaScript, así que sin él no se rastrea a nadie. La
 *     medición del servidor sí sigue activa, y se apaga con la misma cookie.
 */
export default function ConsentBanner() {
  /**
   * Arranca visible.
   *
   * No es un descuido: así el banner se renderiza en el HTML del servidor y
   * pinta junto con el resto de la página, en vez de aparecer cuando termina la
   * hidratación. El script en línea del layout y la regla CSS del fondo lo
   * esconden antes del primer pintado para quien ya decidió.
   */
  const [visible, setVisible] = useState(true);
  const [detalle, setDetalle] = useState(false);
  // En modelo de exclusión la casilla arranca marcada: no hacer nada equivale a
  // aceptar, así que el estado inicial del formulario tiene que reflejarlo.
  const [medicion, setMedicion] = useState(true);

  useEffect(() => {
    const actual = leerEnNavegador();
    if (!actual) {
      // Primera visita: el banner informa, y la medición ya está en marcha.
      setMedicion(true);
      return;
    }
    // Ya decidió: el CSS ya lo ha escondido, y aquí se saca del árbol.
    setMedicion(actual.categorias.medicion);
    setVisible(false);
  }, []);

  useEffect(() => {
    function abrir() {
      const actual = leerEnNavegador();
      setMedicion(actual?.categorias.medicion ?? true);
      setDetalle(true);
      setVisible(true);
    }
    window.addEventListener(EVENTO_ABRIR_PREFERENCIAS, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR_PREFERENCIAS, abrir);
  }, []);

  const cerrar = useCallback((c: Consentimiento) => {
    guardarEnNavegador(c);
    anunciarCambio(c);
    setMedicion(c.categorias.medicion);
    setVisible(false);
    setDetalle(false);
  }, []);

  useEffect(() => {
    function alCambiar(e: Event) {
      const c = (e as CustomEvent<Consentimiento>).detail;
      setMedicion(c.categorias.medicion);
      setVisible(false);
    }
    window.addEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
    return () => window.removeEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookies y rastreo"
      data-consent-banner
      className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[22rem]"
    >
      <div className="panel p-4 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.28)] sm:p-5">
        <h2 className="text-sm font-bold text-brand-deep">Cookies y rastreo</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
          Usamos cookies propias y medimos las visitas con Google y Meta para
          saber de dónde viene la gente. Puedes pedir que no.{" "}
          <a href="/privacidad/" className="link-inline">
            Cómo tratamos tus datos
          </a>
          .
        </p>

        {detalle && (
          <div className="mt-3 space-y-3 border-t border-line pt-3">
            <div className="flex items-start gap-2.5">
              <input
                id="consent-necesarias"
                type="checkbox"
                checked
                disabled
                className="mt-0.5 h-4 w-4 accent-brand"
              />
              <label htmlFor="consent-necesarias" className="text-[13px]">
                <span className="block font-bold text-ink">Necesarias</span>
                <span className="block text-ink-muted">
                  Para que el sitio funcione. No se pueden desactivar.
                </span>
              </label>
            </div>

            <div className="flex items-start gap-2.5">
              <input
                id="consent-medicion"
                type="checkbox"
                checked={medicion}
                onChange={(e) => setMedicion(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand"
              />
              <label htmlFor="consent-medicion" className="text-[13px]">
                <span className="block font-bold text-ink">
                  Medición y publicidad
                </span>
                <span className="block text-ink-muted">
                  Google Tag Manager y pixel de Meta. Desmárcala para que
                  dejemos de rastrearte.
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => cerrar(aceptarTodo())}
            className="rounded-[12px] bg-brand px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-brand-700"
          >
            Entendido
          </button>
          <button
            type="button"
            onClick={() => cerrar(soloNecesarias())}
            className="rounded-full border border-line-strong bg-surface px-4 py-2 text-[13px] font-bold text-ink transition-colors hover:bg-surface-alt"
          >
            No rastrear
          </button>

          {detalle ? (
            <button
              type="button"
              onClick={() =>
                cerrar({
                  version: leerEnNavegador()?.version ?? 1,
                  ts: Date.now(),
                  categorias: { medicion },
                })
              }
              className="px-1 py-2 text-[13px] font-bold text-brand-deep underline underline-offset-4"
            >
              Guardar
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDetalle(true)}
              className="px-1 py-2 text-[13px] font-bold text-brand-deep underline underline-offset-4 hover:text-brand-900"
            >
              Configurar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

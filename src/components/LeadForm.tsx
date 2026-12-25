"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { track } from "@/lib/tracking";

import { enviarConsulta, type EstadoConsulta } from "@/app/actions";
import type { Ruta } from "@/lib/leads";

/**
 * Formulario de consulta, con la ruta ya elegida.
 *
 * Tres decisiones que lo diferencian del formulario actual del sitio:
 *
 *  1. **Campos por ruta.** Quien tiene una avería no necesita el mismo
 *     formulario que una empresa que quiere dimensionar un equipo. El sitio
 *     actual pide lo mismo a todo el mundo y luego hay que llamar para saber
 *     qué se necesita.
 *  2. **Etiquetas de verdad.** Cada campo lleva un <label> asociado. El sitio
 *     actual usa el marcador de posición como etiqueta: desaparece al escribir
 *     y deja el campo sin nombre para un lector de pantalla.
 *  3. **Antispam sin molestar.** Campo trampa y control de tiempo. Nada de
 *     captchas: el sitio actual tampoco los tiene, y un captcha en un formulario
 *     de contacto pierde más clientes de los que bloquea.
 *
 * El envío usa una acción de servidor de Next, que funciona también sin
 * JavaScript: en ese caso el navegador hace un POST normal y la página se
 * vuelve a renderizar en el servidor.
 */

const ESTADO_INICIAL: EstadoConsulta = { estado: "inicial" };

export default function LeadForm({ ruta }: { ruta: Ruta }) {
  const [estado, accion, enviando] = useActionState(enviarConsulta, ESTADO_INICIAL);
  const [t0, setT0] = useState("");
  const [atribucion, setAtribucion] = useState<Record<string, string>>({});

  useEffect(() => {
    // El sello de tiempo se pone al montar, en el navegador: un robot que
    // rellena el formulario en milisegundos no puede engañarlo.
    setT0(String(Date.now()));

    // Atribución: de dónde viene la visita. Se lee en el cliente para no
    // convertir la página en dinámica y perder el renderizado estático.
    const params = new URLSearchParams(window.location.search);
    const datos: Record<string, string> = {
      landing: window.location.pathname,
    };
    for (const clave of ["utm_source", "utm_medium", "utm_campaign"]) {
      const v = params.get(clave);
      if (v) datos[clave] = v;
    }
    if (document.referrer) datos.referrer = document.referrer;
    setAtribucion(datos);
  }, []);

  /**
   * Medición del envío.
   *
   * Se separa el intento del resultado a propósito: `formulario_enviado` cuenta
   * cuánta gente rellena y pulsa, y `formulario_error` cuántos de esos intentos
   * no llegan a nada. Sin el segundo, un formulario roto parece simplemente
   * «poca conversión».
   *
   * El éxito no se mide aquí: el servidor redirige a /gracias/, y es esa página
   * la que cuenta `lead_confirmado`. Contarlo al pulsar sería contar consultas
   * que quizá no se registraron.
   */
  const yaMedido = useRef(false);
  useEffect(() => {
    const estadoActual = estado.estado;
    if (estadoActual === "error" || estadoActual === "limitado" || estadoActual === "sin-canal") {
      track("formulario_error", { ubicacion: `formulario-${ruta}`, etiqueta: estadoActual });
    }
  }, [estado.estado, ruta]);

  function alEnviar() {
    if (yaMedido.current) return;
    yaMedido.current = true;
    track("formulario_enviado", { ubicacion: `formulario-${ruta}` });
  }

  const campos: Record<string, { id: string; label: string; tipo: string }> = {
    nombre: { id: `nombre-${ruta}`, label: "Nombre completo", tipo: "text" },
    telefono: { id: `telefono-${ruta}`, label: "Teléfono o WhatsApp", tipo: "tel" },
    email: { id: `email-${ruta}`, label: "Correo electrónico (opcional)", tipo: "email" },
  };

  const errorDe = (campo: string): string | undefined =>
    estado.errores?.[campo as never];

  return (
    <form action={accion} onSubmit={alEnviar} className="space-y-5" noValidate={false}>
      {/* Ruta y contexto del formulario. */}
      <input type="hidden" name="ruta" value={ruta} />
      <input type="hidden" name="t0" value={t0} />
      {Object.entries(atribucion).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}

      {/* Campo trampa. Un humano no lo ve ni lo rellena; un robot que rellena
          todo lo que encuentra, sí. No se usa `display:none` a propósito:
          algunos robots lo detectan y lo saltan. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`website-${ruta}`}>No rellenes este campo</label>
        <input
          id={`website-${ruta}`}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <CampoTexto
          {...campos.nombre}
          autoComplete="name"
          required
          error={errorDe("nombre")}
        />
        <CampoTexto
          {...campos.telefono}
          autoComplete="tel"
          required
          error={errorDe("telefono")}
          hint={
            ruta === "general"
              ? "Con el número nos basta para responderte por WhatsApp o llamarte."
              : undefined
          }
        />
      </div>

      {ruta === "empresa" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <CampoTexto
            id={`empresa-${ruta}`}
            label="Empresa"
            tipo="text"
            name="empresa"
            autoComplete="organization"
            required
            error={errorDe("empresa")}
          />
          <CampoTexto
            id={`personas-${ruta}`}
            label="Cuántas personas la usarán"
            tipo="number"
            name="personas"
            min={1}
            error={errorDe("personas")}
            hint="Opcional. Con este dato podemos proponerte el equipo sin otra llamada."
          />
        </div>
      )}

      {ruta === "mantenimiento" && (
        <>
          <CampoTexto
            id={`equipo-${ruta}`}
            label="Qué equipo es"
            tipo="text"
            name="equipo"
            required
            error={errorDe("equipo")}
            hint="Marca y modelo, o simplemente «dispensador de piso» si no lo sabes."
          />
          <CampoArea
            id={`problema-${ruta}`}
            label="Qué está pasando"
            name="problema"
            required
            error={errorDe("problema")}
            hint="Cuéntanos el síntoma: no enfría, gotea, no sale agua…"
          />
        </>
      )}

      {ruta === "hogar" && (
        <label htmlFor={`espacio-${ruta}`} className="block">
          <span className="block text-sm font-bold text-ink">
            Dónde lo vas a instalar
          </span>
          <select
            id={`espacio-${ruta}`}
            name="espacio"
            className="mt-1.5 w-full rounded-full border border-line-strong bg-surface px-4 py-2.5 text-ink"
            defaultValue=""
          >
            <option value="">Prefiero no decirlo</option>
            <option value="casa">Casa</option>
            <option value="apartamento">Apartamento</option>
            <option value="oficina-pequena">Oficina pequeña</option>
            <option value="otro">Otro</option>
          </select>
        </label>
      )}

      <CampoTexto
        {...campos.email}
        name="email"
        autoComplete="email"
        error={errorDe("email")}
      />

      {ruta !== "mantenimiento" && (
        <CampoArea
          id={`mensaje-${ruta}`}
          label="Algo que debamos saber (opcional)"
          name="mensaje"
          error={errorDe("mensaje")}
        />
      )}

      {/* Resultado del envío. */}
      {(estado.aviso || estado.estado !== "inicial") && (
        <div aria-live="polite">
          {estado.aviso && (
            <p className="rounded-md border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
              {estado.aviso}
            </p>
          )}
          {estado.estado === "error" && estado.errores && (
            <p className="rounded-md border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
              Revisa los campos señalados y vuelve a enviar.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={enviando}
          className="rounded-[12px] bg-brand px-6 py-3 font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Enviando…" : "Enviar consulta"}
        </button>
        <p className="text-xs leading-relaxed text-ink-subtle">
          Usamos tus datos solo para responderte. No se envían a plataformas de
          publicidad.
        </p>
      </div>
    </form>
  );
}

/** Campo de texto con etiqueta real, ayuda y error asociados. */
function CampoTexto({
  id,
  label,
  tipo,
  name,
  required,
  error,
  hint,
  autoComplete,
  min,
}: {
  id: string;
  label: string;
  tipo: string;
  name?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  autoComplete?: string;
  min?: number;
}) {
  const nombre = name ?? id.replace(/-[a-z]+$/, "");
  const hintId = hint ? `${id}-ayuda` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-ink">
        {label}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      <input
        id={id}
        name={nombre}
        type={tipo}
        required={required}
        min={min}
        autoComplete={autoComplete}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={error ? true : undefined}
        className={`mt-1.5 w-full rounded-full border bg-surface px-4 py-2.5 text-ink ${
          error
            ? "border-danger focus:border-danger"
            : "border-line-strong focus:border-brand "
        }`}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs leading-relaxed text-ink-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-xs font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function CampoArea({
  id,
  label,
  name,
  required,
  error,
  hint,
}: {
  id: string;
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  hint?: string;
}) {
  const hintId = hint ? `${id}-ayuda` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-ink">
        {label}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      <textarea
        id={id}
        name={name}
        rows={4}
        required={required}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={error ? true : undefined}
        className={`mt-1.5 w-full rounded-full border bg-surface px-4 py-2.5 text-ink ${
          error
            ? "border-danger focus:border-danger"
            : "border-line-strong focus:border-brand "
        }`}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs leading-relaxed text-ink-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-xs font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

"use client";

import type { ReactNode } from "react";

/**
 * Campo numérico de las calculadoras.
 *
 * Detalles que se repiten en todos y por eso viven aquí:
 *  - `inputMode="decimal"` abre el teclado numérico en móvil, que es la mitad
 *    del tráfico y donde un teclado de texto completo es incómodo.
 *  - La etiqueta es un <label> de verdad, asociado por id. No se usa
 *    placeholder como etiqueta: desaparece al escribir y deja el campo mudo
 *    para un lector de pantalla.
 *  - El texto de ayuda va en `aria-describedby`, no suelto al lado.
 */
export default function Campo({
  id,
  label,
  value,
  onChange,
  hint,
  suffix,
  prefix,
  min = 0,
  step = 1,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  suffix?: string;
  prefix?: string;
  min?: number;
  step?: number;
  placeholder?: string;
}) {
  const hintId = hint ? `${id}-ayuda` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-ink">
        {label}
      </label>

      <div className="mt-1.5 flex items-center rounded-md border border-line-strong bg-surface focus-within:border-brand focus-within:ring-1 focus-within:ring-brand">
        {prefix && (
          <span className="ps-3 text-sm text-ink-subtle" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hintId}
          className="w-full border-0 bg-transparent px-3 py-2.5 tabular-nums text-ink outline-none focus-visible:outline-none"
        />
        {suffix && (
          <span className="pe-3 text-sm text-ink-subtle" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>

      {hint && (
        <p id={hintId} className="mt-1 max-w-[68ch] text-xs leading-relaxed text-ink-subtle">
          {hint}
        </p>
      )}
    </div>
  );
}

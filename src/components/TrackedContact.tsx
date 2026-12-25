"use client";

import type { ReactNode } from "react";

import { track, trackMeta } from "@/lib/tracking";

/**
 * Enlace de contacto con medición.
 *
 * Hoy el sitio no registra nada: no hay un solo enlace tel:, el plugin de
 * WhatsApp no envía eventos y no existe forma de saber qué sección origina una
 * consulta. Este componente cierra ese hueco sin añadir dependencias.
 *
 * Envía al dataLayer el canal y la ubicación, nunca datos de la persona. La
 * identificación de quién escribió ocurre en el CRM, no aquí: la medición se
 * limita a comportamiento agregado.
 */

type Channel = "whatsapp" | "telefono" | "email";

type Props = {
  channel: Channel;
  /** Sección que origina el clic: cabecera, pie, hero, ficha de equipo… */
  location: string;
  href: string;
  children: ReactNode;
  className?: string;
  /** Contexto adicional para el informe (nombre del equipo o del plan). */
  context?: string;
  /** Acción extra al pulsar, por ejemplo cerrar el menú superpuesto. */
  onClick?: () => void;
  /** Nombre accesible cuando el texto visible no basta. */
  ariaLabel?: string;
};

export default function TrackedContact({
  channel,
  location,
  href,
  children,
  className,
  context,
  onClick,
  ariaLabel,
}: Props) {
  const isExternal = href.startsWith("http");

  function handleClick() {
    onClick?.();

    // Un solo punto de entrada: la capa de medición habla con GA4, con Meta y
    // con el dataLayer a la vez, y decide si hay consentimiento. Antes esto
    // empujaba a `dataLayer` y nada lo consumía: no había GTM ni GA4, así que el
    // evento se apilaba en un array que nadie leía.
    track("contacto_iniciado", {
      canal: channel,
      ubicacion: location,
      contexto: context,
    });

    // Meta tiene su propio nombre para esto y lo usa en los informes de
    // contacto. Se envía además del evento propio, no en su lugar.
    trackMeta("Contact", { content_name: context ?? location });
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
      aria-label={ariaLabel}
      data-cta={channel}
      data-cta-location={location}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

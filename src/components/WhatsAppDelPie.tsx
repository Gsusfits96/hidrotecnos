"use client";

import { useEtiquetaWhatsApp } from "@/components/Header";
import TrackedContact from "@/components/TrackedContact";
import { whatsappHref } from "@/lib/site";

/** Botón de WhatsApp del pie, con la etiqueta de la página: (nosotros-pie)… */
export default function WhatsAppDelPie({ className }: { className: string }) {
  const etiqueta = useEtiquetaWhatsApp("pie");
  return (
    <TrackedContact
      channel="whatsapp"
      location={etiqueta}
      href={whatsappHref("Hola, quiero información sobre un purificador.", etiqueta)}
      className={className}
    >
      Escribir por WhatsApp
      <span aria-hidden="true">→</span>
    </TrackedContact>
  );
}

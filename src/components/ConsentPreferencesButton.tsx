"use client";

import { EVENTO_ABRIR_PREFERENCIAS } from "@/components/ConsentBanner";

/**
 * Enlace para volver a decidir sobre las cookies.
 *
 * Va en el pie y en la página de privacidad. Sin esto, una decisión tomada una
 * vez queda congelada para siempre, que es justo lo que la normativa prohíbe:
 * retirar el consentimiento tiene que ser tan fácil como darlo.
 */
export default function ConsentPreferencesButton({
  className,
}: {
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent(EVENTO_ABRIR_PREFERENCIAS))
      }
      className={className}
    >
      Preferencias de cookies
    </button>
  );
}

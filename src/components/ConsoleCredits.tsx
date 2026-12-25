"use client";

import { useEffect } from "react";

/**
 * Firma del desarrollo en la consola del navegador.
 *
 * Usa `console.log` y no `console.warn` para que el mensaje se vea como un
 * registro normal y no con el triángulo amarillo de advertencia que los
 * navegadores añaden a `warn`.
 *
 * Eso obliga a algo que conviene entender: **`removeConsole` ya no puede estar
 * activado**. Esa opción borra del paquete del navegador las llamadas a console
 * en producción, y con ella puesta este mensaje no llegaría nunca al sitio
 * publicado: el fallo sería invisible hasta abrir la consola y no ver nada.
 *
 * Quitarla tiene un precio: cualquier `console.log` de depuración que alguien
 * deje en el código llegará también al visitante. Por eso `audit/verifica_firma.py`
 * cuenta las llamadas que hay en el paquete compilado y falla si aparece alguna
 * más de las previstas. La garantía está en la comprobación, no en la disciplina.
 *
 * El texto llega como prop, ya construido en el servidor: aquí no se lee nada
 * del disco ni se envía código del servidor al navegador.
 */
export default function ConsoleCredits({
  seguridad,
  ficha,
  firma,
}: {
  seguridad: string;
  ficha: string;
  firma: string;
}) {
  useEffect(() => {
    const cabecera = [
      "%c ◆ NEXGENPIXELS",
      "%cSitio desarrollado por nexgenpixels.com",
      "",
      firma,
    ].join("\n");

    // Primero el aviso de seguridad: es lo que de verdad puede evitarle un
    // perjuicio a quien abre la consola.
    console.log(
      `%c${seguridad}`,
      "font: 700 13px/1.6 system-ui, sans-serif; color: #b91c1c; padding: 8px 0;",
    );

    console.log(
      cabecera + "\n\n" + ficha,
      // El primer %c pinta la cabecera de marca; el segundo, el resto.
      "font: 700 16px/1.5 system-ui, sans-serif; color: #007FA9; letter-spacing: 0.08em;",
      "font: 400 12px/1.8 system-ui, sans-serif; color: #475569;",
    );
  }, [seguridad, ficha, firma]);

  return null;
}

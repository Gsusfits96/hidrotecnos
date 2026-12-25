import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

/**
 * El archivo de exclusión apunta al mapa del sitio nuevo, no al de WordPress.
 * Un cambio de arquitectura que deje el robots.txt apuntando al sitemap viejo
 * es una de las causas más comunes de pérdida de indexación durante una
 * migración.
 *
 * ## Por qué los rastreadores de IA se nombran en lugar de dejarlos en el comodín
 *
 * `User-Agent: *` con `Allow: /` ya los admite: técnicamente no hacía falta
 * añadirlos. Se nombran igualmente por dos razones.
 *
 *  1. **El sitio ya declara esa intención en otro archivo.** `llms.txt` existe
 *     para que los sistemas de respuesta encuentren el contenido, y su nota
 *     final dice cómo debe citarse. Dejar el acceso implícito y la invitación
 *     explícita es una contradicción que un operador de IA puede leer como
 *     ambigüedad.
 *  2. **Una regla implícita no documenta una decisión.** Si mañana alguien
 *     añade un bloqueo general por otro motivo, estos nombres dejan constancia
 *     de qué se quería permitir y por qué.
 *
 * ## Qué NO se hace aquí
 *
 * No se bloquea a ningún rastreador de IA. La decisión editorial del proyecto
 * es que el contenido se pueda citar: el valor de estas guías está en que
 * respondan a quien pregunta, y eso incluye a los buscadores con respuesta
 * generativa. Bloquear GPTBot o similares ahorraría ancho de banda y costaría
 * exactamente la visibilidad que se busca.
 *
 * Si el cliente prefiere lo contrario, se cambia aquí y queda documentado.
 */

/**
 * Rastreadores de los principales motores generativos, a fecha de este archivo.
 *
 * Se listan los que entrenan o responden con contenido público. No se incluyen
 * los de solo entrenamiento histórico (CCBot y similares): su rastro es el
 * corpus, no la respuesta, y la decisión sobre ellos no cambia lo que el
 * visitante ve hoy.
 */
const RASTREADORES_IA = [
  "GPTBot", // OpenAI
  "OAI-SearchBot", // OpenAI, índice de búsqueda
  "ChatGPT-User", // OpenAI, cuando el usuario pide abrir una página
  "ClaudeBot", // Anthropic
  "anthropic-ai", // Anthropic, entrenamiento
  "PerplexityBot", // Perplexity
  "Google-Extended", // Google, uso en Gemini y resultados generativos
  "Applebot-Extended", // Apple, uso en Apple Intelligence
  "meta-externalagent", // Meta
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Solo la API queda fuera. NO se bloquea /_next/: ahí viven el CSS y el
        // JavaScript del sitio, y los buscadores piden expresamente no
        // bloquearlos (Google necesita descargarlos para renderizar la página
        // como la ve una persona). Bloquearlos deja al rastreador con el HTML
        // sin estilos y con una imagen incompleta de la página.
        disallow: ["/api/"],
      },
      {
        userAgent: RASTREADORES_IA,
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}

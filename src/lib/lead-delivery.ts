import { appendFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

import { asuntoDe, consultaEnTexto, type Consulta } from "./leads";

/**
 * Entrega de las consultas del formulario.
 *
 * Dos canales, combinables:
 *
 *   1. **Resend.** Se activa con RESEND_API_KEY, LEAD_EMAIL_TO y
 *      LEAD_EMAIL_FROM. Es el canal que hace que alguien se entere de que hay
 *      una consulta.
 *   2. **Registro en disco.** Se activa con LEAD_OUTBOX_DIR. Guarda cada
 *      consulta en un archivo JSONL, una línea por consulta. Es el respaldo
 *      duradero: si el envío por Resend falla, la consulta ya está guardada.
 *
 * Regla importante: **si no hay ningún canal configurado, esto NO devuelve
 * éxito**. Una consulta que se acepta y se pierde es peor que un formulario que
 * reconoce no estar listo, porque el visitante se queda esperando una respuesta
 * que nunca llega. En ese caso la interfaz ofrece WhatsApp y teléfono.
 *
 * Sobre Resend: se llama a su API REST con `fetch` nativo, sin el SDK oficial.
 * Es un único POST con cuerpo JSON; añadir una dependencia para eso no se
 * justifica. Si más adelante se prefiere el SDK, solo hay que cambiar el cuerpo
 * de `enviarPorResend`.
 */

export type Canales = {
  resend: boolean;
  archivo: boolean;
};

export type ResultadoEntrega = {
  /** Al menos un canal recibió la consulta. */
  ok: boolean;
  /** Canales que la recibieron. */
  entregadaEn: string[];
  /** Canales que fallaron, con el motivo. */
  fallos: { canal: string; motivo: string }[];
  /** No hay ningún canal configurado. */
  sinCanal: boolean;
};

export function canalesConfigurados(): Canales {
  return {
    resend: Boolean(
      process.env.RESEND_API_KEY &&
        process.env.LEAD_EMAIL_TO &&
        process.env.LEAD_EMAIL_FROM,
    ),
    archivo: Boolean(process.env.LEAD_OUTBOX_DIR),
  };
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";

/** Tiempo máximo de espera a Resend, para no colgar la petición del visitante. */
const TIMEOUT_MS = 10_000;

type FetchLike = typeof fetch;

/**
 * Envía la consulta por correo usando Resend.
 *
 * `fetchImpl` existe para poder probar esta función sin salir a la red: las
 * pruebas inyectan una implementación falsa y comprueban el cuerpo que se
 * enviaría y cómo se reacciona a cada respuesta. En producción se usa el `fetch`
 * nativo.
 */
export async function enviarPorResend(
  consulta: Consulta,
  fetchImpl: FetchLike = fetch,
): Promise<void> {
  const cuerpo: Record<string, unknown> = {
    from: process.env.LEAD_EMAIL_FROM,
    to: [process.env.LEAD_EMAIL_TO],
    subject: asuntoDe(consulta),
    text: consultaEnTexto(consulta),
  };

  // Si dejó correo, responder al correo contesta directamente a la persona.
  if (consulta.email) cuerpo.reply_to = consulta.email;

  const respuesta = await fetchImpl(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text().catch(() => "");
    throw new Error(
      `Resend respondió ${respuesta.status}: ${detalle.slice(0, 400) || "(sin detalle)"}`,
    );
  }
}

/** Registro en disco: una línea JSON por consulta, fácil de volcar a una hoja. */
async function registrarEnDisco(consulta: Consulta, base: string): Promise<string> {
  const archivo = join(base, "consultas.jsonl");
  await mkdir(dirname(archivo), { recursive: true });
  await appendFile(
    archivo,
    JSON.stringify({ recibida: new Date().toISOString(), ...consulta }) + "\n",
    "utf-8",
  );
  return archivo;
}

export type OpcionesEntrega = {
  /** Solo para las pruebas: permite sustituir el fetch real. */
  fetchImpl?: FetchLike;
};

export async function entregar(
  consulta: Consulta,
  opciones: OpcionesEntrega = {},
): Promise<ResultadoEntrega> {
  const canales = canalesConfigurados();
  const entregadaEn: string[] = [];
  const fallos: { canal: string; motivo: string }[] = [];

  // El registro en disco va primero: es rápido, y si el correo falla la
  // consulta ya está guardada.
  if (canales.archivo) {
    try {
      await registrarEnDisco(consulta, process.env.LEAD_OUTBOX_DIR!);
      entregadaEn.push("archivo");
    } catch (e) {
      fallos.push({ canal: "archivo", motivo: (e as Error).message });
    }
  }

  if (canales.resend) {
    try {
      await enviarPorResend(consulta, opciones.fetchImpl);
      entregadaEn.push("resend");
    } catch (e) {
      fallos.push({ canal: "resend", motivo: (e as Error).message });
    }
  }

  const sinCanal = !canales.resend && !canales.archivo;

  if (sinCanal) {
    // No sustituye a un canal real, pero deja rastro para diagnosticar.
    console.error(
      "[consulta] SIN CANAL DE ENTREGA CONFIGURADO. La consulta no se ha " +
        "guardado. Configura RESEND_API_KEY + LEAD_EMAIL_TO + LEAD_EMAIL_FROM, " +
        "o bien LEAD_OUTBOX_DIR. " +
        `Contenido:\n${consultaEnTexto(consulta)}`,
    );
  } else if (fallos.length > 0) {
    console.error("[consulta] fallos de entrega:", JSON.stringify(fallos));
  }

  return {
    ok: entregadaEn.length > 0,
    entregadaEn,
    fallos,
    sinCanal,
  };
}

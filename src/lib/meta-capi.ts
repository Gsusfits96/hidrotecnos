import { createHash } from "node:crypto";

/**
 * Meta Conversions API (CAPI): el envío de eventos desde el servidor.
 *
 * Por qué existe además del Pixel: el Pixel corre en el navegador y lo bloquean
 * los bloqueadores de anuncios, las restricciones de cookies de terceros y el
 * propio navegador. La API de conversiones manda el mismo evento desde el
 * servidor, donde nada de eso lo alcanza.
 *
 * Regla que gobierna este módulo: **solo se llama con consentimiento explícito
 * de medición.** El consentimiento llega desde el servidor, leído de la cookie
 * que el visitante aceptó, no desde un dato que envíe el navegador en el cuerpo
 * del formulario: si viniera del formulario, cualquiera podría autorizarse a sí
 * mismo.
 *
 * Sobre los datos personales: lo que se envía va **cifrado en SHA-256**, que es
 * lo que Meta exige. Aun así es dato personal, y por eso solo sale con permiso.
 */

const VERSION_API = "v21.0";

export function capiConfigurado(): boolean {
  return Boolean(process.env.META_PIXEL_ID && process.env.META_CAPI_TOKEN);
}

/** SHA-256 en hexadecimal, en minúsculas, que es el formato que espera Meta. */
export function hashDato(valor: string): string {
  return createHash("sha256").update(valor.trim().toLowerCase()).digest("hex");
}

/**
 * Normaliza el teléfono al formato que exige Meta: solo dígitos, con código de
 * país y sin el signo +.
 *
 * Como el formulario acepta el número como lo escriba la persona, hay que
 * adivinar el país cuando no viene. El cliente es panameño y todos sus números
 * son de 8 dígitos locales, así que un número de 8 dígitos sin prefijo se
 * completa con 507. Es una suposición, y va escrita aquí para que se vea.
 */
export function normalizarTelefono(telefono: string): string {
  const digitos = telefono.replace(/\D/g, "");
  if (digitos.length === 8) return `507${digitos}`;
  if (digitos.length > 8 && digitos.startsWith("507")) return digitos;
  return digitos;
}

export type DatosConversion = {
  /** Se usa para el hash y para el nombre del evento. */
  email?: string;
  telefono?: string;
  /** Identificador del evento, compartido con el Pixel para deduplicar. */
  eventId: string;
  /** Código de la cookie `_fbc`, si el navegador la tiene. */
  fbc?: string;
  /** Código de la cookie `_fbp`. */
  fbp?: string;
  ip?: string;
  userAgent?: string;
  /** Ruta donde ocurrió, para el `event_source_url`. */
  origen?: string;
};

export type ResultadoCapi =
  | { enviado: true; eventosRecibidos: number }
  | { enviado: false; motivo: string };

type FetchLike = typeof fetch;

/**
 * Envía el evento de conversión.
 *
 * `fetchImpl` existe para poder probar esto sin salir a la red: las pruebas
 * inyectan una implementación falsa y comprueban qué se enviaría y cómo se
 * reacciona a cada respuesta. En producción se usa el `fetch` nativo.
 */
export async function enviarLeadCapi(
  datos: DatosConversion,
  fetchImpl: FetchLike = fetch,
): Promise<ResultadoCapi> {
  if (!capiConfigurado()) {
    return { enviado: false, motivo: "sin-configurar" };
  }

  const userData: Record<string, unknown> = {};

  // Solo se añade lo que existe, y siempre cifrado.
  if (datos.email) userData.em = [hashDato(datos.email)];
  if (datos.telefono) {
    const normalizado = normalizarTelefono(datos.telefono);
    if (normalizado.length >= 8) userData.ph = [hashDato(normalizado)];
  }
  if (datos.ip) userData.client_ip_address = datos.ip;
  if (datos.userAgent) userData.client_user_agent = datos.userAgent;
  if (datos.fbc) userData.fbc = datos.fbc;
  if (datos.fbp) userData.fbp = datos.fbp;
  // El país ayuda al emparejamiento y no identifica a nadie por sí solo.
  userData.country = [hashDato("pa")];

  const cuerpo = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        // Mismo identificador que el del navegador: así Meta cuenta una sola
        // conversión y no dos.
        event_id: datos.eventId,
        action_source: "website",
        event_source_url: datos.origen,
        user_data: userData,
        custom_data: {
          content_name: "Consulta web",
          content_category: "Formulario de contacto",
        },
      },
    ],
  };

  const url = `https://graph.facebook.com/${VERSION_API}/${process.env.META_PIXEL_ID}/events?access_token=${encodeURIComponent(
    process.env.META_CAPI_TOKEN!,
  )}`;

  try {
    const respuesta = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(8_000),
    });

    if (!respuesta.ok) {
      const detalle = await respuesta.text().catch(() => "");
      return {
        enviado: false,
        motivo: `Meta respondió ${respuesta.status}: ${detalle.slice(0, 300)}`,
      };
    }

    const json = (await respuesta.json().catch(() => ({}))) as {
      events_received?: number;
    };
    return { enviado: true, eventosRecibidos: json.events_received ?? 0 };
  } catch (e) {
    return { enviado: false, motivo: (e as Error).message };
  }
}

/**
 * Extrae las cookies de atribución de Meta de la cabecera.
 *
 * `_fbp` la pone el propio Pixel cuando está cargado; `_fbc` se genera a partir
 * del parámetro `fbclid` de la URL cuando alguien llega desde un anuncio. Sirven
 * para emparejar la conversión con el clic que la originó.
 */
export function cookiesDeMeta(cabeceraCookie: string | null): {
  fbc?: string;
  fbp?: string;
} {
  if (!cabeceraCookie) return {};
  const salida: { fbc?: string; fbp?: string } = {};
  for (const trozo of cabeceraCookie.split(";")) {
    const [nombre, ...resto] = trozo.trim().split("=");
    if (nombre === "_fbc") salida.fbc = resto.join("=");
    if (nombre === "_fbp") salida.fbp = resto.join("=");
  }
  return salida;
}

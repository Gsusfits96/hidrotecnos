/** El navegador y el servidor comparten la preferencia de medición. */

/** Nombre de la cookie. Se lee también desde el servidor. */
export const COOKIE_CONSENTIMIENTO = "hidrotecnos_consent";

/**
 * Versión del texto de consentimiento.
 *
 * Si mañana cambia lo que se pide (se añade una categoría, cambia el proveedor)
 * se sube este número y todos los consentimientos anteriores quedan invalidados:
 * el banner vuelve a aparecer. Sin esto, un consentimiento viejo seguiría
 * autorizando cosas que la persona nunca vio.
 */
export const VERSION_CONSENTIMIENTO = 1;

/** Seis meses. Pasado ese plazo se vuelve a preguntar. */
export const MAX_AGE_CONSENTIMIENTO = 60 * 60 * 24 * 180;

/**
 * Categorías.
 *
 * Solo se declaran las que tienen algo detrás. Poner una casilla de
 * «analítica» cuando no hay ninguna herramienta analítica instalada sería pedir
 * permiso para nada, y eso enseña al visitante a aceptar sin leer.
 */
export type CategoriasConsentimiento = {
  /** Pixel de Meta y Conversions API. */
  medicion: boolean;
};

export type Consentimiento = {
  version: number;
  /** Momento en que se otorgó, en milisegundos. */
  ts: number;
  categorias: CategoriasConsentimiento;
};

/**
 * Estado inicial: se permite la medición.
 *
 * Con el modelo de exclusión, no hay cookie es equivalente a aceptar. El
 * visitante decide lo contrario pulsando «No rastrear».
 */
export function sinConsentimiento(): Consentimiento {
  return {
    version: VERSION_CONSENTIMIENTO,
    ts: 0,
    categorias: { medicion: true },
  };
}

/** El visitante pulsó «Entendido»: deja constancia de que lo vio. */
export function aceptarTodo(): Consentimiento {
  return {
    version: VERSION_CONSENTIMIENTO,
    ts: Date.now(),
    categorias: { medicion: true },
  };
}

/** El visitante pidió expresamente que no se le rastree. */
export function soloNecesarias(): Consentimiento {
  return {
    version: VERSION_CONSENTIMIENTO,
    ts: Date.now(),
    categorias: { medicion: false },
  };
}

/** Formato compacto, para que la cookie no ocupe. */
export function serializar(c: Consentimiento): string {
  return [
    `v${c.version}`,
    `${c.ts}`,
    c.categorias.medicion ? "m1" : "m0",
  ].join(".");
}

/**
 * Devuelve null si la cookie no sirve: formato inválido, versión antigua o
 * fecha futura. Null significa «preguntar otra vez», nunca «asumir que sí».
 */
export function parsear(valor: string | undefined | null): Consentimiento | null {
  if (!valor) return null;
  const partes = valor.split(".");
  if (partes.length !== 3) return null;

  const [v, ts, m] = partes;
  if (!v.startsWith("v")) return null;

  const version = Number(v.slice(1));
  const marca = Number(ts);
  if (!Number.isFinite(version) || version !== VERSION_CONSENTIMIENTO) return null;
  if (!Number.isFinite(marca) || marca <= 0) return null;
  // Una fecha en el futuro no es creíble: alguien tocó la cookie a mano.
  if (marca > Date.now() + 60_000) return null;
  if (m !== "m0" && m !== "m1") return null;

  return {
    version,
    ts: marca,
    categorias: { medicion: m === "m1" },
  };
}

// ---------------------------------------------------------------------------
// Navegador
// ---------------------------------------------------------------------------

/** Lee la cookie en el navegador. Devuelve null si no hay o no sirve. */
export function leerEnNavegador(): Consentimiento | null {
  if (typeof document === "undefined") return null;
  const encontrada = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${COOKIE_CONSENTIMIENTO}=`));
  if (!encontrada) return null;
  return parsear(decodeURIComponent(encontrada.split("=").slice(1).join("=")));
}

export function guardarEnNavegador(c: Consentimiento): void {
  if (typeof document === "undefined") return;
  const atributos = [
    `path=/`,
    `max-age=${MAX_AGE_CONSENTIMIENTO}`,
    // Lax y no Strict: la cookie tiene que acompañar al envío del formulario,
    // que es donde se comprueba el consentimiento para la Conversions API.
    `samesite=lax`,
  ];
  // Secure solo donde tiene sentido: en local el sitio va por http y añadirlo
  // haría que la cookie no se guardara nunca durante el desarrollo.
  if (typeof location !== "undefined" && location.protocol === "https:") {
    atributos.push("secure");
  }
  document.cookie = `${COOKIE_CONSENTIMIENTO}=${encodeURIComponent(
    serializar(c),
  )}; ${atributos.join("; ")}`;
}

/** Avisa al resto de la interfaz de que el consentimiento cambió. */
export const EVENTO_CONSENTIMIENTO = "hidrotecnos:consentimiento";

export function anunciarCambio(c: Consentimiento): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENTO_CONSENTIMIENTO, { detail: c }));
}

// ---------------------------------------------------------------------------
// Servidor
// ---------------------------------------------------------------------------

/**
 * Lee el consentimiento desde las cabeceras de la petición.
 *
 * No basta con la cookie: se comprueba que la versión coincida. Un
 * consentimiento de una versión anterior del texto no autoriza la actual.
 */
export function leerEnServidor(cabeceraCookie: string | null): Consentimiento | null {
  if (!cabeceraCookie) return null;
  for (const trozo of cabeceraCookie.split(";")) {
    const [nombre, ...resto] = trozo.trim().split("=");
    if (nombre === COOKIE_CONSENTIMIENTO) {
      return parsear(decodeURIComponent(resto.join("=")));
    }
  }
  return null;
}

/**
 * ¿Se puede cargar el Pixel y enviar eventos?
 *
 * **Sin decisión, sí.** Es la esencia del modelo de exclusión: solo se deja de
 * rastrear cuando el visitante lo pide. Con `null` (primera visita, o
 * consentimiento de una versión anterior del texto) se permite.
 */
export function permiteMedicion(c: Consentimiento | null): boolean {
  if (c === null) return true;
  return c.categorias.medicion;
}

/**
 * ¿El visitante ya tomó una decisión?
 *
 * Se usa para saber si hay que mostrarle el banner. Con el modelo de exclusión,
 * el banner se muestra una vez y no vuelve a aparecer ni aunque la decisión sea
 * «no rastrear»: repetirlo sería acosar a quien ya dijo que no.
 */
export function haDecidido(c: Consentimiento | null): boolean {
  return c !== null;
}

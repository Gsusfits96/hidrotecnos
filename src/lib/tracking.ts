import { leerEnNavegador, sinConsentimiento } from "@/lib/consent";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };
    __hidrotecnosAnalytics?: { ga4: boolean; meta: boolean };
  }
}

/**
 * Catálogo de eventos.
 *
 * Se declaran aquí, con nombre y parámetros, en vez de escribir cadenas sueltas
 * por los componentes. Un nombre mal escrito en un sitio y bien en otro produce
 * dos eventos distintos con el mismo propósito, y eso solo se descubre meses
 * después mirando un informe vacío.
 *
 * Los nombres van en snake_case porque es la convención de GA4 para los eventos
 * personalizados y la que entienden Meta y GTM sin traducción.
 */
export type EventoMedicion =
  // Contacto: el embudo principal del negocio.
  | "contacto_iniciado"
  // Formulario.
  | "formulario_iniciado"
  | "formulario_enviado"
  | "formulario_error"
  | "lead_confirmado"
  // Contenido.
  | "articulo_leido"
  | "indice_usado"
  | "faq_abierta"
  // Interacción de producto.
  | "plan_consultado"
  | "equipo_consultado"
  | "calculadora_usada"
  | "selector_usado"
  // Navegación.
  | "enlace_saliente"
  | "scroll_profundidad"
  | "busqueda_sitio";

/** Parámetros admitidos. Todos opcionales y todos agregados. */
export type ParametrosMedicion = {
  /** Sección que origina el evento: cabecera, pie, heroe, ficha… */
  ubicacion?: string;
  /** Canal de contacto: whatsapp, telefono, email. */
  canal?: string;
  /** Nombre del equipo, plan o artículo cuando aplica. */
  contexto?: string;
  /** Ruta en la que ocurrió. Se rellena sola. */
  pagina?: string;
  /** Profundidad de scroll alcanzada: 25, 50, 75, 100. */
  porcentaje?: number;
  /** Etiqueta libre y acotada para distinguir variantes. */
  etiqueta?: string;
  /** Identificador de la calculadora o herramienta usada. */
  herramienta?: string;
  /** Destino de un enlace saliente, sin parámetros. */
  destino?: string;
  /** Término buscado, solo en la búsqueda interna. */
  termino?: string;
};

/** ¿Se puede reenviar a terceros ahora mismo? */
function medicionPermitida(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = leerEnNavegador();
    // Sin cookie equivale a aceptar: es el modelo de exclusión documentado.
    return c ? c.categorias.medicion : sinConsentimiento().categorias.medicion;
  } catch {
    // Ante la duda, no rastrear. Un fallo al leer una cookie no es motivo para
    // mandar datos a un tercero.
    return false;
  }
}

/** Ruta actual, sin parámetros: los parámetros pueden llevar datos de campaña. */
function paginaActual(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.location.pathname;
  } catch {
    return "";
  }
}

/**
 * Registra un evento en todas las herramientas disponibles.
 *
 * @returns `true` si el evento salió hacia alguna herramienta externa.
 */
export function track(
  evento: EventoMedicion,
  parametros: ParametrosMedicion = {},
): boolean {
  if (typeof window === "undefined") return false;

  const datos = { ...parametros, pagina: parametros.pagina ?? paginaActual() };
  const permitido = medicionPermitida();

  // 1) dataLayer siempre. Es local, no sale del navegador y sirve para que la
  //    propia interfaz reaccione o para que GTM lo recoja si algún día se monta.
  try {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({ event: evento, ...datos });
  } catch {
    /* un dataLayer roto no puede tumbar el clic */
  }

  // 2) Evento de DOM: permite que cualquier otro código escuche sin acoplarse.
  try {
    window.dispatchEvent(new CustomEvent("hidrotecnos:medicion", { detail: { evento, ...datos } }));
  } catch {
    /* idem */
  }

  if (!permitido) return false;

  let enviado = false;

  // 3) GA4.
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", evento, datos);
      enviado = true;
    }
  } catch {
    /* silencio: la medición nunca rompe la página */
  }

  /*
   * 4) Meta no se toca aquí, y es a propósito.
   *
   * Antes `lead_confirmado` mandaba un `Lead` a Meta desde esta función, y
   * además lo mandaban `ConversionGracias` y el propio componente del Pixel. Con
   * el script de Meta ya cargado salían tres conversiones por una consulta, y
   * solo dos llevaban `eventID`: la tercera no se podía deduplicar contra la API
   * de conversiones y contaba de más.
   *
   * El `Lead` de Meta tiene un solo dueño, `MetaPixel`, que es el único que sabe
   * el `eventID` y el único que puede esperar a que `fbq` exista. Lo que se
   * pierde aquí no se pierde de verdad: el evento sigue yendo al dataLayer y a
   * GA4, y el propio Pixel lee la ruta `/gracias/` para contar la conversión.
   */

  return enviado;
}

/** Evento de Meta con nombre propio, para los casos que GA4 no cubre igual. */
export function trackMeta(nombre: "Lead" | "Contact" | "ViewContent", datos?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  if (!medicionPermitida()) return;
  try {
    if (typeof window.fbq === "function") window.fbq("track", nombre, datos ?? {});
  } catch {
    /* idem */
  }
}

/**
 * Vista de página para GA4.
 *
 * GA4 en modo manual no cuenta los cambios de ruta de una aplicación de una sola
 * página, así que se envían a mano. En este sitio casi todo son páginas
 * estáticas y la carga inicial ya dispara `page_view` desde la configuración,
 * pero la navegación interna del cliente no recarga: sin esto, solo se mediría
 * la primera página de cada visita.
 */
export function trackPageView(ruta: string, titulo?: string): void {
  if (typeof window === "undefined") return;
  if (!medicionPermitida()) return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: ruta,
        page_title: titulo ?? document.title,
        page_location: window.location.href,
      });
    }
  } catch {
    /* idem */
  }
}

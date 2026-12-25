import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/**
 * Redirecciones 301 heredadas de la migración desde WordPress.
 *
 * La lista vive en content/redirects.json, generada por audit/informe_migracion.py
 * a partir del inventario real de URLs del sitio actual. Se lee aquí en vez de
 * importarse para no depender del soporte de JSON en el cargador de config.
 *
 * Garantía verificada por el generador: ninguna regla forma cadena. Cada URL
 * antigua va directamente a su destino final, en un solo salto.
 */
type Redirect = { source: string; destination: string; permanent: boolean };

const redirectsPath = join(process.cwd(), "content", "redirects.json");
const legacyRedirects: Redirect[] = JSON.parse(readFileSync(redirectsPath, "utf-8"));

const rediseno: { redirecciones: { source: string; destination: string }[] } = JSON.parse(
  readFileSync(join(process.cwd(), "content", "aprobadas.config.json"), "utf-8"),
);
const destinoRediseno = new Map(rediseno.redirecciones.map((r) => [r.source, r.destination]));
function destinoFinal(ruta: string): string {
  const [base, ancla] = ruta.split("#");
  let actual = base;
  for (let i = 0; i < 10 && destinoRediseno.has(actual); i++) actual = destinoRediseno.get(actual)!;
  return ancla ? `${actual}#${ancla}` : actual;
}
const rutasAprobadas = new Set(
  (JSON.parse(
    readFileSync(join(process.cwd(), "content", "aprobadas.config.json"), "utf-8"),
  ) as { paginas: { ruta: string }[] }).paginas.map((p) => p.ruta),
);
const allRedirects: Redirect[] = [
  ...rediseno.redirecciones.map((r) => ({
    source: r.source,
    destination: destinoFinal(r.destination),
    permanent: true,
  })),
  ...legacyRedirects
    // Una dirección que ahora es página aprobada deja de redirigir.
    .filter((r) => !destinoRediseno.has(r.source) && !rutasAprobadas.has(r.source))
    .map((r) => ({ ...r, destination: destinoFinal(r.destination) })),
];

/** La política permite los scripts en línea que requiere la generación estática. */
/**
 * Dominios de Meta, necesarios para el Pixel.
 *
 * Están **permitidos**, no cargados: el Pixel solo se inyecta con consentimiento
 * de medición. Añadirlos aquí es lo que hace posible que funcione cuando el
 * visitante lo autoriza; sin ellos, la política lo bloquearía en silencio y el
 * problema sería invisible hasta revisar una campaña sin datos.
 */
const META_SCRIPT = "https://connect.facebook.net";
const META_PIXEL = "https://www.facebook.com";

/**
 * Dominios de Google Analytics 4.
 *
 * Igual que con Meta: **permitidos, no cargados**. El script de GA4 solo se
 * inyecta cuando existe `NEXT_PUBLIC_GA4_ID` y el visitante no ha pedido que se
 * le deje de rastrear. Sin estas entradas, la CSP lo bloquearía en silencio y el
 * síntoma sería un informe vacío sin ningún error visible.
 *
 * `googletagmanager.com` sirve el script; `google-analytics.com` recibe los
 * eventos por `connect-src`. Hacen falta los dos.
 */
const GA_SCRIPT = "https://www.googletagmanager.com";
const GA_COLLECT = "https://*.google-analytics.com";

/**
 * ¿Estamos en desarrollo?
 *
 * No es un detalle cosmético: `next dev` compila el cliente con `eval` para
 * reconstruir los módulos al vuelo, y su recarga en caliente viaja por un
 * websocket. Con la política de producción, el navegador bloquea las dos cosas.
 * El síntoma no se parece al problema: los botones dejan de responder en las
 * páginas con componentes de cliente, la consola avisa de que `eval` viola la
 * CSP, y en producción todo funciona, así que se pierde un rato buscando en el
 * código lo que es una cabecera.
 *
 * Por eso la política de desarrollo es más laxa en exactamente dos cosas
 * (`'unsafe-eval'` y el websocket de recarga) y sigue siendo la misma en todo lo
 * demás. Lo que se publica no cambia: `next build` y `next start` usan la
 * política estricta, que es la que se audita en `verifica_consentimiento.py`.
 */
const DESARROLLO = process.env.NODE_ENV !== "production";

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${DESARROLLO ? " 'unsafe-eval'" : ""} ${META_SCRIPT} ${GA_SCRIPT}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${META_PIXEL} ${META_SCRIPT} ${GA_COLLECT}`,
  "font-src 'self'",
  // La API de conversiones se llama desde el servidor, así que no aparece aquí.
  // Lo que sí necesita el navegador es poder mandar el PageView a Meta y los
  // eventos a GA4.
  `connect-src 'self' ${DESARROLLO ? "ws: wss: " : ""}${META_PIXEL} ${META_SCRIPT} ${GA_COLLECT} ${GA_SCRIPT}`,
  /*
   * Google Tag Manager inserta un iframe propio cuando el navegador no ejecuta
   * JavaScript (`/ns.html`). Sin `frame-src`, la política lo bloquea con
   * `default-src 'self'` y el modo sin JavaScript del contenedor no funciona.
   * Solo se permite ese origen; ninguna otra página puede incrustar nada.
   */
  `frame-src ${GA_SCRIPT}`,
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const CABECERAS_SEGURIDAD = [
  { key: "Content-Security-Policy", value: CSP },

  /**
   * Fuerza HTTPS durante dos años. Sin `preload`: entrar en la lista de
   * precarga de los navegadores es difícil de revertir, así que esa decisión no
   * se toma por defecto. Los navegadores ignoran esta cabecera si el sitio se
   * sirve por HTTP, así que no rompe el desarrollo local.
   */
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },

  // Impide que el navegador adivine el tipo de archivo y ejecute algo que no
  // debería. Junto con la CSP, corta la subida de un archivo disfrazado.
  { key: "X-Content-Type-Options", value: "nosniff" },

  // Redundante con frame-ancestors, pero cubre navegadores antiguos que no leen
  // CSP. El sitio no se debe poder incrustar en un iframe: es un vector de
  // clickjacking sobre el formulario.
  { key: "X-Frame-Options", value: "DENY" },

  // Al salir del sitio no se filtra la ruta completa a terceros.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },

  // El sitio no usa ninguna de estas capacidades. Se apagan explícitamente para
  // que un script inyectado tampoco pueda pedirlas.
  {
    key: "Permissions-Policy",
    value: [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
      "accelerometer=()",
      "gyroscope=()",
      "magnetometer=()",
    ].join(", "),
  },

  // Aísla el contexto de navegación: una pestaña abierta desde el sitio no
  // puede manipular esta.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },

  // Los recursos del sitio solo pueden ser cargados desde el propio sitio.
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,

  /**
   * La barra final es la forma canónica de las URLs.
   *
   * El WordPress actual sirve todas sus direcciones con barra final, y el mapa
   * de migración conserva esa forma para que los destinos de redirección sean la
   * URL definitiva. Sin esta opción, Next normaliza a la forma sin barra y cada
   * enlace interno del sitio costaría un 308 adicional antes de llegar a su
   * destino, además de romper la garantía de «un solo salto» en la migración.
   */
  trailingSlash: true,

  /**
   * Optimización de imágenes con next/image.
   *
   * No hay patrones remotos: las imágenes están en public/images/, así que el
   * optimizador trabaja solo con archivos locales y no sale a la red.
   */
  images: {
    formats: ["image/avif", "image/webp"],
    /**
     * Anchos disponibles.
     *
     * Están elegidos para que no queden huecos: cada ancho corresponde a un
     * tamaño real de pantalla, así Next puede servir el más ajustado en vez de
     * saltar al siguiente. Con la lista anterior, un móvil de 412 px a densidad
     * 2,625 necesita 1.081 px y recibía 1.280; ahora recibe 1.080.
     *
     * Y hay que cubrir los que se piden de verdad: un ancho que no esté ni aquí
     * ni en imageSizes devuelve error 400, no la imagen.
     */
    deviceSizes: [420, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [96, 128, 256, 384],
  },

  /**
   * Los datos de contenido se leen del disco con fs, no se importan como
   * módulos. Compilando funcionan siempre, pero en Vercel el código también
   * corre dentro de funciones, y el empaquetador solo incluye los archivos que
   * puede rastrear desde el código. `process.cwd()` no es rastreable, así que
   * hay que declararlos aquí o la función falla con ENOENT.
   */
  outputFileTracingIncludes: {
    "/**": [
      "./content/migration-map.json",
      "./content/redirects.json",
      "./content/media-manifest.json",
      "./content/audiences.json",
      "./content/wp-export/*.json",
    ],
  },

  /**
   * Mapas de código fuente en el navegador: desactivados, y declarado de forma
   * explícita aunque sea el valor por defecto.
   *
   * Es la única medida de esta lista que de verdad protege el código: sin
   * mapas, lo que llega al navegador es JavaScript minificado, sin nombres
   * originales, sin estructura de archivos y sin comentarios. Con mapas, en
   * cambio, cualquiera reconstruye el original casi línea por línea. Si algún
   * día alguien los activa para depurar en producción, que sea una decisión
   * consciente y no un descuido.
   */
  productionBrowserSourceMaps: false,

  // La firma de consola se verifica en audit/verifica_firma.py.

  // No anunciar el framework. Medido: la cabecera ya no se envía.
  poweredByHeader: false,

  /**
   * Cabeceras.
   *
   * Aviso aprendido aquí, medido y reproducido: **no se puede declarar una
   * entrada cuyo `source` sea exactamente una ruta de metadatos** —/icon.png,
   * /apple-icon.png, /robots.txt, /sitemap.xml—. Al añadirla, Next deja de
   * servir el archivo generado y esa dirección pasa a responder 404. Se detectó
   * porque /robots.txt y /sitemap.xml empezaron a fallar tras activar las
   * cabeceras, y desapareció al quitar esas tres entradas.
   *
   * Por eso los iconos no llevan regla de caché propia: Next ya los sirve con
   * la suya. Solo se cachean los archivos de public/, que no son rutas de
   * metadatos.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: CABECERAS_SEGURIDAD,
      },
      {
        // public/images/ son archivos estáticos con nombre estable: se cachean
        // un año. No es una ruta de metadatos, así que la regla no interfiere.
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },

  async redirects() {
    return allRedirects;
  },
};

export default nextConfig;

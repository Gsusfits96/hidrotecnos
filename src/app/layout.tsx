import type { Metadata, Viewport } from "next";
import { Lato } from "next/font/google";

import "./globals.css";
import "./ajustes-hidrotecnos.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnimacionesDeEntrada from "@/components/AnimacionesDeEntrada";
import ConsoleCredits from "@/components/ConsoleCredits";
import ConsentBanner from "@/components/ConsentBanner";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import GoogleTagManager from "@/components/GoogleTagManager";
import MedicionGlobal from "@/components/MedicionGlobal";
import { localBusinessSchema } from "@/lib/negocio";
import MetaPixel from "@/components/MetaPixel";
import { site } from "@/lib/site";
import { developer, fichaTecnicaDelSitio, MENSAJE_SEGURIDAD } from "@/lib/credits";
import { IMAGEN_SOCIAL, SUFIJO_MARCA } from "@/lib/seo";

/**
 * Lato, prescrita por el Manual de Identidad Gráfica (pliego 3: «Lato Bold»
 * para títulos, «Lato» para párrafos) y ya en uso en el sitio actual.
 *
 * next/font la descarga en tiempo de compilación y la sirve autoalojada: el
 * navegador del visitante nunca hace una petición a Google, así que no hay
 * dependencia externa en producción ni problema de privacidad.
 */
const lato = Lato({
  /**
   * Solo el alfabeto latino básico.
   *
   * `latin-ext` cubre checo, polaco, rumano y demás. El español no lo necesita:
   * todo lo que aparece en el sitio (á, é, í, ó, ú, ü, ñ, ¿, ¡, «», ®, ™)
   * está en el subconjunto `latin`, que incluye Latin-1 y los signos
   * tipográficos generales. Se comprobó letra por letra antes de quitarlo.
   *
   * Y solo cuatro pesos: `font-black` (900), que es el que usan los títulos
   * de la página de ósmosis inversa según el modelo del cliente, `font-bold`
   * (700), el normal (400) y el ligero (300), que es el de los títulos del
   * menú superpuesto y el cuerpo de esa misma página en el sitio actual.
   *
   * El 900 se añadió después de tres pesos. Cuesta un archivo más, y se acepta
   * porque el modelo del cliente lo pide de forma explícita en todos los
   * titulares: sin él, el navegador finge la negrita y el resultado no es el
   * diseño que se aprobó.
   *
   * El efecto combinado sigue importando: **de ocho archivos precargados a
   * cuatro**. En una conexión lenta, ocho fuentes compitiendo por el ancho de banda
   * retrasan la imagen que decide el LCP. Era el cuello de botella común a todas
   * las páginas, y por eso el LCP salía a 2,8 s en las tres aunque el elemento
   * más grande fuera distinto en cada una.
   */
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  style: ["normal"],
  variable: "--font-lato",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    // El sufijo es corto a propósito: con «| Hidrotecnos Panamá» más de 70
    // páginas pasaban de los 60 caracteres que muestran los buscadores. Ver
    // src/lib/seo.ts.
    default: "Hidrotecnos Panamá | Purificadores y fuentes de agua",
    template: `%s${SUFIJO_MARCA}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.legalName }],
  // Quién construyó el sitio, distinto de quién lo publica: el contenido es del
  // cliente y eso no se toca, pero el desarrollo se acredita.
  creator: `${developer.nombre} · ${developer.dominio}`,
  publisher: site.legalName,
  other: {
    developer: `${developer.nombre} (${developer.url})`,
  },
  formatDetection: { telephone: true, address: false, email: true },
  openGraph: {
    type: "website",
    locale: "es_PA",
    siteName: site.name,
    url: site.url,
    title: `${site.name} Panamá | Agua pura sin garrafones`,
    description: site.description,
    images: [IMAGEN_SOCIAL],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} Panamá`,
    description: site.description,
    images: [IMAGEN_SOCIAL.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2968FE",
  colorScheme: "light",
};

/**
 * Datos estructurados de la organización.
 *
 * Es la base de la arquitectura de entidades: a partir de aquí se declara, en
 * cada página, cómo se relacionan los equipos con las tecnologías, las
 * certificaciones y los casos reales.
 */
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${site.url}/#organizacion`,
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  description: site.description,
  telephone: site.contact.phoneDisplay,
  email: site.contact.email,
  areaServed: site.coverage.map((name) => ({
    "@type": "AdministrativeArea",
    name,
  })),
  /**
   * El logotipo.
   *
   * Google lo pide de forma explícita para `Organization`: es lo que se muestra
   * en el panel de conocimiento y lo que usa como imagen del editor en los
   * artículos. Sin `logo`, la entidad existe pero no tiene cara.
   *
   * Se declara como ImageObject con dimensiones para que el buscador no tenga
   * que descargar el archivo antes de decidir si le sirve.
   */
  logo: {
    "@type": "ImageObject",
    url: `${site.url}/images/Hidrotecnos-logo-blue.svg`,
    contentUrl: `${site.url}/images/Hidrotecnos-logo-blue.svg`,
    caption: site.name,
  },
  image: `${site.url}/images/Hidrotecnos-logo-blue.svg`,
  // Perfiles oficiales: es lo que permite corroborar que esta organización es
  // la misma que la de esas cuentas. Sin `sameAs`, la entidad queda aislada.
  sameAs: [...site.social],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: site.contact.phoneDisplay,
      contactType: "ventas",
      areaServed: "PA",
      availableLanguage: ["es"],
    },
  ],
};

/**
 * El estudio que construyó el sitio, como entidad aparte.
 *
 * Tiene su propio `@id` en su propio dominio a propósito: así no se mezcla con
 * la organización del cliente. Si se declararan como una sola, un buscador
 * entendería que Hidrotecnos y Nexgenpixels son lo mismo, que no lo es.
 */
const developerSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${developer.url}/#organizacion`,
  name: developer.nombre,
  url: developer.url,
  description: developer.descripcion,
};

/**
 * El sitio como entidad, con autoría separada de propiedad: lo publica el
 * cliente, lo construye el estudio.
 */
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#sitio`,
  url: site.url,
  name: site.name,
  inLanguage: "es-PA",
  publisher: { "@id": `${site.url}/#organizacion` },
  creator: { "@id": `${developer.url}/#organizacion` },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-PA" className={lato.variable}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        {/* Red de seguridad de las animaciones de aparición.

            El componente `Reveal` oculta un bloque hasta que entra en pantalla.
            Si el JavaScript no llega (o falla) ese bloque se quedaría invisible
            para siempre, que es la peor forma de perder contenido. Con esto, la
            página sin JavaScript se ve igual, solo que sin el desplazamiento. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {/* Este script va el primero y en línea a propósito.

            Marca el <html> ANTES de que se pinte nada, así el banner no
            parpadea para quien ya decidió. Tiene que ser síncrono: si esperara
            a la hidratación, aparecería un instante y volvería a esconderse.

            Se marca «decidido» con cualquier cookie válida, sea de aceptación o
            de rechazo: en los dos casos el visitante ya vio el aviso y no hay
            que volver a mostrárselo.

            Es un script en línea y por eso la CSP permite 'unsafe-inline'. No
            lee nada más que esa cookie ni envía nada a ninguna parte. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=document.cookie.match(/(?:^|; )hidrotecnos_consent=([^;]*)/);var v=m?decodeURIComponent(m[1]):"";document.documentElement.setAttribute("data-consent",/^v\\d+\\.\\d+\\.m[01]$/.test(v)?"decidido":"pendiente")}catch(e){document.documentElement.setAttribute("data-consent","pendiente")}})();`,
          }}
        />
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand-deep focus:px-4 focus:py-2 focus:text-white"
        >
          Saltar al contenido principal
        </a>

        <Header />

        <main id="contenido" className="flex-1">
          {children}
        </main>

        <Footer />

        {/* Rastreo. Los tres componentes comprueban el consentimiento antes de
            hacer nada: sin permiso no se pide ni un script a Meta, ni a Google.

            GTM y GA4 se excluyen: si el contenedor ya dispara GA4, definir
            además `NEXT_PUBLIC_GA4_ID` contaría cada visita dos veces. El
            componente de GA4 no renderiza nada si su variable está vacía. */}
        <GoogleTagManager />
        <GoogleAnalytics />
        <MetaPixel />
        <MedicionGlobal />

        {/* Se monta al final para que el orden de tabulación no lo ponga por
            delante del contenido. */}
        <ConsentBanner />

        {/* Firma en la consola. El texto se construye aquí, en el servidor. */}
        {/* Aparición de los bloques al entrar en pantalla. Un solo componente y
            un solo observador para toda la página: ver
            src/components/AnimacionesDeEntrada.tsx. */}
        <AnimacionesDeEntrada />

        <ConsoleCredits
          seguridad={MENSAJE_SEGURIDAD}
          ficha={fichaTecnicaDelSitio()}
          firma={`${developer.nombre} · ${developer.dominio}`}
        />

        <script
          type="application/ld+json"
          // El objeto se construye en el servidor a partir de constantes
          // propias, nunca de datos que envíe el visitante.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(developerSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        {/* El negocio físico, con la dirección, las coordenadas y el horario
            que publica su ficha de Google. Es lo que permite a un buscador
            relacionar la marca con un local real y mostrarla en resultados de
            proximidad. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
      </body>
    </html>
  );
}

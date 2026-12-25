import { site } from "@/lib/site";

/** Identificador de la entidad en el grafo de Google. Se conserva para trazabilidad. */
export const KG_MID = "/g/11grbvvbwl";

/** Código Plus de la ubicación. */
export const PLUS_CODE = "2F3Q+Q5 Panamá";

/** Coordenadas exactas, del mapa de la ficha. */
export const coordenadas = { lat: 9.0044333, lng: -79.5120538 };

/** Nombre con el que aparece en Google. Difiere del nombre comercial del sitio. */
export const nombreEnGoogle = "Hidrotecnos Panamá";

/** Dirección desglosada, según la ficha. */
export const direccion = {
  calle: "Vía España 112, Edificio Ideal, planta baja",
  referencia: "Junto a Muebles Jamar, Bella Vista",
  ciudad: "Ciudad de Panamá",
  region: "Panamá",
  pais: "PA",
};

/**
 * Horario de atención, según la ficha de Google.
 *
 * Lunes a viernes de 8:00 a 16:00; sábado de 9:00 a 12:00; domingo cerrado.
 */
export const horario = [
  { dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], abre: "08:00", cierra: "16:00" },
  { dias: ["Saturday"], abre: "09:00", cierra: "12:00" },
];

/** Nota y número de opiniones, verificados en la ficha. */
export const opinion = {
  nota: 4.7,
  total: 13,
};

/** Enlace público a la ficha, para que cualquiera pueda comprobarla. */
export const FICHA_GOOGLE = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "Hidrotecnos Panamá",
)}`;

/**
 * El negocio como `LocalBusiness`, para el marcado estructurado.
 *
 * Se declara aparte de la `Organization` global y comparte su `@id` de
 * organización mediante `parentOrganization`: así un buscador entiende que la
 * marca y el local físico son la misma entidad, y no dos negocios distintos con
 * el mismo nombre.
 */
export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${site.url}/#negocio`,
  name: nombreEnGoogle,
  legalName: site.legalName,
  url: site.url,
  description: site.description,
  telephone: site.contact.phone,
  email: site.contact.email,
  parentOrganization: { "@id": `${site.url}/#organizacion` },
  address: {
    "@type": "PostalAddress",
    streetAddress: `${direccion.calle}, ${direccion.referencia}`,
    addressLocality: direccion.ciudad,
    addressRegion: direccion.region,
    addressCountry: direccion.pais,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: coordenadas.lat,
    longitude: coordenadas.lng,
  },
  hasMap: FICHA_GOOGLE,
  openingHoursSpecification: horario.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.dias,
    opens: h.abre,
    closes: h.cierra,
  })),
  areaServed: site.coverage.map((zona) => ({
    "@type": "AdministrativeArea",
    name: zona,
  })),
  image: `${site.url}/images/og-default.png`,
  logo: `${site.url}/images/Hidrotecnos-logo-blue.svg`,
  sameAs: [...site.social],
};

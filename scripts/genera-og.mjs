#!/usr/bin/env node
/**
 * Genera la imagen social por defecto del sitio.
 *
 * Por qué existe: 111 páginas salían sin `og:image`. Al compartir un enlace, o
 * cuando un sistema cita una página, el resultado era un recuadro gris. La
 * imagen se construye aquí, con los colores de marca y el logo del cliente, en
 * vez de encargarla a mano: así se regenera cuando cambie la marca y queda
 * reproducible con `npm run og:generar`.
 *
 * Salida: public/images/og-default.png: 1200x630, la medida que piden
 * Open Graph, Twitter, LinkedIn y WhatsApp.
 *
 * Reglas de composición:
 *
 * 1. El logotipo oficial ya lleva el nombre dibujado dentro. Por eso la
 *    tarjeta no vuelve a escribir «Hidrotecnos» en grande: la versión anterior
 *    lo repetía justo debajo del logo y parecía un error de montaje. El titular
 *    es la promesa del sitio, no la marca otra vez.
 * 2. El fondo usa el azul de acción del sistema visual del sitio (#2968FE), el
 *    mismo de las píldoras y los enlaces, para que la tarjeta que se comparte y
 *    la página a la que lleva se lean como la misma marca. El #007FA9 del
 *    manual queda solo para el vector del logotipo, como en el resto del sitio.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import sharp from "sharp";

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, "..");
const LOGO = join(RAIZ, "public", "images", "Hidrotecnos-logo-white.svg");
const SALIDA = join(RAIZ, "public", "images", "og-default.png");

const ANCHO = 1200;
const ALTO = 630;

/** Colores del sistema visual del sitio, los mismos de tailwind.config.ts. */
const MARCA = {
  acento: "#2968FE",
  acentoClaro: "#3E7BFF",
  acentoHondo: "#1233A8",
  texto: "#FFFFFF",
  suave: "#DBE4F3",
  tenue: "#AFC4EE",
};

const FUENTE = "Noto Sans, DejaVu Sans, Liberation Sans, sans-serif";

/**
 * El logotipo oficial: símbolo y nombre en el mismo vector, 92x66. Se inserta
 * como <svg> anidado para que el viewBox lo escale sin deformarlo.
 */
function logoAnidado(svg, { x, y, ancho }) {
  const alto = Math.round((ancho * 66) / 92);
  const interno = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "");
  return `<svg x="${x}" y="${y}" width="${ancho}" height="${alto}" viewBox="0 0 92 66">${interno}</svg>`;
}

function tarjeta(logo) {
  return `<svg width="${ANCHO}" height="${ALTO}" viewBox="0 0 ${ANCHO} ${ALTO}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${MARCA.acentoClaro}"/>
      <stop offset="0.55" stop-color="${MARCA.acento}"/>
      <stop offset="1" stop-color="${MARCA.acentoHondo}"/>
    </linearGradient>
  </defs>

  <rect width="${ANCHO}" height="${ALTO}" fill="url(#fondo)"/>

  <!-- Dos círculos tenues para que el fondo no sea un plano liso. -->
  <circle cx="1085" cy="70" r="275" fill="${MARCA.texto}" opacity="0.07"/>
  <circle cx="120" cy="620" r="215" fill="${MARCA.texto}" opacity="0.05"/>

  ${logo}

  <!-- El titular dice lo que hace el producto; el nombre ya está en el logo. -->
  <text x="96" y="408" font-family="${FUENTE}" font-size="80" font-weight="700" fill="${MARCA.texto}">Agua pura</text>
  <text x="96" y="494" font-family="${FUENTE}" font-size="80" font-weight="700" fill="${MARCA.texto}">sin garrafones</text>
  <text x="96" y="556" font-family="${FUENTE}" font-size="31" fill="${MARCA.suave}">Purificadores y fuentes de agua · Panamá</text>
  <text x="${ANCHO - 96}" y="592" text-anchor="end" font-family="${FUENTE}" font-size="24" fill="${MARCA.tenue}">nexgenpixels.com</text>
  <rect x="96" y="578" width="120" height="4" fill="${MARCA.texto}" opacity="0.55"/>
</svg>`;
}

const logoSvg = await readFile(LOGO, "utf8");
const svg = tarjeta(logoAnidado(logoSvg, { x: 96, y: 88, ancho: 230 }));

const png = await sharp(Buffer.from(svg), { density: 72 })
  // El tamaño se fija explícitamente: la medida de Open Graph tiene que ser
  // exacta, no la que salga de la densidad con la que se rasterice el SVG.
  .resize(ANCHO, ALTO)
  .png({ compressionLevel: 9 })
  .toBuffer();

await writeFile(SALIDA, png);

const meta = await sharp(png).metadata();
console.log(
  `og-default.png: ${meta.width}x${meta.height}, ${(png.length / 1024).toFixed(1)} KB`,
);

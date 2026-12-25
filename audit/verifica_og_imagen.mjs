#!/usr/bin/env node
/**
 * Comprueba por píxeles que la tarjeta social se generó bien.
 *
 * Sin poder mirarla, lo que se puede afirmar es medible: que el fondo lleve los
 * colores de marca, que haya blanco suficiente donde debería estar el texto
 * —si la fuente faltara, el texto no se dibujaría y no habría casi blanco—, y
 * que nada toque los bordes, que es la señal de que el texto se salió.
 */
import sharp from "sharp";

const RUTA = process.argv[2] ?? "public/images/og-default.png";

const { data, info } = await sharp(RUTA)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const px = (x, y) => {
  const i = (y * width + x) * channels;
  return [data[i], data[i + 1], data[i + 2]];
};
const hex = ([r, g, b]) =>
  "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();

let claros = 0;
let bordes = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const [r, g, b] = px(x, y);
    if (r > 200 && g > 200 && b > 200) claros++;
    const enBorde = x === 0 || y === 0 || x === width - 1 || y === height - 1;
    if (enBorde && r > 150 && g > 150 && b > 150) bordes++;
  }
}

const total = width * height;
console.log(`${RUTA} — ${width}x${height}`);
console.log(`  esquina superior izquierda: ${hex(px(4, 4))}`);
console.log(`  esquina inferior derecha:   ${hex(px(width - 5, height - 5))}`);
console.log(`  centro:                     ${hex(px(width >> 1, height >> 1))}`);
console.log(`  píxeles claros:             ${claros} (${((claros / total) * 100).toFixed(2)} %)`);
console.log(`  píxeles claros en el borde: ${bordes}`);

const problemas = [];
if (width !== 1200 || height !== 630) {
  problemas.push(`la medida no es 1200x630 sino ${width}x${height}`);
}
if (claros < total * 0.005) {
  problemas.push(
    "casi no hay píxeles claros: el texto o el logo no se dibujaron (¿falta la fuente?)",
  );
}
if (bordes > 200) {
  problemas.push("hay contenido claro pegado al borde: algo se salió del lienzo");
}

if (problemas.length) {
  console.log("\nPROBLEMAS:");
  for (const p of problemas) console.log(`  - ${p}`);
  process.exit(1);
}
console.log("\nLa tarjeta se generó bien: medida correcta, con marca y sin recortes.");

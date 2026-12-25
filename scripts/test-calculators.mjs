#!/usr/bin/env node
/**
 * Prueba la lógica de las calculadoras.
 *
 * Compila el archivo real (no una copia) y comprueba valores calculados a mano.
 * Si alguien cambia una fórmula, esto falla.
 *
 *   node scripts/test-calculators.mjs
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const out = mkdtempSync(join(tmpdir(), "hidrotecnos-calc-"));

let fallos = 0;
let pruebas = 0;

function cerca(a, b, etiqueta, tolerancia = 1e-9) {
  pruebas += 1;
  const ok = typeof a === "number" && Number.isFinite(a) && Math.abs(a - b) <= tolerancia;
  if (!ok) {
    fallos += 1;
    console.log(`  FALLA  ${etiqueta}: se obtuvo ${a}, se esperaba ${b}`);
  } else {
    console.log(`  ok     ${etiqueta}: ${a}`);
  }
}

function igual(a, b, etiqueta) {
  pruebas += 1;
  if (a !== b) {
    fallos += 1;
    console.log(`  FALLA  ${etiqueta}: se obtuvo ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`);
  } else {
    console.log(`  ok     ${etiqueta}: ${JSON.stringify(a)}`);
  }
}

try {
  console.log("compilando src/lib/calculators.ts ...\n");
  execFileSync(
    "npx",
    [
      "tsc",
      "src/lib/calculators.ts",
      "--outDir",
      out,
      "--rootDir",
      "src/lib",
      "--module",
      "esnext",
      "--target",
      "es2022",
      "--moduleResolution",
      "bundler",
      "--skipLibCheck",
    ],
    { stdio: "inherit" },
  );

  // tsc emite .js, y sin "type": "module" en package.json Node lo interpreta
  // como CommonJS y revienta con `export`. Se renombra a .mjs para que lo trate
  // como módulo, sin tocar la configuración del proyecto por una prueba.
  renameSync(join(out, "calculators.js"), join(out, "calculators.mjs"));

  const mod = await import(pathToFileURL(join(out, "calculators.mjs")).href);
  const { calcularGarrafonVsPurificador, calcularCapacidad, LITROS_POR_GARRAFON, MARGEN_SEGURIDAD, describirEspacio } = mod;

  console.log("\n--- garrafones frente a purificador ---");

  igual(LITROS_POR_GARRAFON, 19, "un garrafón son 19 litros");

  // Caso 1: sin cuota de plan, solo el costo de los garrafones.
  const c1 = calcularGarrafonVsPurificador({
    garrafonesPorMes: 8,
    precioGarrafon: 3.5,
    costoEntregaMensual: 5,
    cuotaPlanMensual: null,
    costoInstalacion: 0,
    meses: 24,
  });
  cerca(c1.costoMensualGarrafones, 33, "8 garrafones a 3.50 más 5 de entrega = 33");
  cerca(c1.litrosPorMes, 152, "8 garrafones × 19 litros = 152 litros");
  igual(c1.ahorroMensual, null, "sin cuota de plan no se inventa un ahorro");
  igual(c1.costoMensualPurificador, null, "sin cuota de plan no hay costo del plan");

  // Caso 2: cuota conocida, sin instalación.
  const c2 = calcularGarrafonVsPurificador({
    garrafonesPorMes: 8,
    precioGarrafon: 3.5,
    costoEntregaMensual: 5,
    cuotaPlanMensual: 25,
    costoInstalacion: 0,
    meses: 24,
  });
  cerca(c2.costoMensualPurificador, 25, "cuota 25 sin instalación");
  cerca(c2.ahorroMensual, 8, "33 − 25 = 8 de ahorro mensual");
  cerca(c2.ahorroEnHorizonte, 192, "8 × 24 meses = 192");
  cerca(c2.mesesHastaEquilibrio, 0, "sin instalación, el equilibrio es inmediato");

  // Caso 3: con instalación, el ahorro se reparte en el horizonte.
  const c3 = calcularGarrafonVsPurificador({
    garrafonesPorMes: 8,
    precioGarrafon: 3.5,
    costoEntregaMensual: 5,
    cuotaPlanMensual: 25,
    costoInstalacion: 60,
    meses: 24,
  });
  cerca(c3.costoMensualPurificador, 27.5, "25 + (60 ÷ 24) = 27.5");
  cerca(c3.ahorroMensual, 5.5, "33 − 27.5 = 5.5");
  cerca(c3.ahorroEnHorizonte, 132, "5.5 × 24 = 132");
  cerca(c3.mesesHastaEquilibrio, 60 / 5.5, "60 ÷ 5.5 = 10.909…");

  // Caso 4: el plan cuesta más. El ahorro tiene que salir negativo, no ocultarse.
  const c4 = calcularGarrafonVsPurificador({
    garrafonesPorMes: 4,
    precioGarrafon: 2,
    costoEntregaMensual: 0,
    cuotaPlanMensual: 40,
    costoInstalacion: 0,
    meses: 12,
  });
  cerca(c4.costoMensualGarrafones, 8, "4 garrafones a 2 = 8");
  cerca(c4.ahorroMensual, -32, "8 − 40 = −32: aquí el plan sale más caro y se dice");

  // Caso 5: entradas negativas o absurdas no deben producir resultados absurdos.
  const c5 = calcularGarrafonVsPurificador({
    garrafonesPorMes: -5,
    precioGarrafon: -1,
    costoEntregaMensual: -3,
    cuotaPlanMensual: -10,
    costoInstalacion: -20,
    meses: 0,
  });
  cerca(c5.costoMensualGarrafones, 0, "las entradas negativas se tratan como cero");
  cerca(c5.litrosPorMes, 0, "sin garrafones no hay litros");

  // La metodología tiene que acompañar al resultado.
  pruebas += 1;
  if (!Array.isArray(c2.metodo) || c2.metodo.length < 3) {
    fallos += 1;
    console.log("  FALLA  el resultado debe incluir los pasos del cálculo");
  } else {
    console.log(`  ok     incluye ${c2.metodo.length} pasos de metodología`);
  }

  console.log("\n--- capacidad para oficina ---");

  igual(MARGEN_SEGURIDAD, 0.25, "el margen de seguridad es del 25%");

  const k1 = calcularCapacidad({
    personas: 25,
    litrosPorPersonaDia: 1.5,
    horasDeMayorDemanda: 2,
    fraccionEnLaFranja: 0.5,
  });
  cerca(k1.litrosPorDia, 37.5, "25 personas × 1.5 litros = 37.5 litros al día");
  cerca(k1.litrosEnLaFranja, 18.75, "la mitad del consumo cae en la franja punta");
  cerca(k1.litrosPorHoraEnLaFranja, 9.375, "18.75 ÷ 2 horas = 9.375 litros por hora");
  cerca(k1.capacidadSugeridaLitros, 23.4375, "18.75 × 1.25 = 23.4375");

  // Los límites se recortan en vez de producir infinitos.
  const k2 = calcularCapacidad({
    personas: 10,
    litrosPorPersonaDia: 1.5,
    horasDeMayorDemanda: 0,
    fraccionEnLaFranja: 5,
  });
  cerca(k2.litrosEnLaFranja, 15, "una fracción mayor que 1 se recorta a 1");
  cerca(k2.litrosPorHoraEnLaFranja, 60, "un tramo de 0 horas se trata como 0.25, no divide entre cero");

  const k3 = calcularCapacidad({
    personas: 0,
    litrosPorPersonaDia: 1.5,
    horasDeMayorDemanda: 2,
    fraccionEnLaFranja: 0.5,
  });
  cerca(k3.litrosPorDia, 0, "sin personas no hay consumo");
  cerca(k3.capacidadSugeridaLitros, 0, "y la capacidad sugerida es cero");

  pruebas += 1;
  const etiquetas = [
    describirEspacio(5).etiqueta,
    describirEspacio(25).etiqueta,
    describirEspacio(90).etiqueta,
  ];
  if (etiquetas[0] === etiquetas[1] || etiquetas[1] === etiquetas[2]) {
    fallos += 1;
    console.log("  FALLA  los tres tramos deben describirse distinto");
  } else {
    console.log(`  ok     tres tramos: ${etiquetas.join(" | ")}`);
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}

console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones pasaron`);
if (fallos) {
  console.log(`${fallos} fallos`);
  process.exit(1);
}

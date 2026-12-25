#!/usr/bin/env node
/**
 * Prueba la validación de consultas y la entrega.
 *
 * Compila el código real (`src/lib/leads.ts` y `src/lib/lead-delivery.ts`) y lo
 * ejecuta. No hay copias de la lógica: si alguien cambia una regla, esto salta.
 *
 *   node scripts/test-leads.mjs
 */
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const out = mkdtempSync(join(tmpdir(), "hidrotecnos-leads-"));
const bandeja = mkdtempSync(join(tmpdir(), "hidrotecnos-bandeja-"));

let pruebas = 0;
let fallos = 0;

function check(ok, etiqueta, detalle = "") {
  pruebas += 1;
  if (ok) {
    console.log(`  ok     ${etiqueta}${detalle ? ": " + detalle : ""}`);
  } else {
    fallos += 1;
    console.log(`  FALLA  ${etiqueta}${detalle ? ": " + detalle : ""}`);
  }
}

function igual(a, b, etiqueta) {
  check(Object.is(a, b), etiqueta, `${JSON.stringify(a)} (esperado ${JSON.stringify(b)})`);
}

try {
  console.log("compilando la validación y la entrega ...\n");
  execFileSync(
    "npx",
    [
      "tsc",
      "src/lib/leads.ts",
      "src/lib/lead-delivery.ts",
      // site.ts entra porque leads.ts toma de ahí el texto de la prueba. Es el
      // único sitio del proyecto del que leads depende, y a propósito: cuanto
      // menos arrastre, más fácil es de probar solo.
      "src/lib/site.ts",
      "--outDir", out,
      "--rootDir", "src/lib",
      "--module", "esnext",
      "--target", "es2022",
      "--moduleResolution", "bundler",
      "--skipLibCheck",
    ],
    { stdio: "inherit" },
  );

  // tsc no reescribe las extensiones de los imports relativos y Node en modo
  // módulo las exige. Se renombran las salidas y se ajustan las referencias.
  for (const f of readdirSync(out)) {
    if (f.endsWith(".js")) renameSync(join(out, f), join(out, f.replace(/\.js$/, ".mjs")));
  }
  for (const f of readdirSync(out)) {
    if (!f.endsWith(".mjs")) continue;
    const ruta = join(out, f);
    writeFileSync(
      ruta,
      readFileSync(ruta, "utf-8").replace(/from "(\.\/[a-z-]+)"/g, 'from "$1.mjs"'),
      "utf-8",
    );
  }
  const entregaPath = join(out, "lead-delivery.mjs");

  const leads = await import(pathToFileURL(join(out, "leads.mjs")).href);
  const { validarConsulta, LIMITES, SEGUNDOS_MINIMOS, rutaParaContenido } = leads;
  const AHORA = 1_700_000_000_000;
  const base = {
    nombre: "Ana Pérez",
    telefono: "+507 6123-4567",
    t0: String(AHORA - 30_000),
  };

  console.log("\n--- validación: casos que deben pasar ---");

  const v1 = validarConsulta(base, "general", AHORA);
  check(v1.ok, "consulta general mínima válida");
  if (v1.ok) {
    igual(v1.consulta.nombre, "Ana Pérez", "el nombre se conserva");
    igual(v1.consulta.telefono, "+507 6123-4567", "el teléfono se conserva con formato");
  }

  const v2 = validarConsulta(
    { ...base, empresa: "Planta Norte", personas: "40", email: "ana@planta.pa" },
    "empresa",
    AHORA,
  );
  check(v2.ok, "consulta de empresa completa");
  if (v2.ok) igual(v2.consulta.personas, 40, "las personas se convierten a número");

  const v3 = validarConsulta(
    { ...base, equipo: "Dispensador de piso", problema: "No enfría desde ayer" },
    "mantenimiento",
    AHORA,
  );
  check(v3.ok, "consulta de mantenimiento completa");

  console.log("\n--- validación: casos que deben fallar ---");

  const f1 = validarConsulta({ telefono: "61234567" }, "general", AHORA);
  check(!f1.ok && f1.errores.nombre !== undefined, "sin nombre, se señala el nombre");

  const f2 = validarConsulta({ nombre: "Ana" }, "general", AHORA);
  check(!f2.ok && f2.errores.telefono !== undefined, "sin teléfono, se señala el teléfono");

  const f3 = validarConsulta(
    { ...base, telefono: "12345678901234567890" },
    "general",
    AHORA,
  );
  check(!f3.ok && f3.errores.telefono !== undefined, "un teléfono demasiado largo se rechaza");

  const f4 = validarConsulta({ ...base, email: "ana@planta" }, "general", AHORA);
  check(!f4.ok && f4.errores.email !== undefined, "un correo sin dominio válido se rechaza");

  const f5 = validarConsulta({ ...base, empresa: "" }, "empresa", AHORA);
  check(!f5.ok && f5.errores.empresa !== undefined, "empresa exige el nombre de la empresa");

  const f6 = validarConsulta({ ...base, problema: "x" }, "mantenimiento", AHORA);
  check(!f6.ok && f6.errores.problema !== undefined, "mantenimiento exige describir el problema");

  const f7 = validarConsulta({ ...base, personas: "-3" }, "empresa", AHORA);
  check(!f7.ok && f7.errores.personas !== undefined, "personas negativas se rechazan");

  console.log("\n--- antispam ---");

  const a1 = validarConsulta({ ...base, website: "http://spam.example" }, "general", AHORA);
  check(!a1.ok && a1.errores.antispam !== undefined, "el campo trampa bloquea el envío");

  const a2 = validarConsulta(
    { ...base, t0: String(AHORA - 500) },
    "general",
    AHORA,
  );
  check(
    !a2.ok && a2.errores.antispam !== undefined,
    `un envío en menos de ${SEGUNDOS_MINIMOS}s se bloquea`,
  );

  const a3 = validarConsulta({ ...base, t0: String(AHORA - 10_000) }, "general", AHORA);
  check(a3.ok, "un envío con tiempo humano pasa");

  const a4 = validarConsulta({ ...base, t0: "" }, "general", AHORA);
  check(a4.ok, "sin sello de tiempo (JavaScript desactivado) no se bloquea a nadie");

  const a5 = validarConsulta(
    { ...base, t0: String(AHORA + 60_000) },
    "general",
    AHORA,
  );
  check(a5.ok, "un sello de tiempo futuro no se usa para bloquear");

  console.log("\n--- saneado ---");

  const s1 = validarConsulta(
    { ...base, nombre: "  Ana\u0000\u0007 Pérez  " },
    "general",
    AHORA,
  );
  check(s1.ok && s1.consulta.nombre === "Ana Pérez", "se recortan caracteres de control", s1.ok ? `"${s1.consulta.nombre}"` : "");

  const s2 = validarConsulta(
    { ...base, mensaje: "a".repeat(LIMITES.mensajeMax + 500) },
    "general",
    AHORA,
  );
  check(
    s2.ok && (s2.consulta.mensaje ?? "").length === LIMITES.mensajeMax,
    "el mensaje se recorta al máximo permitido",
  );

  console.log("\n--- atribución ---");

  const at = validarConsulta(
    {
      ...base,
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "purificadores",
      referrer: "https://www.google.com/",
      landing: "/equipos/",
    },
    "general",
    AHORA,
  );
  check(
    at.ok &&
      at.consulta.atribucion.origen === "google" &&
      at.consulta.atribucion.campana === "purificadores" &&
      at.consulta.atribucion.paginaDeEntrada === "/equipos/",
    "se conserva el origen de la visita",
  );

  console.log("\n--- ruta según la página ---");
  igual(rutaParaContenido("/servicio/cambiar-filtro-fuente-agua/"), "mantenimiento", "servicio lleva a mantenimiento");
  igual(rutaParaContenido("/servicio/"), "mantenimiento", "el hub de servicio también");
  igual(rutaParaContenido("/soluciones/hogar/"), "hogar", "soluciones/hogar lleva a hogar");
  igual(rutaParaContenido("/soluciones/oficina/"), "empresa", "soluciones/oficina lleva a empresa");
  igual(rutaParaContenido("/soluciones/alto-trafico/"), "empresa", "alto tráfico lleva a empresa");
  igual(rutaParaContenido("/equipos/dispensador-purificador-para-oficina/"), "empresa", "equipos lleva a empresa");
  igual(rutaParaContenido("/planes/suscripcion/"), "empresa", "planes lleva a empresa");
  igual(rutaParaContenido("/calidad/certificaciones/"), "general", "calidad lleva al formulario general");
  igual(rutaParaContenido("/recursos/que-es-ultrafiltracion-de-agua/"), "general", "recursos lleva al general");
  igual(rutaParaContenido("/hidrotecnos/contacto/"), "general", "la página de contacto usa el general");

  console.log("\n--- entrega ---");
  const { entregar, canalesConfigurados, enviarPorResend } = await import(
    pathToFileURL(entregaPath).href
  );

  // Caso sin ningún canal: no debe decir que fue bien.
  delete process.env.LEAD_OUTBOX_DIR;
  delete process.env.RESEND_API_KEY;
  delete process.env.LEAD_EMAIL_TO;
  delete process.env.LEAD_EMAIL_FROM;
  const sinCanal = canalesConfigurados();
  check(!sinCanal.resend && !sinCanal.archivo, "sin variables no hay canales configurados");
  const r0 = await entregar(v1.ok ? v1.consulta : null);
  igual(r0.ok, false, "sin canal de entrega, el resultado NO es exitoso");
  igual(r0.sinCanal, true, "y se marca explícitamente que falta configurarlo");

  // Caso con bandeja en disco: debe guardar la línea.
  process.env.LEAD_OUTBOX_DIR = bandeja;
  const conBandeja = canalesConfigurados();
  check(conBandeja.archivo, "con LEAD_OUTBOX_DIR el canal de archivo queda activo");
  const r1 = await entregar(v1.ok ? v1.consulta : null);
  igual(r1.ok, true, "con bandeja configurada, la consulta se registra");
  igual(r1.entregadaEn.includes("archivo"), true, "el canal usado es el archivo");

  const archivo = join(bandeja, "consultas.jsonl");
  const lineas = readFileSync(archivo, "utf-8").trim().split("\n");
  igual(lineas.length, 1, "se escribió exactamente una línea");
  const registro = JSON.parse(lineas[0]);
  igual(registro.nombre, "Ana Pérez", "el registro conserva el nombre");
  check(typeof registro.recibida === "string", "el registro lleva marca de tiempo");

  // Segunda consulta: no debe sobrescribir, debe añadir.
  await entregar(v2.ok ? v2.consulta : null);
  const lineas2 = readFileSync(archivo, "utf-8").trim().split("\n");
  igual(lineas2.length, 2, "la segunda consulta se añade, no reemplaza");

  console.log("\n--- resend ---");
  delete process.env.LEAD_OUTBOX_DIR;
  process.env.RESEND_API_KEY = "re_clave_de_prueba";
  process.env.LEAD_EMAIL_TO = "ventas@hidrotecnos.com";
  process.env.LEAD_EMAIL_FROM = "Sitio Hidrotecnos <web@hidrotecnos.com>";

  const conResend = canalesConfigurados();
  check(conResend.resend, "con las tres variables, el canal de Resend queda activo");
  check(!conResend.archivo, "sin LEAD_OUTBOX_DIR el archivo queda inactivo");

  // Se sustituye fetch para comprobar qué se envía, sin salir a la red.
  let peticion = null;
  const fetchOk = async (url, opciones) => {
    peticion = { url, opciones };
    return { ok: true, status: 200, text: async () => "" };
  };

  const conEmail = validarConsulta(
    { ...base, email: "ana@planta.pa" },
    "general",
    AHORA
  );
  const r2 = await entregar(conEmail.consulta, { fetchImpl: fetchOk });
  igual(r2.ok, true, "un 200 de Resend se considera entregado");
  igual(r2.entregadaEn.includes("resend"), true, "el canal usado es resend");

  check(peticion !== null, "se llamó a la API de Resend");
  igual(peticion.url, "https://api.resend.com/emails", "al endpoint correcto");
  igual(peticion.opciones.method, "POST", "con método POST");
  igual(
    peticion.opciones.headers.Authorization,
    "Bearer re_clave_de_prueba",
    "con la clave en la cabecera Authorization"
  );
  igual(
    peticion.opciones.headers["Content-Type"],
    "application/json",
    "declarando JSON"
  );

  const payload = JSON.parse(peticion.opciones.body);
  igual(payload.from, "Sitio Hidrotecnos <web@hidrotecnos.com>", "el remitente");
  check(Array.isArray(payload.to) && payload.to[0] === "ventas@hidrotecnos.com", "el destinatario");
  check(typeof payload.subject === "string" && payload.subject.length > 0, "el asunto");
  check(payload.subject.includes("Ana"), "el asunto identifica a quien escribe", payload.subject);
  check(typeof payload.text === "string" && payload.text.includes("Ana Pérez"), "el cuerpo lleva los datos");
  igual(payload.reply_to, "ana@planta.pa", "responder contesta a la persona");

  // Sin correo de la persona, no se inventa un reply_to.
  peticion = null;
  await enviarPorResend(v1.consulta, fetchOk);
  const payloadSinEmail = JSON.parse(peticion.opciones.body);
  igual(payloadSinEmail.reply_to, undefined, "sin correo no se manda reply_to");

  // Un error de Resend tiene que contar como fallo, no como entrega.
  const fetchFalla = async () => ({
    ok: false,
    status: 422,
    text: async () => '{"message":"The domain is not verified"}',
  });
  const r3 = await entregar(v1.consulta, { fetchImpl: fetchFalla });
  igual(r3.ok, false, "un 422 de Resend NO se considera entregado");
  igual(r3.fallos.length, 1, "se registra el fallo");
  check(
    r3.fallos[0].motivo.includes("422"),
    "el motivo incluye el código de respuesta",
    r3.fallos[0].motivo.slice(0, 70)
  );
  check(
    r3.fallos[0].motivo.includes("not verified"),
    "y el detalle que devuelve Resend",
  );

  // Con los dos canales, un fallo de Resend no invalida el registro en disco.
  process.env.LEAD_OUTBOX_DIR = bandeja;
  const r4 = await entregar(v1.consulta, { fetchImpl: fetchFalla });
  igual(r4.ok, true, "si el archivo guardó, la consulta no se pierde");
  igual(r4.entregadaEn.includes("archivo"), true, "queda constancia en disco");
  igual(r4.fallos.length, 1, "y el fallo del correo queda registrado");
  delete process.env.LEAD_OUTBOX_DIR;
} finally {
  rmSync(out, { recursive: true, force: true });
  rmSync(bandeja, { recursive: true, force: true });
}

console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones pasaron`);
if (fallos) {
  console.log(`${fallos} fallos`);
  process.exit(1);
}

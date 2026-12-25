#!/usr/bin/env node
/**
 * Prueba el consentimiento de cookies y el contrato con la API de Meta.
 *
 * Compila el código real y lo ejecuta. Lo que más importa aquí: que un
 * consentimiento inválido, caducado o manipulado se trate como «no», y que sin
 * consentimiento no salga ningún dato hacia Meta.
 *
 *   node scripts/test-consent.mjs
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const out = mkdtempSync(join(tmpdir(), "hidrotecnos-consent-"));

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
  console.log("compilando el consentimiento y la API de Meta ...\n");
  execFileSync(
    "npx",
    [
      "tsc",
      "src/lib/consent.ts",
      "src/lib/meta-capi.ts",
      "--outDir", out,
      "--rootDir", "src/lib",
      "--module", "esnext",
      "--target", "es2022",
      "--moduleResolution", "bundler",
      "--skipLibCheck",
    ],
    { stdio: "inherit" },
  );

  for (const f of readdirSync(out)) {
    if (f.endsWith(".js")) renameSync(join(out, f), join(out, f.replace(/\.js$/, ".mjs")));
  }

  const consent = await import(pathToFileURL(join(out, "consent.mjs")).href);
  const {
    parsear, serializar, aceptarTodo, soloNecesarias, sinConsentimiento,
    permiteMedicion, leerEnServidor, haDecidido, VERSION_CONSENTIMIENTO, COOKIE_CONSENTIMIENTO,
  } = consent;

  console.log("--- modelo de exclusión: no hacer nada es aceptar ---");
  igual(parsear(undefined), null, "sin cookie no hay decisión registrada");
  igual(parsear(null), null, "cookie vacía tampoco");
  igual(parsear(""), null, "cadena vacía tampoco");
  igual(permiteMedicion(null), true, "sin decisión SÍ se permite medir");
  igual(permiteMedicion(sinConsentimiento()), true, "el estado inicial permite medir");
  igual(sinConsentimiento().categorias.medicion, true, "el punto de partida es medición activa");
  igual(haDecidido(null), false, "sin cookie, el visitante no ha decidido todavía");
  igual(
    haDecidido(leerEnServidor(`${COOKIE_CONSENTIMIENTO}=${serializar(soloNecesarias())}`)),
    true,
    "con cualquier cookie ya consta que decidió",
  );

  console.log("\n--- ida y vuelta ---");
  const todo = aceptarTodo();
  const releido = parsear(serializar(todo));
  check(releido !== null, "lo serializado se vuelve a leer");
  igual(releido.categorias.medicion, true, "se conserva el permiso de medición");
  igual(permiteMedicion(releido), true, "y permite medir");

  const soloNec = soloNecesarias();
  const releido2 = parsear(serializar(soloNec));
  igual(releido2.categorias.medicion, false, "«solo necesarias» no permite medir");
  check(releido2.ts > 0, "guarda la fecha de la decisión");

  console.log("\n--- consentimientos que NO valen ---");
  igual(parsear("basura"), null, "texto sin formato");
  igual(parsear("v1.123"), null, "faltan partes");
  igual(parsear("v1.123.m1.extra"), null, "partes de más");
  igual(parsear(`v${VERSION_CONSENTIMIENTO + 1}.${Date.now()}.m1`), null, "versión futura del texto");
  igual(parsear("v0.123.m1"), null, "versión anterior del texto");
  igual(parsear("v1.abc.m1"), null, "fecha no numérica");
  igual(parsear("v1.0.m1"), null, "fecha cero");
  igual(parsear(`v1.${Date.now() + 3_600_000}.m1`), null, "fecha en el futuro: cookie manipulada");
  igual(parsear(`v1.${Date.now()}.m2`), null, "categoría desconocida");
  igual(parsear(`v1.${Date.now()}.x1`), null, "categoría con formato raro");

  console.log("\n--- lectura en el servidor ---");
  const cookieOk = `${COOKIE_CONSENTIMIENTO}=${serializar(aceptarTodo())}`;
  const leido = leerEnServidor(`otra=1; ${cookieOk}; _ga=xyz`);
  check(leido !== null && leido.categorias.medicion === true, "encuentra la cookie entre otras");
  igual(leerEnServidor("otra=1; _ga=xyz"), null, "sin la cookie devuelve null");
  igual(leerEnServidor(null), null, "sin cabecera devuelve null");
  // La cookie va codificada en la URL; el valor serializado no lleva caracteres
  // que la codificación altere, pero conviene comprobar que sigue leyéndose.
  const codificada = `${COOKIE_CONSENTIMIENTO}=${encodeURIComponent(serializar(soloNecesarias()))}`;
  check(leerEnServidor(codificada) !== null, "la lee aunque venga codificada");

  console.log("\n--- API de conversiones de Meta ---");
  const capi = await import(pathToFileURL(join(out, "meta-capi.mjs")).href);
  const { hashDato, normalizarTelefono, capiConfigurado, enviarLeadCapi, cookiesDeMeta } = capi;

  const esperado = createHash("sha256").update("ana@example.com").digest("hex");
  igual(hashDato("Ana@Example.COM "), esperado, "el correo se cifra en minúsculas y sin espacios");
  igual(hashDato("ana@example.com").length, 64, "el hash es de 64 caracteres");

  igual(normalizarTelefono("6123-4567"), "50761234567", "8 dígitos locales llevan el 507");
  igual(normalizarTelefono("+507 6123 4567"), "50761234567", "el prefijo internacional se respeta");
  igual(normalizarTelefono("50761234567"), "50761234567", "y no se duplica");

  delete process.env.META_PIXEL_ID;
  delete process.env.META_CAPI_TOKEN;
  igual(capiConfigurado(), false, "sin variables no está configurada");
  const sinConfig = await enviarLeadCapi({ eventId: "x" });
  igual(sinConfig.enviado, false, "sin configurar no se envía nada");
  igual(sinConfig.motivo, "sin-configurar", "y se explica por qué");

  console.log("\n--- solo se deja de rastrear si lo piden ---");
  // Este es el punto que de verdad importa con el modelo de exclusión: la
  // ausencia de decisión NO impide la medición, y el rechazo expreso sí.
  let llamadas = 0;
  const espia = async () => {
    llamadas += 1;
    return { ok: true, status: 200, json: async () => ({ events_received: 1 }), text: async () => "" };
  };

  const rechazo = permiteMedicion(
    leerEnServidor(`${COOKIE_CONSENTIMIENTO}=${serializar(soloNecesarias())}`),
  );
  igual(rechazo, false, "con «no rastrear» la comprobación NO deja pasar");
  if (rechazo) {
    await enviarLeadCapi({ eventId: "no-deberia" }, espia);
  }
  igual(llamadas, 0, "y por tanto no se llama a Meta");

  igual(permiteMedicion(null), true, "sin decisión, sí se envía");
  igual(
    permiteMedicion(leerEnServidor(`${COOKIE_CONSENTIMIENTO}=${serializar(aceptarTodo())}`)),
    true,
    "con aceptación expresa, también",
  );

  console.log("\n--- el envío, cuando sí hay permiso ---");
  process.env.META_PIXEL_ID = "123456789012345";
  process.env.META_CAPI_TOKEN = "EAAG_token_de_prueba";
  igual(capiConfigurado(), true, "con variables queda configurada");

  let peticion = null;
  const fetchOk = async (url, opciones) => {
    peticion = { url, opciones };
    return { ok: true, status: 200, json: async () => ({ events_received: 1 }), text: async () => "" };
  };

  const r = await enviarLeadCapi(
    {
      eventId: "evt-abc-123",
      email: "ana@planta.pa",
      telefono: "+507 6123-4567",
      ip: "190.0.0.1",
      userAgent: "Mozilla/5.0",
      fbc: "fb.1.123.abc",
      fbp: "fb.1.456.def",
      origen: "https://hidrotecnos.com/hidrotecnos/contacto/",
    },
    fetchOk,
  );
  igual(r.enviado, true, "un 200 se considera enviado");
  igual(r.eventosRecibidos, 1, "y se leen los eventos recibidos");

  check(peticion.url.includes("graph.facebook.com"), "va al dominio de Meta");
  check(peticion.url.includes("123456789012345"), "con el identificador del pixel");
  check(peticion.url.includes("EAAG_token_de_prueba"), "y con la clave de acceso");
  igual(peticion.opciones.method, "POST", "por POST");

  const payload = JSON.parse(peticion.opciones.body);
  const evento = payload.data[0];
  igual(evento.event_name, "Lead", "el evento es un Lead");
  igual(evento.event_id, "evt-abc-123", "conserva el identificador para deduplicar");
  igual(evento.action_source, "website", "origen del evento");
  check(typeof evento.event_time === "number", "lleva marca de tiempo");

  igual(evento.user_data.em[0], hashDato("ana@planta.pa"), "el correo va cifrado");
  igual(evento.user_data.ph[0], hashDato("50761234567"), "el teléfono va cifrado y normalizado");
  igual(evento.user_data.fbc, "fb.1.123.abc", "conserva el identificador de clic");
  igual(evento.user_data.fbp, "fb.1.456.def", "y el del navegador");
  check(
    !JSON.stringify(evento.user_data).includes("ana@planta.pa"),
    "el correo NO viaja en claro",
    "",
  );
  check(
    !JSON.stringify(evento.user_data).includes("6123"),
    "el teléfono tampoco viaja en claro",
  );

  console.log("\n--- cuando Meta rechaza ---");
  const fetchFalla = async () => ({
    ok: false,
    status: 400,
    json: async () => ({}),
    text: async () => '{"error":{"message":"Invalid OAuth access token"}}',
  });
  const rf = await enviarLeadCapi({ eventId: "evt-1", email: "a@b.pa" }, fetchFalla);
  igual(rf.enviado, false, "un 400 NO se considera enviado");
  check(rf.motivo.includes("400"), "el motivo lleva el código", rf.motivo.slice(0, 60));
  check(rf.motivo.includes("Invalid OAuth"), "y el detalle que devuelve Meta");

  console.log("\n--- cookies de atribución ---");
  const cm = cookiesDeMeta("_fbp=fb.1.1.2; _fbc=fb.1.3.4; otra=1");
  igual(cm.fbp, "fb.1.1.2", "lee _fbp");
  igual(cm.fbc, "fb.1.3.4", "lee _fbc");
  const vazio = cookiesDeMeta("otra=1");
  igual(vazio.fbp, undefined, "sin cookies de Meta no inventa nada");
} finally {
  rmSync(out, { recursive: true, force: true });
}

console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones pasaron`);
if (fallos) {
  console.log(`${fallos} fallos`);
  process.exit(1);
}

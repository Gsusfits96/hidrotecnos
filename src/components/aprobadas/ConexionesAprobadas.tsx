"use client";

import { useEffect, useRef } from "react";

import { enviarConsulta } from "@/app/actions";
import { track, trackMeta } from "@/lib/tracking";

/**
 * Lo que hace funcionar una página aprobada sin tocar su HTML:
 *
 *  1. Ejecuta los scripts de la página del cliente (pestañas, cuestionario,
 *     calculadoras…), tal cual vienen, después de montar el contenido.
 *  2. Mide los clics en sus botones de WhatsApp, teléfono y correo, igual que
 *     TrackedContact en el resto del sitio (los botones ya traen data-cta).
 *  3. Conecta sus formularios al envío real de consultas. En la maqueta «el
 *     formulario no envía»; aquí va por la misma acción de servidor que el
 *     formulario del sitio, con su antispam y su medición.
 */

const CAMPOS_PROPIOS = new Set(["nombre", "telefono", "email", "mensaje", "empresa", "personas", "website"]);

function rutaDelFormulario(form: HTMLFormElement): string {
  if (form.querySelector('select[name="fuentes"]')) return "mantenimiento";
  const nombre = form.querySelector<HTMLInputElement>('input[name="nombre"]');
  const sufijo = nombre?.id.split("-").pop();
  if (sufijo && ["hogar", "empresa", "mantenimiento", "general"].includes(sufijo)) return sufijo;
  return form.querySelector('input[name="empresa"]') ? "empresa" : "general";
}

/** Texto legible de la etiqueta de un campo, para pasarlo al mensaje. */
function etiquetaDe(form: HTMLFormElement, campo: Element): string {
  const id = campo.getAttribute("id");
  const label = (id && form.querySelector(`label[for="${id}"]`)) || campo.closest("label");
  const texto = label?.querySelector("span:not([aria-hidden])")?.textContent ?? label?.textContent ?? campo.getAttribute("name") ?? "";
  return texto.replace(/\*/g, "").replace(/\s+/g, " ").trim();
}

function conectaFormulario(form: HTMLFormElement, t0: string): () => void {
  const params = new URLSearchParams(window.location.search);

  const aviso = document.createElement("p");
  aviso.setAttribute("role", "alert");
  aviso.className = "aprobado-aviso";
  aviso.hidden = true;
  form.appendChild(aviso);

  // La maqueta de la Home trae campos sin nombre: se les da el del sitio.
  const sinNombre = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input:not([name]), textarea:not([name])");
  sinNombre.forEach((campo) => {
    const t = etiquetaDe(form, campo).toLowerCase();
    if (t.startsWith("nombre")) campo.name = "nombre";
    else if (t.startsWith("teléfono")) campo.name = "telefono";
    else if (t.startsWith("correo")) campo.name = "email";
    else if (campo.tagName === "TEXTAREA") campo.name = "mensaje";
  });
  const ruta = rutaDelFormulario(form);
  for (const campo of form.querySelectorAll<HTMLInputElement>('input[name="nombre"], input[name="telefono"]')) {
    campo.required = true;
    if (campo.name === "telefono") campo.type = "tel";
  }
  const correo = form.querySelector<HTMLInputElement>('input[name="email"]');
  if (correo) correo.type = "email";
  form.querySelectorAll('button[type="button"]').forEach((b) => {
    if (/enviar/i.test(b.textContent ?? "")) b.setAttribute("type", "submit");
  });

  let enviando = false;
  async function alEnviar(event: SubmitEvent) {
    event.preventDefault();
    if (enviando) return;
    if (!form.reportValidity()) return;
    enviando = true;
    aviso.hidden = true;

    const datos = new FormData(form);
    const envio = new FormData();
    const extras: string[] = [];
    for (const [clave, valor] of datos.entries()) {
      if (typeof valor !== "string" || clave === "ruta") continue;
      // El servidor solo guarda "personas" como campo propio en empresa.
      // En hogar debe viajar con el resto de respuestas del formulario.
      if (CAMPOS_PROPIOS.has(clave) && (clave !== "personas" || ruta === "empresa")) {
        envio.set(clave, valor);
      } else if (valor.trim()) {
        const campo = form.querySelector(`[name="${CSS.escape(clave)}"]`);
        const elegido = campo instanceof HTMLSelectElement ? campo.selectedOptions[0]?.textContent ?? valor : valor;
        extras.push(`${campo ? etiquetaDe(form, campo) : clave}: ${elegido}`);
      }
    }
    if (extras.length) {
      const mensaje = String(envio.get("mensaje") ?? "").trim();
      envio.set("mensaje", [...extras, mensaje].filter(Boolean).join("\n"));
    }
    // En la página de servicio el equipo y el motivo vienen dados por la
    // página. El cliente dejó el mensaje libre como campo opcional.
    if (ruta === "mantenimiento" && form.querySelector('select[name="fuentes"]')) {
      envio.set("equipo", "Fuente de agua");
      envio.set("problema", "Consulta de mantenimiento o reparación de fuentes de agua");
    }
    envio.set("ruta", ruta);
    envio.set("t0", t0);
    envio.set("landing", window.location.pathname);
    for (const clave of ["utm_source", "utm_medium", "utm_campaign"]) {
      const v = params.get(clave);
      if (v) envio.set(clave, v);
    }
    if (document.referrer) envio.set("referrer", document.referrer);

    track("formulario_enviado", { ubicacion: `formulario-${ruta}` });
    try {
      // Si todo va bien, la acción redirige a /gracias/ y no vuelve.
      const estado = await enviarConsulta({ estado: "inicial" }, envio);
      const errores = estado.errores ? Object.values(estado.errores).filter(Boolean) : [];
      aviso.textContent = estado.aviso ?? (errores.join(" ") || "No pudimos enviar tu consulta. Escríbenos por WhatsApp.");
      aviso.hidden = false;
      track("formulario_error", { ubicacion: `formulario-${ruta}`, etiqueta: estado.estado });
    } catch (error) {
      // La redirección de Next llega como excepción: hay que dejarla pasar.
      if (error && typeof error === "object" && "digest" in error && String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) {
        throw error;
      }
      aviso.textContent = "No pudimos enviar tu consulta. Escríbenos por WhatsApp.";
      aviso.hidden = false;
    } finally {
      enviando = false;
    }
  }

  const manejador = (e: Event) => void alEnviar(e as SubmitEvent);
  form.addEventListener("submit", manejador);
  return () => {
    form.removeEventListener("submit", manejador);
    aviso.remove();
  };
}

export default function ConexionesAprobadas({
  slug,
  scripts,
  version,
}: {
  slug: string;
  scripts: boolean;
  version: string;
}) {
  const marca = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const raiz = marca.current?.closest<HTMLElement>(`.pa-${slug}`);
    if (!raiz) return;

    // 1. Scripts del cliente.
    let script: HTMLScriptElement | null = null;
    if (scripts) {
      script = document.createElement("script");
      script.src = `/aprobadas/${slug}.js?v=${version}`;
      script.async = false;
      document.body.appendChild(script);
    }

    // 2. Medición de contactos.
    const alPulsar = (event: MouseEvent) => {
      const a = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[data-cta]");
      if (!a || !raiz.contains(a)) return;
      const canal = a.dataset.cta ?? "";
      const ubicacion = a.dataset.ctaLocation ?? slug;
      track("contacto_iniciado", { canal, ubicacion });
      trackMeta("Contact", { content_name: ubicacion });
    };
    raiz.addEventListener("click", alPulsar);

    // 3. Formularios.
    const t0 = String(Date.now());
    const desconecta = [...raiz.querySelectorAll<HTMLFormElement>("form")].map((f) => conectaFormulario(f, t0));

    return () => {
      script?.remove();
      raiz.removeEventListener("click", alPulsar);
      desconecta.forEach((d) => d());
    };
  }, [slug, scripts, version]);

  return <span ref={marca} hidden />;
}

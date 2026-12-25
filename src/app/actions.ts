"use server";

import { randomUUID } from "node:crypto";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { entregar } from "@/lib/lead-delivery";
import { leerEnServidor, permiteMedicion } from "@/lib/consent";
import { capiConfigurado, cookiesDeMeta, enviarLeadCapi } from "@/lib/meta-capi";
import { validarConsulta, type Errores, type Ruta } from "@/lib/leads";
/**
 * Acción de servidor que recibe las consultas del formulario.
 *
 * Aquí ocurren las tres cosas que no pueden ocurrir en el navegador:
 *
 *   1. **Validar otra vez.** La validación del navegador es comodidad; esta es
 *      la que cuenta. Cualquiera puede enviar la petición a mano.
 *   2. **Decidir el ritmo.** Un límite por dirección evita que un bot convierta
 *      el formulario en un generador de correo.
 *   3. **Entregar.** Por Resend, con registro en disco como respaldo.
 *
 * La respuesta nunca dice «error del servidor» sin más: cada estado tiene una
 * salida para quien lo está viendo.
 */

export type EstadoConsulta = {
  estado: "inicial" | "error" | "sin-canal" | "limitado";
  errores?: Errores;
  /** Texto listo para mostrar cuando no procede señalar un campo concreto. */
  aviso?: string;
};

/** Ventana de limitación de ritmo. */
const VENTANA_MS = 10 * 60 * 1000;
const MAX_POR_VENTANA = 5;

/**
 * Registro en memoria de envíos por dirección.
 *
 * Limitación consciente: vive en el proceso, así que con varias instancias
 * cada una lleva su propia cuenta y un reinicio lo vacía. Frena el abuso
 * trivial (que es lo que hay que frenar en un sitio así) y no pretende ser un
 * sistema de cuotas. Si algún día hace falta de verdad, el sitio deja de tener
 * una sola instancia y esto se sustituye por un almacén compartido.
 */
const envios = new Map<string, number[]>();

function excedeElRitmo(ip: string, ahora: number): boolean {
  const previos = (envios.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
  previos.push(ahora);
  envios.set(ip, previos);

  // Poda ocasional para que el mapa no crezca sin límite.
  if (envios.size > 5000) {
    for (const [clave, marcas] of envios) {
      if (marcas.every((t) => ahora - t >= VENTANA_MS)) envios.delete(clave);
    }
  }

  return previos.length > MAX_POR_VENTANA;
}

async function direccionDelCliente(): Promise<string> {
  const h = await headers();
  const reenviada = h.get("x-forwarded-for");
  if (reenviada) return reenviada.split(",")[0].trim();
  return h.get("x-real-ip") ?? "desconocida";
}

const RUTAS: Ruta[] = ["hogar", "empresa", "mantenimiento", "general"];

function rutaValida(v: FormDataEntryValue | null): Ruta {
  const s = typeof v === "string" ? v : "general";
  return (RUTAS as string[]).includes(s) ? (s as Ruta) : "general";
}

export async function enviarConsulta(
  _estadoPrevio: EstadoConsulta,
  formData: FormData,
): Promise<EstadoConsulta> {
  const ruta = rutaValida(formData.get("ruta"));
  const ahora = Date.now();

  const crudo: Record<string, unknown> = {};
  for (const [clave, valor] of formData.entries()) {
    if (typeof valor === "string") crudo[clave] = valor;
  }

  const validacion = validarConsulta(crudo, ruta, ahora);

  if (!validacion.ok) {
    // Si el fallo es de antispam no se señala ningún campo: no hay un campo que
    // corregir, y decir exactamente qué se detectó ayuda a quien está probando
    // el límite.
    if (validacion.errores.antispam) {
      return {
        estado: "error",
        aviso:
          "No hemos podido procesar el envío. Si eres una persona, escríbenos por WhatsApp y te atendemos igual.",
      };
    }
    return { estado: "error", errores: validacion.errores };
  }

  const ip = await direccionDelCliente();
  if (excedeElRitmo(ip, ahora)) {
    return {
      estado: "limitado",
      aviso:
        "Hemos recibido varias consultas seguidas desde tu conexión. Espera unos minutos o escríbenos por WhatsApp.",
    };
  }

  const resultado = await entregar(validacion.consulta);

  if (resultado.sinCanal) {
    return {
      estado: "sin-canal",
      aviso:
        "El formulario todavía no tiene un buzón configurado, así que tu mensaje no se ha guardado. Escríbenos por WhatsApp o llámanos y te atendemos ahora mismo.",
    };
  }

  if (!resultado.ok) {
    return {
      estado: "error",
      aviso:
        "No pudimos registrar tu consulta. Vuelve a intentarlo en un momento o escríbenos por WhatsApp.",
    };
  }

  // --- medición -------------------------------------------------------------
  //
  // El consentimiento se lee de la cookie en el servidor, no del formulario. Si
  // viniera del cuerpo del formulario, cualquiera podría desactivarlo (o
  // activarlo) enviando un campo de más, y la garantía no valdría nada.
  //
  // Con el modelo de exclusión, la ausencia de cookie permite el envío: solo se
  // omite si el visitante pulsó «No rastrear».
  //
  // El identificador de evento se genera siempre, aunque no se envíe: es el
  // mismo que usará el navegador, y es lo que permite a Meta contar una sola
  // conversión en vez de dos.
  const eventId = randomUUID();

  const h = await headers();
  const consentimiento = leerEnServidor(h.get("cookie"));

  if (permiteMedicion(consentimiento) && capiConfigurado()) {
    const { fbc, fbp } = cookiesDeMeta(h.get("cookie"));
    const envio = await enviarLeadCapi({
      eventId,
      email: validacion.consulta.email,
      telefono: validacion.consulta.telefono,
      ip: await direccionDelCliente(),
      userAgent: h.get("user-agent") ?? undefined,
      fbc,
      fbp,
      origen: `${process.env.SITIO_URL ?? "https://hidrotecnos.com"}/hidrotecnos/contacto/`,
    });

    if (!envio.enviado) {
      // No se interrumpe la consulta por esto: el mensaje ya está entregado.
      // Solo se deja constancia, porque una medición que falla en silencio se
      // convierte en informes que nadie entiende.
      console.error("[medicion] la API de conversiones falló:", envio.motivo);
    }
  }

  // La confirmación es una página propia, con su propio contenido y sus canales
  // de contacto, no un mensaje que desaparece al recargar. El identificador va
  // en la URL para que el Pixel cuente la misma conversión que el servidor.
  redirect(`/gracias/?e=${eventId}`);
}

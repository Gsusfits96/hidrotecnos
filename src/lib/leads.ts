// Import relativo y no con el alias «@/»: este módulo tiene que poder
// compilarse solo, sin el resto del proyecto, porque así es como se prueba. Con
// el alias, el compilador de las pruebas no lo encuentra y deja de ser probable
// de forma aislada.
import { PRUEBA_EN_TEXTO } from "./site";

/**
 * Validación de las consultas que llegan por formulario.
 *
 * Es lógica pura, sin acceso a red ni al DOM, por dos razones: se puede probar
 * con valores conocidos, y el servidor puede volver a ejecutarla. La validación
 * del navegador se puede saltar con dos clics; la del servidor no. Aquí vive la
 * única versión, y el cliente usa la misma para dar respuesta inmediata.
 *
 * Criterio de campos: solo lo necesario para poder responder bien. El sitio
 * actual pide nombre, correo, WhatsApp y un mensaje libre para cualquier
 * consulta, y no distingue si alguien es un particular o una planta industrial.
 * Eso obliga a una llamada de ida y vuelta antes de poder contestar nada útil.
 */

export type Ruta = "hogar" | "empresa" | "mantenimiento" | "general";

export type Atribucion = {
  /** De dónde llegó la visita. */
  origen?: string;
  medio?: string;
  campana?: string;
  referente?: string;
  /** Primera página que vio en el sitio. */
  paginaDeEntrada?: string;
};

export type Consulta = {
  ruta: Ruta;
  nombre: string;
  telefono: string;
  email?: string;
  /** Solo ruta «empresa». */
  empresa?: string;
  /** Solo ruta «empresa»: cuántas personas usarán el equipo. */
  personas?: number;
  /** Solo ruta «mantenimiento»: marca y modelo del equipo. */
  equipo?: string;
  /** Solo ruta «mantenimiento»: qué está fallando. */
  problema?: string;
  /** Solo ruta «hogar»: tipo de espacio. */
  espacio?: string;
  mensaje?: string;
  atribucion: Atribucion;
};

export type Errores = Partial<Record<keyof Consulta | "formulario" | "antispam", string>>;

export type ResultadoValidacion =
  | { ok: true; consulta: Consulta }
  | { ok: false; errores: Errores };

/** Longitudes y patrones, en un solo sitio para que no se desincronicen. */
export const LIMITES = {
  nombreMin: 2,
  nombreMax: 80,
  mensajeMax: 1200,
  telefonoDigitosMin: 7,
  telefonoDigitosMax: 15,
  personasMax: 10000,
} as const;

/** Cuántos segundos como mínimo entre que se pinta el formulario y se envía. */
export const SEGUNDOS_MINIMOS = 3;

const soloDigitos = (v: string): string => v.replace(/\D/g, "");

const esEmailPlausible = (v: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

function limpiar(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

export function validarConsulta(
  raw: Record<string, unknown>,
  ruta: Ruta,
  ahora: number = Date.now(),
): ResultadoValidacion {
  const errores: Errores = {};

  const nombre = limpiar(raw.nombre, LIMITES.nombreMax);
  const telefonoBruto = limpiar(raw.telefono, 32);
  const telefono = soloDigitos(telefonoBruto);
  const email = limpiar(raw.email, 160);
  const mensaje = limpiar(raw.mensaje, LIMITES.mensajeMax);

  // --- antispam ------------------------------------------------------------
  // Campo trampa: invisible para una persona, irresistible para un robot que
  // rellena todos los campos del formulario.
  const trampa = limpiar(raw.website, 100);
  if (trampa !== "") {
    errores.antispam = "No hemos podido procesar el envío.";
  }

  // Un envío instantáneo es un envío automático: nadie lee y escribe en un
  // segundo. Se comparan sellos de tiempo, no se confía en el del navegador.
  const t0 = Number(raw.t0);
  if (Number.isFinite(t0) && t0 > 0) {
    const transcurrido = (ahora - t0) / 1000;
    if (transcurrido >= 0 && transcurrido < SEGUNDOS_MINIMOS) {
      errores.antispam = "No hemos podido procesar el envío.";
    }
  }

  // --- campos comunes ------------------------------------------------------
  if (nombre.length < LIMITES.nombreMin) {
    errores.nombre = "Escribe tu nombre para que sepamos con quién hablamos.";
  }

  if (telefono.length < LIMITES.telefonoDigitosMin) {
    errores.telefono = "Necesitamos un número para devolverte la llamada.";
  } else if (telefono.length > LIMITES.telefonoDigitosMax) {
    errores.telefono = "Ese número parece tener demasiados dígitos.";
  }

  if (email !== "" && !esEmailPlausible(email)) {
    errores.email = "Revisa el correo: parece que falta algo.";
  }

  // --- campos por ruta -----------------------------------------------------
  const base: Partial<Consulta> = {
    ruta,
    nombre,
    telefono: telefonoBruto,
  };
  if (email !== "") base.email = email;
  if (mensaje !== "") base.mensaje = mensaje;

  if (ruta === "empresa") {
    const empresa = limpiar(raw.empresa, 120);
    if (empresa.length < 2) {
      errores.empresa = "Dinos el nombre de la empresa.";
    } else {
      base.empresa = empresa;
    }

    const personasBruto = limpiar(raw.personas, 12);
    if (personasBruto !== "") {
      const personas = Number(personasBruto);
      if (!Number.isFinite(personas) || personas <= 0) {
        errores.personas = "Indica cuántas personas, en número.";
      } else if (personas > LIMITES.personasMax) {
        errores.personas = "Esa cifra parece demasiado alta. Escríbenos y lo vemos juntos.";
      } else {
        base.personas = personas;
      }
    }
  }

  if (ruta === "mantenimiento") {
    const equipo = limpiar(raw.equipo, 120);
    const problema = limpiar(raw.problema, LIMITES.mensajeMax);
    if (equipo.length < 2) {
      errores.equipo = "Dinos qué equipo es, aunque sea la marca.";
    } else {
      base.equipo = equipo;
    }
    if (problema.length < 5) {
      errores.problema = "Cuéntanos brevemente qué está pasando.";
    } else {
      base.problema = problema;
    }
  }

  if (ruta === "hogar") {
    const espacio = limpiar(raw.espacio, 60);
    if (espacio !== "") base.espacio = espacio;
  }

  if (Object.keys(errores).length > 0) {
    return { ok: false, errores };
  }

  return {
    ok: true,
    consulta: {
      ...(base as Consulta),
      atribucion: leerAtribucion(raw),
    },
  };
}

function leerAtribucion(raw: Record<string, unknown>): Atribucion {
  const a: Atribucion = {};
  const campos: [keyof Atribucion, string][] = [
    ["origen", "utm_source"],
    ["medio", "utm_medium"],
    ["campana", "utm_campaign"],
    ["referente", "referrer"],
    ["paginaDeEntrada", "landing"],
  ];
  for (const [clave, campo] of campos) {
    const v = limpiar(raw[campo], 200);
    if (v !== "") a[clave] = v;
  }
  return a;
}

/**
 * Qué formulario le corresponde a una página.
 *
 * Se deduce de la ruta y no del grupo temático, por una razón concreta: las
 * páginas heredadas de WordPress no tienen grupo asignado (solo lo tienen los
 * artículos), así que derivarlo del grupo dejaba a /soluciones/hogar/ con el
 * formulario genérico en vez del suyo.
 *
 * La ruta, en cambio, es la misma para artículos y páginas, y es la que ve
 * quien navega: quien está en /servicio/ está pidiendo mantenimiento, sin
 * tener que elegirlo en un menú.
 */
export function rutaParaContenido(path: string): Ruta {
  const partes = path.split("/").filter(Boolean);
  const seccion = partes[0] ?? "";
  const subseccion = partes[1] ?? "";

  switch (seccion) {
    case "servicio":
      return "mantenimiento";
    case "soluciones":
      // Hogar es la única solución doméstica; oficina y alto tráfico son
      // espacios con varias personas, y ahí el formulario de empresa recoge el
      // dato que de verdad hace falta: cuántas son.
      return subseccion === "hogar" ? "hogar" : "empresa";
    case "equipos":
    case "planes":
      return "empresa";
    default:
      return "general";
  }
}

/** Encabezado e introducción del bloque de contacto, según la ruta. */
export const TEXTOS_DE_RUTA: Record<
  Ruta,
  { titulo: string; introduccion: string; boton: string }
> = {
  hogar: {
    titulo: "¿Lo quieres para tu casa?",
    introduccion:
      `Dinos cómo es tu espacio y te proponemos el equipo. La prueba de ${PRUEBA_EN_TEXTO} no tiene compromiso ni costo de instalación.`,
    boton: "Solicitar la prueba",
  },
  empresa: {
    titulo: "¿Es para tu empresa?",
    introduccion:
      "Con el número de personas podemos decirte qué equipo y qué plan encajan, sin una primera llamada de tanteo.",
    boton: "Pedir propuesta",
  },
  mantenimiento: {
    titulo: "¿Tienes una avería o toca mantenimiento?",
    introduccion:
      "Cuéntanos qué equipo y qué está pasando. Si el equipo está en un plan, el mantenimiento y la reparación van incluidos.",
    boton: "Solicitar servicio técnico",
  },
  general: {
    titulo: "Habla con un asesor",
    introduccion:
      "Cuéntanos qué necesitas y te respondemos. Si lo prefieres, escríbenos por WhatsApp y te atendemos al momento.",
    boton: "Enviar consulta",
  },
};

/** Texto legible de la consulta, para el correo y para el registro en disco. */
export function consultaEnTexto(c: Consulta): string {
  const lineas: string[] = [
    `Ruta: ${c.ruta}`,
    `Nombre: ${c.nombre}`,
    `Teléfono: ${c.telefono}`,
  ];
  if (c.email) lineas.push(`Correo: ${c.email}`);
  if (c.empresa) lineas.push(`Empresa: ${c.empresa}`);
  if (c.personas) lineas.push(`Personas: ${c.personas}`);
  if (c.equipo) lineas.push(`Equipo: ${c.equipo}`);
  if (c.problema) lineas.push(`Problema: ${c.problema}`);
  if (c.espacio) lineas.push(`Espacio: ${c.espacio}`);
  if (c.mensaje) lineas.push(`Mensaje: ${c.mensaje}`);

  const a = c.atribucion;
  const origen = [
    a.origen && `origen=${a.origen}`,
    a.medio && `medio=${a.medio}`,
    a.campana && `campaña=${a.campana}`,
    a.referente && `referente=${a.referente}`,
    a.paginaDeEntrada && `entrada=${a.paginaDeEntrada}`,
  ].filter(Boolean);

  lineas.push(origen.length ? `Atribución: ${origen.join(" · ")}` : "Atribución: directa");
  return lineas.join("\n");
}

/** Asunto del correo, distinto por ruta para poder filtrarlo. */
export function asuntoDe(c: Consulta): string {
  const etiqueta: Record<Ruta, string> = {
    hogar: "Hogar",
    empresa: "Empresa",
    mantenimiento: "Mantenimiento",
    general: "Consulta",
  };
  const quien = c.empresa ?? c.nombre;
  return `[${etiqueta[c.ruta]}] ${quien} · ${c.telefono}`;
}

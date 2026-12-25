/** Cálculos puros para la comparación de planes y el consumo de agua. */

// ---------------------------------------------------------------------------
// Comparación: garrafones frente a purificador conectado a la red
// ---------------------------------------------------------------------------

export type EntradaGarrafon = {
  /** Garrafones que se compran al mes. */
  garrafonesPorMes: number;
  /** Precio de cada garrafón, en la moneda local. */
  precioGarrafon: number;
  /** Cargo por entrega, si lo hay, al mes. */
  costoEntregaMensual: number;
  /** Una cuota nula permite calcular el consumo sin comparar importes. */
  cuotaPlanMensual: number | null;
  /** Costo de instalación del equipo, si lo hubiera. */
  costoInstalacion: number;
  /** Horizonte de comparación, en meses. */
  meses: number;
};

export type ResultadoGarrafon = {
  /** Costo mensual de seguir con garrafones. */
  costoMensualGarrafones: number;
  /** Costo mensual del plan, con la instalación repartida en el horizonte. */
  costoMensualPurificador: number | null;
  /** Ahorro mensual. Negativo significa que el plan cuesta más. */
  ahorroMensual: number | null;
  ahorroEnHorizonte: number | null;
  /** Punto de equilibrio en meses: cuándo se recupera la instalación. */
  mesesHastaEquilibrio: number | null;
  /** Litros que representan esos garrafones, a 19 litros cada uno. */
  litrosPorMes: number;
  /** Pasos del cálculo, en texto, para mostrarlos tal cual. */
  metodo: string[];
};

/** Volumen estándar de un garrafón de agua en Panamá. */
export const LITROS_POR_GARRAFON = 19;

export function calcularGarrafonVsPurificador(e: EntradaGarrafon): ResultadoGarrafon {
  const garrafones = Math.max(0, e.garrafonesPorMes);
  const precio = Math.max(0, e.precioGarrafon);
  const entrega = Math.max(0, e.costoEntregaMensual);
  const instalacion = Math.max(0, e.costoInstalacion);
  const meses = Math.max(1, e.meses);

  const costoMensualGarrafones = garrafones * precio + entrega;
  const litrosPorMes = garrafones * LITROS_POR_GARRAFON;

  const metodo: string[] = [
    `Costo mensual con garrafones = (garrafones × precio) + entrega`,
    `= (${garrafones} × ${formato(precio)}) + ${formato(entrega)} = ${formato(costoMensualGarrafones)}`,
  ];

  let costoMensualPurificador: number | null = null;
  let ahorroMensual: number | null = null;
  let ahorroEnHorizonte: number | null = null;
  let mesesHastaEquilibrio: number | null = null;

  if (e.cuotaPlanMensual !== null && e.cuotaPlanMensual >= 0) {
    const cuota = e.cuotaPlanMensual;
    costoMensualPurificador = cuota + instalacion / meses;
    ahorroMensual = costoMensualGarrafones - costoMensualPurificador;
    ahorroEnHorizonte = ahorroMensual * meses;

    metodo.push(
      `Costo mensual del plan = cuota + (instalación ÷ meses)`,
      `= ${formato(cuota)} + (${formato(instalacion)} ÷ ${meses}) = ${formato(costoMensualPurificador)}`,
      `Ahorro mensual = ${formato(costoMensualGarrafones)} − ${formato(costoMensualPurificador)} = ${formato(ahorroMensual)}`,
      `Ahorro en ${meses} meses = ${formato(ahorroMensual)} × ${meses} = ${formato(ahorroEnHorizonte)}`,
    );

    if (instalacion > 0 && ahorroMensual > 0) {
      mesesHastaEquilibrio = instalacion / ahorroMensual;
      metodo.push(
        `Meses hasta recuperar la instalación = ${formato(instalacion)} ÷ ${formato(ahorroMensual)} = ${formato(mesesHastaEquilibrio)}`,
      );
    } else if (instalacion === 0) {
      mesesHastaEquilibrio = 0;
      metodo.push("Sin costo de instalación, el ahorro empieza el primer mes.");
    }
  } else {
    metodo.push(
      "Falta la cuota mensual del plan. No publicamos una tarifa que el cliente",
      "no haya confirmado, así que la comparación se completa cuando la tengamos.",
    );
  }

  return {
    costoMensualGarrafones,
    costoMensualPurificador,
    ahorroMensual,
    ahorroEnHorizonte,
    mesesHastaEquilibrio,
    litrosPorMes,
    metodo,
  };
}

// ---------------------------------------------------------------------------
// Dimensionar la capacidad para una oficina o un espacio de alto tráfico
// ---------------------------------------------------------------------------

export type EntradaCapacidad = {
  personas: number;
  /** Litros que consume una persona al día en el espacio. */
  litrosPorPersonaDia: number;
  /** Horas en que se concentra el consumo (cambio de turno, recreo). */
  horasDeMayorDemanda: number;
  /** Proporción del consumo diario que ocurre en esa franja. */
  fraccionEnLaFranja: number;
};

export type ResultadoCapacidad = {
  litrosPorDia: number;
  litrosEnLaFranja: number;
  litrosPorHoraEnLaFranja: number;
  /** Capacidad de almacenamiento sugerida, con un margen de seguridad del 25%. */
  capacidadSugeridaLitros: number;
  metodo: string[];
};

/** Margen sobre el consumo de la hora punta, para no quedarse corto. */
export const MARGEN_SEGURIDAD = 0.25;

export function calcularCapacidad(e: EntradaCapacidad): ResultadoCapacidad {
  const personas = Math.max(0, e.personas);
  const litrosPersona = Math.max(0, e.litrosPorPersonaDia);
  const horas = Math.max(0.25, e.horasDeMayorDemanda);
  const fraccion = Math.min(1, Math.max(0, e.fraccionEnLaFranja));

  const litrosPorDia = personas * litrosPersona;
  const litrosEnLaFranja = litrosPorDia * fraccion;
  const litrosPorHoraEnLaFranja = litrosEnLaFranja / horas;
  const capacidadSugeridaLitros = litrosEnLaFranja * (1 + MARGEN_SEGURIDAD);

  return {
    litrosPorDia,
    litrosEnLaFranja,
    litrosPorHoraEnLaFranja,
    capacidadSugeridaLitros,
    metodo: [
      "Consumo diario = personas × litros por persona al día",
      `= ${personas} × ${litrosPersona} = ${formato(litrosPorDia)} litros`,
      `Consumo en la franja de mayor demanda = diario × ${formato(fraccion)} = ${formato(litrosEnLaFranja)} litros`,
      `Ritmo en esa franja = ${formato(litrosEnLaFranja)} ÷ ${formato(horas)} horas = ${formato(litrosPorHoraEnLaFranja)} litros por hora`,
      `Capacidad sugerida = ${formato(litrosEnLaFranja)} × ${1 + MARGEN_SEGURIDAD} (margen del ${MARGEN_SEGURIDAD * 100}%) = ${formato(capacidadSugeridaLitros)} litros`,
    ],
  };
}

/** Formato corto y estable, para poder mostrarlo dentro de las fórmulas. */
function formato(n: number): string {
  if (!Number.isFinite(n)) return "Sin dato";
  return n.toLocaleString("es-PA", { maximumFractionDigits: 2 });
}

/**
 * Rangos orientativos del número de personas que atiende cada tipo de espacio.
 * Se usan solo para redactar la recomendación en lenguaje llano.
 */
export function describirEspacio(capacidadSugeridaLitros: number): {
  etiqueta: string;
  detalle: string;
} {
  if (capacidadSugeridaLitros < 15) {
    return {
      etiqueta: "Equipo de mostrador",
      detalle:
        "Un consumo por debajo de 15 litros en la franja de mayor demanda es un perfil doméstico o de oficina muy pequeña.",
    };
  }
  if (capacidadSugeridaLitros < 40) {
    return {
      etiqueta: "Equipo de piso o de mostrador de mayor capacidad",
      detalle:
        "Entre 15 y 40 litros en la franja punta es el rango típico de una oficina mediana.",
    };
  }
  return {
    etiqueta: "Fuente de alto tráfico",
    detalle:
      "Por encima de 40 litros en la franja punta conviene un equipo pensado para suministro continuo, con recuperación rápida.",
  };
}

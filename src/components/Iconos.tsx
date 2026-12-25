import type { ReactNode } from "react";

/**
 * Iconos del sitio, en un solo sitio.
 *
 * Por qué SVG en línea y no una librería: cada icono pesa menos de 400 bytes y
 * se sirve dentro del HTML, así que no hay petición adicional ni dependencia
 * que actualizar. Y por qué un solo archivo: con diez grupos y cinco pasos de
 * servicio repartidos por las páginas, diez copias del mismo trazo acaban
 * teniendo diez grosores distintos.
 *
 * Todos comparten la misma rejilla (24×24), el mismo grosor (1.7) y el mismo
 * remate redondeado. El color sale de `currentColor`, así que el icono toma el
 * color del texto que lo acompaña y no hay que declararlo dos veces.
 *
 * Son decorativos por defecto: llevan `aria-hidden`. El nombre accesible lo
 * pone el texto que va al lado, nunca el dibujo.
 */
const TRAZOS = {
  gota: (
    <path d="M12 3.5c3.4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2.6-6 6-10Z" />
  ),
  escudo: (
    <>
      <path d="M12 3.2 19 6v5.4c0 4.3-2.9 7.6-7 9.4-4.1-1.8-7-5.1-7-9.4V6l7-2.8Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  reloj: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 7.6V12l3 1.8" />
    </>
  ),
  llave: (
    <>
      <circle cx="8.2" cy="15.8" r="3.4" />
      <path d="m10.7 13.3 8-8M16.4 7.6l1.9 1.9M14.2 9.8l1.9 1.9" />
    </>
  ),
  telefono: (
    <path d="M6.6 3.5l3 3-1.8 2.2a15 15 0 0 0 7.5 7.5l2.2-1.8 3 3-1.2 2.3c-.7 1.3-2.2 1.9-3.6 1.5C9.8 19.6 4.4 14.2 2.8 7.3c-.4-1.4.2-2.9 1.5-3.6l2.3-1.2Z" />
  ),
  correo: (
    <>
      <rect x="3.4" y="5.6" width="17.2" height="12.8" rx="2.4" />
      <path d="m4.6 7.4 7.4 5.2 7.4-5.2" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3.8 20l1.2-4.1A8.2 8.2 0 1 1 20.2 11.7Z" />
      <path d="M9.1 8.6c.5 2.4 2.1 4 4.5 4.6" />
    </>
  ),
  mapa: (
    <>
      <path d="M12 21c3.8-4.2 5.8-7.4 5.8-10A5.8 5.8 0 0 0 6.2 11c0 2.6 2 5.8 5.8 10Z" />
      <circle cx="12" cy="10.8" r="2.1" />
    </>
  ),
  equipo: (
    <>
      <circle cx="9.2" cy="8.4" r="3.1" />
      <path d="M3.6 19.4c0-3 2.5-5.4 5.6-5.4s5.6 2.4 5.6 5.4" />
      <path d="M16 5.5a3 3 0 0 1 0 5.9M17.2 14.3c1.9.5 3.2 2.2 3.2 4.3" />
    </>
  ),
  documento: (
    <>
      <path d="M14 3.6H7.4A2 2 0 0 0 5.4 5.6v12.8a2 2 0 0 0 2 2h9.2a2 2 0 0 0 2-2V8.4L14 3.6Z" />
      <path d="M13.8 3.8v4.4h4.4M8.6 12.4h6.8M8.6 16h4.6" />
    </>
  ),
  filtro: (
    <>
      <path d="M3.8 5.4h16.4l-6.4 7v6.4l-3.6 1.8v-8.2l-6.4-7Z" />
    </>
  ),
  estrella: (
    <path d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8L12 3.8Z" />
  ),
  agua: (
    <>
      <path d="M4 13.2c1.4-1.2 2.8-1.2 4.2 0s2.8 1.2 4.2 0 2.8-1.2 4.2 0 2.8 1.2 4.2 0" />
      <path d="M4 17.8c1.4-1.2 2.8-1.2 4.2 0s2.8 1.2 4.2 0 2.8-1.2 4.2 0 2.8 1.2 4.2 0" />
      <path d="M12 3.6c1.9 2.2 3.4 3.9 3.4 5.6a3.4 3.4 0 0 1-6.8 0c0-1.7 1.5-3.4 3.4-5.6Z" />
    </>
  ),
  /* Los cinco espacios de la fuente, para la sección «para quién es». */
  oficina: (
    <>
      <rect x="3.4" y="8" width="17.2" height="11.4" rx="2" />
      <path d="M9 8V5.8A2.2 2.2 0 0 1 11.2 3.6h1.6A2.2 2.2 0 0 1 15 5.8V8M3.4 13h17.2" />
    </>
  ),
  escuela: (
    <>
      <path d="m12 4.6 9 4.4-9 4.4-9-4.4 9-4.4Z" />
      <path d="M6.6 11.2v4.6c0 1.2 2.4 2.4 5.4 2.4s5.4-1.2 5.4-2.4v-4.6M21 9v5.4" />
    </>
  ),
  gimnasio: (
    <>
      <path d="M6.8 8.4v7.2M17.2 8.4v7.2M2.8 12h4M17.2 12h4" />
      <rect x="6.2" y="9.6" width="3.2" height="4.8" rx="1.2" />
      <rect x="14.6" y="9.6" width="3.2" height="4.8" rx="1.2" />
    </>
  ),
  bodega: (
    <>
      <path d="M4 8.4 12 4l8 4.4v8.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 16.6V8.4Z" />
      <path d="M4 9.4h16M10 9.4v9M14 9.4v9" />
    </>
  ),
  edificio: (
    <>
      <rect x="4.4" y="4.6" width="15.2" height="16.6" rx="1.6" />
      <path d="M9 4.6V2.8M15 4.6V2.8M8 9.4h2.2M8 13.6h2.2M8 17.8h2.2M13.8 9.4H16M13.8 13.6H16M13.8 17.8H16" />
    </>
  ),
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({
  nombre,
  className = "h-5 w-5",
}: {
  nombre: NombreIcono;
  /** Clases del tamaño. Por defecto 20 px, que es el de una línea de texto. */
  className?: string;
}): ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {TRAZOS[nombre]}
    </svg>
  );
}

/**
 * Icono en un círculo tenue. Es el gesto que se repite en las listas: el dibujo
 * a la izquierda, el texto a la derecha, y el círculo solo para que el icono no
 * quede suelto en el aire.
 */
export function IconoEnCirculo({
  nombre,
  className = "",
}: {
  nombre: NombreIcono;
  className?: string;
}) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-deep ${className}`}
    >
      <Icono nombre={nombre} className="h-5 w-5" />
    </span>
  );
}

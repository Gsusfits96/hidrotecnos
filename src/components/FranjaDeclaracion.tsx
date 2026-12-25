import Image from "next/image";

import { AZUL_LEGIBLE } from "@/components/Encabezado";

/**
 * Franja de declaración: foto a sangre completa con la pregunta del hub.
 *
 * Es el momento editorial que separa una página de un documento. La home lo
 * tiene en la cita gigante y en la banda azul; los hubs vivían todos dentro
 * del contenedor del 90% y por eso se sentían monótonos: una pila de tarjetas
 * sobre blanco. Aquí la foto del cliente ocupa todo el ancho de la ventana,
 * lavada al 88% para que la marca siga siendo clara (nada de fondos oscuros),
 * y encima va la pregunta del hub a tamaño de titular.
 *
 * La declaración es el texto del propio grupo (`answers`), no hay nada
 * inventado: es la pregunta que el hub responde, dicha en grande a mitad de
 * página. Una por página, nunca más: dos franjas iguales dejan de ser un
 * momento.
 */
export default function FranjaDeclaracion({
  foto,
  antetitulo,
  declaracion,
}: {
  foto: { src: string; width: number; height: number };
  antetitulo: string;
  declaracion: string;
}) {
  return (
    <section
      data-seccion
      className="relative isolate overflow-hidden py-16 md:py-24"
    >
      {/* La foto lavada. `alt=""`: la información la lleva el texto, la foto es
          atmósfera. */}
      <Image
        src={foto.src}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-white/[0.88]" />

      <div className="container-page text-center">
        <p
          className="text-sm font-bold uppercase tracking-[1.5px]"
          style={{ color: AZUL_LEGIBLE }}
        >
          {antetitulo}
        </p>
        <p className="mx-auto mt-4 max-w-[30ch] text-[clamp(1.6rem,3vw,2.6rem)] font-black leading-[1.15] tracking-[-0.02em] text-brand-deep">
          {declaracion}
        </p>
      </div>
    </section>
  );
}

import Image from "next/image";

import { etapas } from "@/lib/etapas";

export default function RejillaEtapas() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {etapas.map((etapa) => (
        <article key={etapa.numero} className="flex flex-col gap-2.5">
          <div className="flex h-[300px] items-center justify-center overflow-hidden rounded-[18px] border border-line bg-white">
            <Image
              src={etapa.imagen.src}
              alt={etapa.imagen.alt}
              width={etapa.imagen.width}
              height={etapa.imagen.height}
              className="h-[280px] w-auto object-contain"
            />
          </div>

          <span
            className="w-fit rounded px-2.5 py-[3px] text-xs font-bold"
            style={{ background: etapa.color.fondo, color: etapa.color.texto }}
          >
            ETAPA {etapa.numero}
          </span>

          <h3 className="text-[19px] font-black leading-snug text-brand-deep">{etapa.nombre}</h3>

          <span className="text-[13px] font-bold text-ink-muted">
            {etapa.especificacion}
          </span>

          <p className="text-[15px] leading-relaxed text-ink">{etapa.retiene}</p>

          <p className="mt-1 border-t border-line pt-2 text-[13px] leading-relaxed text-ink-muted">
            {etapa.porque}
          </p>
        </article>
      ))}
    </div>
  );
}

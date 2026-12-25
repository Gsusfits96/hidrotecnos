import Image from "next/image";

import {
  AZUL_LEGIBLE,
  BORDE,
  Encabezado,
  PROFUNDO,
  TEXTO,
} from "@/components/Encabezado";
import { direccion, tecnicos, bloqueSuelto, type Persona } from "@/lib/equipo";

function Tarjeta({
  persona,
  conBio,
  className = "",
}: {
  persona: Persona;
  conBio: boolean;
  /** Ancho desde fuera, para poder centrar filas incompletas. */
  className?: string;
}) {
  return (
    <li
      className={`group flex flex-col overflow-hidden rounded-[20px] border bg-white ${className}`}
      style={{ borderColor: BORDE }}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-alt">
        <Image
          src={persona.foto.src}
          alt={persona.foto.alt}
          width={persona.foto.width}
          height={persona.foto.height}
          sizes="(max-width: 1024px) 45vw, 300px"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col items-center gap-2 p-5 text-center">
        {/*
          Título y descripción, como par tipográfico.

          El nombre es el título: 19 px, negro de marca, peso 900. El cargo es
          la descripción: mismo azul de la jerarquía del cliente, pero en caja
          normal, peso 400 y sin versalitas. Antes el cargo iba en mayúsculas
          diminutas con tracking, que se lee como una etiqueta técnica, no como
          lo que es: la descripción de la persona.
        */}
        <p className="text-[19px] font-black leading-tight" style={{ color: PROFUNDO }}>
          {persona.nombre}
        </p>
        <p
          className="text-[15px] font-normal leading-snug"
          style={{ color: AZUL_LEGIBLE }}
        >
          {persona.cargo}
        </p>
        {conBio && persona.bio && (
          <p className="text-[14px] font-light leading-relaxed" style={{ color: TEXTO }}>
            {persona.bio}
          </p>
        )}
      </div>
    </li>
  );
}

type Props = {
  /** Versión del hub: retratos con nombre y cargo, sin presentaciones. */
  compacto?: boolean;
};

export default function EquipoHumano({ compacto = false }: Props) {
  if (compacto) {
    return (
      <div className="mt-6">
        <p
          className="text-[0.68rem] font-bold uppercase tracking-[0.26em]"
          style={{ color: AZUL_LEGIBLE }}
        >
          Dirección y administración
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-10">
          {direccion.map((persona) => (
            <Tarjeta key={persona.foto.src} persona={persona} conBio={false} />
          ))}
        </ul>

        {/* Los técnicos, también aquí. La sección de Hidrotecnos es donde
            alguien decide si contrata, y quien entra en su casa o su oficina es
            esta gente: dejarlos solo en la página interior los convierte en
            letra pequeña. */}
        <p
          className="mt-8 text-[0.68rem] font-bold uppercase tracking-[0.26em]"
          style={{ color: AZUL_LEGIBLE }}
        >
          Técnicos
        </p>
        {/* Flex y no rejilla: cinco técnicos en tres columnas dejaban la
            última fila con dos fichas arrimadas a la izquierda, y la sección
            se leía torcida. Con flex centrado, una fila incompleta queda en el
            centro, que es como se cierra un equipo. */}
        <ul className="mt-6 flex flex-wrap justify-center gap-4">
          {tecnicos.map((persona) => (
            <li
              key={persona.foto.src}
              className="group w-[calc(50%-8px)] sm:w-[calc(33.333%-11px)] lg:w-[calc(20%-13px)]"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-surface-alt">
                <Image
                  src={persona.foto.src}
                  alt={persona.foto.alt}
                  width={persona.foto.width}
                  height={persona.foto.height}
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 210px"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-3 text-[15px] font-black leading-tight" style={{ color: PROFUNDO }}>
                {persona.nombre}
              </p>
              <p
                className="mt-1 text-[13px] font-normal leading-snug"
                style={{ color: AZUL_LEGIBLE }}
              >
                {persona.cargo}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm">
          <a
            href="/hidrotecnos/equipo/"
            className="link-inline toque-lista font-bold"
          >
            Ver el equipo completo y cómo se revisa el contenido
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <Encabezado
        antetitulo="DIRECCIÓN Y ADMINISTRACIÓN"
        titulo="Quiénes responden"
        entrada="Estas son las personas que atienden la operación. Cuando escribes o llamas, te responde una de ellas, no un formulario sin dueño."
      />

      <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {direccion.map((persona) => (
          <Tarjeta key={persona.foto.src} persona={persona} conBio />
        ))}
      </ul>

      <div className="mt-8">
        <Encabezado
          antetitulo="TÉCNICOS"
          titulo="El equipo que instala y mantiene"
          entrada="La instalación y el mantenimiento los hace personal de la empresa. No hay un tercero subcontratado en medio: la misma persona que instala el equipo es la que vuelve a cambiarte el filtro cada seis meses."
        />

        {/* Cinco técnicos en cuatro columnas: la última fila se queda con
            una ficha sola arrimada a la izquierda. Con flex centrado, esa ficha
            cae al centro y el bloque cierra equilibrado. */}
        <ul className="mt-6 flex flex-wrap justify-center gap-6">
          {tecnicos.map((persona) => (
            <Tarjeta
              key={persona.foto.src}
              persona={persona}
              conBio
              className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]"
            />
          ))}
        </ul>

        <div
          className="mt-6 flex flex-col gap-3 rounded-[20px] border bg-white p-6"
          style={{ borderColor: BORDE }}
        >
          {bloqueSuelto.map((linea, i) =>
            linea === "" ? (
              <div key={i} aria-hidden="true" className="h-3" />
            ) : (
              <p
                key={i}
                className="text-[15px] font-light leading-relaxed"
                style={{ color: TEXTO }}
              >
                {linea}
              </p>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

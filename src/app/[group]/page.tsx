import type { Metadata } from "next";
import { notFound } from "next/navigation";

import AperturaHub from "@/components/AperturaHub";
import BandaCierre from "@/components/BandaCierre";
import Breadcrumbs from "@/components/Breadcrumbs";
import EquipoHumano from "@/components/EquipoHumano";
import { Encabezado, PROFUNDO } from "@/components/Encabezado";
import { IconoEnCirculo } from "@/components/Iconos";
import EvidenciaCalidad from "@/components/EvidenciaCalidad";
import FranjaCifras from "@/components/FranjaCifras";
import FranjaDeclaracion from "@/components/FranjaDeclaracion";
import IndiceRecursos from "@/components/IndiceRecursos";
import JsonLd from "@/components/JsonLd";
import LineaDeTiempoAlquiler from "@/components/LineaDeTiempoAlquiler";
import RejillaEtapas from "@/components/RejillaEtapas";
import RecomendadorEquipo from "@/components/RecomendadorEquipo";
import Reveal from "@/components/Reveal";
import Seccion from "@/components/Seccion";
import SelectorCobertura from "@/components/SelectorCobertura";
import SelectorSoluciones from "@/components/SelectorSoluciones";
import ServicioMantenimiento from "@/components/ServicioMantenimiento";
import Testimonios from "@/components/Testimonios";
import SimuladorEtapas from "@/components/SimuladorEtapas";
import TarjetasPlanes from "@/components/TarjetasPlanes";
import VitrinaEquipos from "@/components/VitrinaEquipos";
import { getPages, getPosts, getPostsByGroup } from "@/lib/content";
import { curatedByGroup, herramientas, hubIntros } from "@/lib/curated";
import { opinion } from "@/lib/negocio";
import { cuotaMinima } from "@/lib/precios";
import { sellos } from "@/lib/sellos";
import { terminos } from "@/lib/glosario";
import { testimonios } from "@/lib/testimonios";
import { metadatosSociales } from "@/lib/seo";
import PaginaAprobada, { metadatosAprobada } from "@/components/aprobadas/PaginaAprobada";
import { paginaAprobada, paginasAprobadas } from "@/lib/aprobadas";
import { branches } from "@/lib/audiences";
import { groupById, groups, PRUEBA_EN_TEXTO, site, whatsappHref } from "@/lib/site";
import type { GroupId } from "@/lib/site";

export function generateStaticParams() {
  // Los hubs del sitio y las páginas aprobadas de un solo tramo (/planes/,
  // /fuentes-de-agua/…). Sin repetir: un hub que el cliente rediseñó sale una vez.
  const aprobados = paginasAprobadas
    .map((p) => p.ruta.split("/").filter(Boolean))
    .filter((partes) => partes.length === 1)
    .map(([group]) => group);
  return [...new Set([...groups.map((g) => g.id), ...aprobados])].map((group) => ({ group }));
}

export const dynamicParams = false;

type Params = { params: Promise<{ group: string }> };

function resolveGroup(raw: string): GroupId | null {
  return groupById.has(raw as GroupId) ? (raw as GroupId) : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { group: raw } = await params;
  const aprobada = paginaAprobada(`/${raw}/`);
  if (aprobada) return metadatosAprobada(aprobada);
  const id = resolveGroup(raw);
  if (!id) return {};
  const group = groupById.get(id)!;

  const description = `${group.label} · ${group.answers}. ${site.name}, Panamá.`;

  return {
    title: group.label,
    description,
    alternates: { canonical: group.href },
    ...metadatosSociales({
      titulo: `${group.label} · ${site.name}`,
      descripcion: description,
      ruta: group.href,
      tipo: "website",
    }),
  };
}

export default async function GroupHubPage({ params }: Params) {
  const { group: raw } = await params;
  const aprobada = paginaAprobada(`/${raw}/`);
  if (aprobada) return <PaginaAprobada pagina={aprobada} />;
  const id = resolveGroup(raw);
  if (!id) notFound();

  const group = groupById.get(id)!;

  const [items, pages] = await Promise.all([
    getPostsByGroup(id),
    getPages(),
  ]);

  // El blog no es el grupo «recursos»: es el archivo entero. Su índice tiene que
  // enlazar los 76 artículos, no los tres que caen en ese grupo. Sin esto, el
  // índice del blog dejaba inalcanzables 73 guías.
  const delBlog = id === "recursos" ? await getPosts() : items;

  // Páginas heredadas que caen dentro de este grupo: /soluciones/hogar/, etc.
  const childPages = pages.filter(
    (p) => p.path !== group.href && p.path.startsWith(group.href),
  );
  const curated = curatedByGroup(id);
  const intro = hubIntros[id];

  // Los artículos, en la forma mínima que necesita el índice: sin cuerpo ni
  // imágenes, para no mandar al navegador lo que no va a mostrar.
  const recursos = delBlog.map((item) => ({
    path: item.path,
    title: item.title,
    grupo: item.group,
    grupoEtiqueta: item.group ? groupById.get(item.group)?.label : undefined,
    audiencia: item.audience,
  }));

  /**
   * Las guías que hablan de cada zona de cobertura.
   *
   * Se busca por la ruta del artículo, que es donde está el nombre de la zona
   * en forma de slug (`panama-oeste`, `pacifico`). No se escribe una lista a
   * mano porque entonces una guía nueva no aparecería nunca aquí, y una lista
   * escrita a mano envejece sin avisar.
   *
   * Solo se mapean las zonas cuyo nombre aparece de forma inequívoca en la ruta
   * de una guía. «Ciudad de Panamá» se queda fuera a propósito: su clave sería
   * `panama`, y eso atraparía cualquier artículo que mencione Panamá (que son
   * casi todos) y presentaría como «guías sobre tu zona» algo que no habla de
   * tu zona. Mejor ninguna lista que una lista falsa.
   *
   * Las zonas sin guías no muestran esa sección. Rellenar el hueco con artículos
   * que no hablan de la zona sería peor que no enseñar nada.
   */
  const CLAVES: Record<string, string> = {
    "Panamá Oeste": "panama-oeste",
    "Panamá Pacífico": "pacifico",
  };
  const guiasPorZona = Object.fromEntries(
    Object.entries(CLAVES).map(([zona, clave]) => [
      zona,
      delBlog
        .filter((i) => i.path.includes(clave))
        .slice(0, 4)
        .map((i) => ({ path: i.path, title: i.title })),
    ]),
  );

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${group.label} · ${site.name}`,
    description: group.answers,
    url: `${site.url}${group.href}`,
    isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.slice(0, 25).map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.title,
        url: `${site.url}${item.path}`,
      })),
    },
  };

  const faqSchema =
    intro?.preguntas && intro.preguntas.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          url: `${site.url}${group.href}`,
          mainEntity: intro.preguntas.map((item) => ({
            "@type": "Question",
            name: item.pregunta,
            acceptedAnswer: { "@type": "Answer", text: item.respuesta },
          })),
        }
      : null;

  /**
   * Qué bloques van sobre banda clara.
   *
   * La portada alterna blanco y #F4FAFC, y esa alternancia es lo que separa
   * las secciones sin necesidad de líneas. Si el hub ya trae una banda con las
   * claves y las preguntas, el primer bloque propio va en blanco; si no, va en
   * claro. A partir de ahí se alterna. Se calcula una vez para que ninguna
   * combinación de grupos deje dos bandas iguales seguidas.
   */
  const hayBandaDeIntro = Boolean(
    (intro?.puntos && intro.puntos.length > 0) ||
      (intro?.preguntas && intro.preguntas.length > 0),
  );
  const primerBloqueEnClaro = !hayBandaDeIntro;
  const segundoBloqueEnClaro = !primerBloqueEnClaro;
  const tercerBloqueEnClaro = primerBloqueEnClaro;

  /**
   * Fotografía de apertura, por hub.
   *
   * Solo los grupos que tienen una imagen del cliente que aporta algo. Los que
   * no la tienen no llevan una de relleno: su punto focal es el bloque
   * interactivo (el selector de cobertura, la evidencia) o la cita destacada
   * de /casos/.
   *
   * `encaje: "contain"` para los recortes sobre blanco (el cartucho, los
   * técnicos sin fondo): con `cover` el marco se come el producto.
   */
  const FOTOS: Record<string, {
    src: string;
    alt: string;
    width: number;
    height: number;
    encaje?: "cover" | "contain";
  }> = {
    soluciones: {
      src: "/images/fondo-oficina-1.webp",
      alt: "Personas conversando junto a un dispensador de agua purificada en una oficina",
      width: 1376,
      height: 768,
    },
    equipos: {
      src: "/images/promo-dispensadores.webp",
      alt: "Persona sirviendo agua purificada de un dispensador",
      width: 1376,
      height: 768,
    },
    /* Planes no lleva foto de apertura: su foto era pestana01, la misma que
       muestran las pestañas del plan de suscripción, y una misma foto no
       puede aparecer dos veces en la página. El punto focal del hub son las
       tarjetas de planes y las cifras. */
    tecnologia: {
      /* Los cartuchos a la vista, distinto del cartucho de la sección de
         etapas: la apertura no puede repetir ninguna de las cuatro fotos
         que esa sección enseña. */
      src: "/images/equipos/filtracion-compacta.webp",
      alt: "Sistema de filtración Hidrotecnos con los cartuchos a la vista",
      width: 900,
      height: 900,
      encaje: "contain",
    },
    servicio: {
      src: "/images/asesor-nuevo-1-1.webp",
      alt: "Técnico de Hidrotecnos con la camiseta y la gorra de la empresa",
      width: 850,
      height: 896,
      encaje: "contain",
    },
    recursos: {
      src: "/images/fondo-2-1.webp",
      alt: "Pareja en la cocina junto a un dispensador de agua purificada",
      width: 928,
      height: 1152,
    },
    hidrotecnos: {
      src: "/images/asesor-nuevo-2-1-1.webp",
      alt: "Técnico de Hidrotecnos con la camiseta y la gorra de la empresa",
      width: 850,
      height: 896,
      encaje: "contain",
    },
    /* Los tres que no tenían foto de apertura también la tienen ahora: el
       agua para calidad, la fuente de alto tráfico para cobertura y la familia
       con bebé para los casos. Con esto ningún hub abre sin imagen y todos
       pueden llevar su franja de declaración. */
    /* Calidad y evidencia: la foto de la evaluación bacteriana, no la del
       agua azul. Es el tema de la página: análisis, filtros y verificación.
       La misma imagen alimenta la apertura y la franja de declaración. */
    calidad: {
      src: "/images/evaluacion-de-filtros-bacterianos-para-agua-segura-featured.webp",
      alt: "",
      width: 1536,
      height: 1024,
    },
    cobertura: {
      src: "/images/promo-fuentes.webp",
      alt: "",
      width: 1508,
      height: 1152,
    },
    /* Casos y opiniones: la familia en casa, distinta de la pareja en la
       cocina que abre el blog. Las dos aperturas no pueden compartir foto. */
    casos: {
      src: "/images/imagen-bebe-2-1.webp",
      alt: "Familia con un bebé en casa",
      width: 1376,
      height: 768,
    },
  };

  /**
   * Las cifras de la franja.
   *
   * Todas están publicadas y verificadas: la prueba, el plazo, el
   * mantenimiento, la cobertura, la cuota mínima, el año de operación y las
   * opiniones de la ficha. No hay ni una inventada para rellenar la franja; si
   * un grupo no tiene cuatro datos propios, repite los generales.
   */
  const cifrasPorGrupo: Record<string, { valor: string; etiqueta: string }[]> = {
    planes: [
      { valor: cuotaMinima, etiqueta: "Cuota mínima publicada, más ITBMS" },
      { valor: "24 meses", etiqueta: "Plazo del alquiler con opción a compra" },
      { valor: "$0.00", etiqueta: "De entrada: ni instalación ni meses adelantados" },
      { valor: "6 meses", etiqueta: "Mantenimiento preventivo incluido" },
    ],
    tecnologia: [
      { valor: "4", etiqueta: "Etapas en serie, cada una protege a la siguiente" },
      { valor: "5 micras", etiqueta: "Lo que retiene el cartucho de sedimento" },
      { valor: "0.8 GPM", etiqueta: "Caudal que declara la etiqueta del cartucho" },
      { valor: PRUEBA_EN_TEXTO, etiqueta: "Para comprobarlo en tu propia instalación" },
    ],
    servicio: [
      { valor: "6 meses", etiqueta: "Frecuencia del mantenimiento de rutina" },
      { valor: "5 pasos", etiqueta: "De la llamada al equipo arreglado" },
      { valor: "Incluida", etiqueta: "La reparación, con un plan contratado" },
      { valor: PRUEBA_EN_TEXTO, etiqueta: "Antes de contratar nada" },
    ],
    calidad: [
      { valor: `${sellos.length}`, etiqueta: "Sellos que el cliente publica en su material" },
      { valor: "2011", etiqueta: "Año en que empezó a operar la empresa" },
      { valor: `${site.coverage.length}`, etiqueta: "Zonas con servicio declarado" },
      { valor: "6 meses", etiqueta: "Cada cuánto se revisa un equipo instalado" },
    ],
    cobertura: [
      { valor: `${site.coverage.length}`, etiqueta: "Zonas donde ya damos servicio" },
      { valor: cuotaMinima, etiqueta: "Cuota mínima publicada, más ITBMS" },
      { valor: "6 meses", etiqueta: "Mantenimiento programado en la cuota" },
      { valor: PRUEBA_EN_TEXTO, etiqueta: "De prueba, sin costo de instalación" },
    ],
    casos: [
      { valor: `${testimonios.length}`, etiqueta: "Opiniones publicadas, citadas sin retocar" },
      { valor: `${opinion.total}`, etiqueta: "Opiniones en la ficha de Google" },
      { valor: "2011", etiqueta: "Año en que empezó a operar la empresa" },
      { valor: `${site.coverage.length}`, etiqueta: "Zonas que mencionan los propios clientes" },
    ],
    hidrotecnos: [
      { valor: "2011", etiqueta: "Año en que empezó a operar la empresa" },
      { valor: `${testimonios.length}`, etiqueta: "Opiniones de clientes publicadas" },
      { valor: `${site.coverage.length}`, etiqueta: "Zonas con servicio declarado" },
      { valor: "6 meses", etiqueta: "Cada cuánto se revisa un equipo instalado" },
    ],
    equipos: [
      { valor: cuotaMinima, etiqueta: "Cuota mínima publicada, más ITBMS" },
      { valor: "6 meses", etiqueta: "Mantenimiento preventivo incluido" },
      { valor: PRUEBA_EN_TEXTO, etiqueta: "Para probarlo antes de decidir" },
      { valor: `${site.coverage.length}`, etiqueta: "Zonas donde ya damos servicio" },
    ],
    soluciones: [
      { valor: "3", etiqueta: "Casos de uso: casa, oficina y alto tráfico" },
      { valor: "$0.00", etiqueta: "De entrada: ni instalación ni meses adelantados" },
      { valor: "24 meses", etiqueta: "Plazo del alquiler con opción a compra" },
      { valor: PRUEBA_EN_TEXTO, etiqueta: "De prueba en tu propio espacio" },
    ],
    recursos: [
      { valor: `${delBlog.length}`, etiqueta: "Guías sobre agua, consumo y mantenimiento" },
      { valor: `${herramientas.length}`, etiqueta: "Calculadoras que muestran su fórmula" },
      { valor: `${branches.length}`, etiqueta: "Ramas: para tu casa y para tu empresa" },
      { valor: `${terminos.length}`, etiqueta: "Términos explicados en el glosario" },
    ],
  };

  const foto = FOTOS[id];
  const cifras = cifrasPorGrupo[id];

  const ICONO_GRUPO: Record<string, "escudo" | "estrella" | "mapa" | "equipo" | "gota"> = {
    calidad: "escudo",
    casos: "estrella",
    cobertura: "mapa",
    hidrotecnos: "equipo",
  };

  return (
    <>
      {/* Encabezado de la página, con el mismo modelo que la portada: el
          antetítulo en azul legible, el titular en negro y la entrada en
          cuerpo ligero. Antes cada hub empezaba con un h1 de 36 px y un párrafo
          gris, así que el sitio cambiaba de idioma al salir de la portada. */}
      <Seccion ritmo="seguido">
        <Breadcrumbs items={[{ label: group.label, href: group.href }]} />

        <div className="mt-4">
          <AperturaHub
            /* En el hub de la empresa el antetítulo sería «Hidrotecnos» encima
               de «Hidrotecnos»: se omite cuando repite el titular. */
            antetitulo={group.label === site.name ? undefined : site.name}
            titulo={group.label}
            entrada={id === "hidrotecnos" ? site.description : `${group.answers}.`}
            foto={foto}
          >
            {intro && (
              /* La entradilla ya está en la entrada del Encabezado; este
                 párrafo es apoyo, así que baja a 15 px y a tinta secundaria.
                 Dos párrafos del mismo tamaño seguidos son los que daban la
                 sensación de página cargada. */
              <p className="mx-auto mt-5 max-w-[56ch] text-center text-[15px] leading-relaxed text-ink-muted">
                {intro.intro}
              </p>
            )}

            {/* Las cifras van aquí, en la columna del texto, cuando hay foto.
                Es el hueco que antes quedaba en blanco: medido, 284 px de aire
                muerto bajo el titular porque la foto medía 406 px y el texto
                123. Con los números dentro, ese espacio trabaja en vez de
                sobrar, y la página se ahorra una sección entera.

                En los hubs sin foto las cifras siguen en su propia sección,
                porque ahí no hay hueco que rellenar. */}
            {cifras && foto && (
              <FranjaCifras cifras={cifras} compacta className="mt-8" />
            )}
          </AperturaHub>
        </div>
      </Seccion>

      {/* La franja de cifras, en sección propia, solo cuando el hub no tiene
          fotografía de apertura. */}
      {cifras && !foto && (
        <Seccion ritmo="seguido">
          <FranjaCifras cifras={cifras} />
        </Seccion>
      )}

      {/* Las claves del grupo y sus preguntas, en la banda clara. */}
      {hayBandaDeIntro && intro && (
        <Seccion tinte ritmo="capitulo">
          {intro.puntos && intro.puntos.length > 0 && (
            <dl className="grid gap-6 sm:grid-cols-3">
              {intro.puntos.map((punto) => (
                <div
                  key={punto.titulo}
                  className="panel panel-degradado flex flex-col items-center p-6 text-center"
                >
                  <IconoEnCirculo nombre={ICONO_GRUPO[id] ?? "gota"} />
                  <dt className="mt-4 text-[18px] font-black leading-snug text-brand-deep">
                    {punto.titulo}
                  </dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">
                    {punto.detalle}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {/* Preguntas frecuentes del hub.
              Encabezado en forma de pregunta y respuesta corta debajo: es lo
              que un buscador puede extraer tal cual y lo que un sistema de
              respuesta cita sin tener que resumir. El esquema FAQPage va con
              ellas. */}
          {intro.preguntas && intro.preguntas.length > 0 && (
            <div className={intro.puntos && intro.puntos.length > 0 ? "mt-12" : ""}>
              <Encabezado titulo="Preguntas frecuentes" />
              <dl className="mt-6 grid gap-4 md:grid-cols-2">
                {intro.preguntas.map((item) => (
                  <div
                    key={item.pregunta}
                    className="panel flex flex-col items-center p-6 text-center"
                  >
                    <dt className="text-[17px] font-bold leading-snug text-brand-deep">
                      {item.pregunta}
                    </dt>
                    <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">
                      {item.respuesta}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </Seccion>
      )}

      {/* Bloques propios de cada hub.
          Un hub que solo lista artículos se lee como un blog. Estos grupos son
          los que venden, y cada uno abre con lo que el visitante venía a
          buscar: qué equipo, cuánto cuesta, cómo filtra y qué se puede
          comprobar. Los artículos quedan como apoyo, al final de la página.

          Cada bloque entra con un desplazamiento corto al llegar a él, que es
          el mismo gesto en toda la web y se aplica desde aquí en vez de dentro
          de cada componente: así no pueden divergir. */}
      {id === "equipos" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Reveal>
            <VitrinaEquipos />
          </Reveal>
          {/* La píldora de la plantilla B9: del listado al asistente de
              tres preguntas, que está más abajo en esta misma página. Va
              fuera del Reveal a propósito: la animación de entrada oculta
              el bloque hasta que el observador lo marca, y una píldora de
              acción no puede depender de que el JavaScript corra. */}
          <p className="mt-8 text-center">
            <a href="#recomendador-equipos" className="boton-accion">
              Elegir mi equipo
            </a>
          </p>
        </Seccion>
      )}

      {/* Las dos líneas de producto que tienen página propia.

          Van aquí y no solo en el pie porque el hub de equipos es justo donde
          alguien viene a mirar qué se vende. Antes de esto, la línea de ósmosis
          inversa existía pero solo se alcanzaba desde el pie de página: quien
          entraba por «Equipos» no la veía en ningún sitio. */}
      {id === "equipos" && (
        <Seccion ritmo="cambio" tinte={segundoBloqueEnClaro}>
          <Reveal>
            <div aria-labelledby="lineas-de-producto">
              <Encabezado
                id="lineas-de-producto"
                titulo="Las líneas de producto"
                entrada="Dos familias con página propia, para quien ya sabe qué busca."
              />
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <a href="/equipos/osmosis-inversa/" className="tarjeta group panel p-7">
                  <h3 className="text-[22px] font-black leading-snug text-brand-deep">
                    Ósmosis inversa
                  </h3>
                  <p className="mt-3 leading-relaxed text-ink-muted">
                    Cinco etapas para agua de pozo, cisterna o tubería antigua.
                    Elimina sales disueltas y metales pesados, que la
                    ultrafiltración deja pasar.
                  </p>
                  <span className="mt-5 inline-block font-bold text-brand">
                    Ver la línea de ósmosis
                  </span>
                </a>
                <a href="/fuentes-de-agua/" className="tarjeta group panel p-7">
                  <h3 className="text-[22px] font-black leading-snug text-brand-deep">
                    Fuentes de agua
                  </h3>
                  <p className="mt-3 leading-relaxed text-ink-muted">
                    Agua fría continua con bebedero y llenador de botellas por
                    sensor. Ocho galones por hora para hasta 60 personas.
                  </p>
                  <span className="mt-5 inline-block font-bold text-brand">
                    Ver las fuentes
                  </span>
                </a>
              </div>
            </div>
          </Reveal>
        </Seccion>
      )}

      {id === "planes" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Reveal>
            <TarjetasPlanes />
          </Reveal>
          {/* La píldora de la plantilla B9, fuera del Reveal para que no
              dependa de la animación de entrada. */}
          <p className="mt-8 text-center">
            <a href="/hidrotecnos/contacto/" className="boton-accion">
              Pedir propuesta
            </a>
          </p>
        </Seccion>
      )}
      {/* Después de las tarjetas, el detalle del plan que menos se entiende.
          Primero se ve la oferta; después, cómo avanza. */}
      {id === "planes" && (
        <Seccion ritmo="cambio" tinte={segundoBloqueEnClaro}>
          <Reveal>
            <LineaDeTiempoAlquiler />
          </Reveal>
        </Seccion>
      )}

      {/* Las cuatro etapas, todas a la vista.

          Antes era un recorrido que mostraba una cada vez: había que bajar para
          ver las demás y compararlas de memoria. El argumento del sistema no
          está en cada etapa por separado, está en que van en serie y cada una
          protege a la siguiente, y eso se ve de un vistazo en una rejilla.

          La composición es la misma que la del bloque de etapas de
          /equipos/osmosis-inversa/: las dos páginas explican filtración y deben
          leerse igual. El simulador sigue debajo: primero se ve el sistema
          completo, después se comprueba qué etapa se ocupa de lo que le pasa a
          tu agua. */}
      {id === "tecnologia" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Reveal>
            <div aria-labelledby="como-funciona">
              <Encabezado
                id="como-funciona"
                titulo="Cómo funciona, etapa por etapa"
                entrada="El agua atraviesa cuatro etapas en serie. El orden no es casual: cada una protege a la siguiente."
              />
              <div className="mt-8">
                <RejillaEtapas />
              </div>
            </div>
          </Reveal>
        </Seccion>
      )}
      {id === "tecnologia" && (
        <Seccion ritmo="cambio" tinte={segundoBloqueEnClaro}>
          <Reveal>
            <SimuladorEtapas />
          </Reveal>
        </Seccion>
      )}

      {id === "calidad" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Reveal>
            <EvidenciaCalidad />
          </Reveal>
        </Seccion>
      )}
      {id === "calidad" && (
        <Seccion ritmo="capitulo">
          <BandaCierre
            titulo="La evidencia que falta, la decimos"
            entrada="Cuando un dato no tiene documento detrás, no se publica. Si necesitas el respaldo de algo que has visto aquí, pídelo y te decimos qué tenemos y qué no."
            cta="Pedir el respaldo"
            href="/hidrotecnos/contacto/"
          />
        </Seccion>
      )}
      {id === "cobertura" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Reveal>
            <SelectorCobertura relacionados={guiasPorZona} />
          </Reveal>
        </Seccion>
      )}
      {id === "cobertura" && (
        <Seccion ritmo="capitulo">
          <BandaCierre
            titulo="Si no llegamos, te lo decimos antes de agendar"
            entrada="La instalación es gratuita dentro de las zonas con servicio. Fuera de ellas no prometemos una visita que no podemos cumplir."
            cta="Comprobar tu zona"
            href="/hidrotecnos/contacto/"
          />
        </Seccion>
      )}
      {id === "soluciones" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Reveal>
            <SelectorSoluciones />
          </Reveal>
          {/* La píldora de la plantilla B9, fuera del Reveal para que no
              dependa de la animación de entrada. */}
          <p className="mt-8 text-center">
            <a href="/hidrotecnos/contacto/" className="boton-accion">
              Pedir propuesta
            </a>
          </p>
        </Seccion>
      )}
      {id === "servicio" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Reveal>
            <ServicioMantenimiento />
          </Reveal>
        </Seccion>
      )}
      {id === "servicio" && (
        <Seccion ritmo="capitulo">
          <BandaCierre
            titulo="¿Te falla el equipo ahora mismo?"
            entrada="Cuéntanos qué notas. Con un plan contratado, la reparación no se paga aparte."
            cta="Escribir por WhatsApp"
            href={whatsappHref(
              "Hola, necesito servicio técnico para mi equipo.",
              "hub-servicio",
            )}
          />
        </Seccion>
      )}

      {/* La franja de declaración: la foto del hub a sangre completa con su
          pregunta a tamaño de titular. Es el momento que rompe la monotonía de
          la página, el equivalente a la cita gigante de la home. */}
      {foto && (
        <FranjaDeclaracion
          foto={foto}
          antetitulo={group.label}
          declaracion={group.answers}
        />
      )}

      {/* El recomendador va donde está la duda de «cuál me sirve»: al elegir
          solución, al ver los equipos y al comparar planes. Es el mismo
          componente en los tres sitios, así que no pueden dar respuestas
          distintas a la misma pregunta. */}
      {(id === "soluciones" || id === "equipos" || id === "planes") && (
        <Seccion id={`recomendador-${id}`} ritmo="cambio" tinte={tercerBloqueEnClaro}>
          <Reveal>
            <RecomendadorEquipo origen={`recomendador-${id}`} />
          </Reveal>
        </Seccion>
      )}

      {/* División por audiencia, lo primero del hub de recursos.
          No es un filtro escondido: es la primera decisión que toma quien
          llega, y tiene que poder tomarla de un vistazo. */}
      {id === "recursos" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Encabezado
            titulo="Elige por dónde entrar"
            entrada="El negocio ya está organizado en dos mundos (casa y empresa) y el blog los separa igual. Cada rama reúne lo específico de ese perfil y lo que vale para los dos."
          />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {branches.map((rama) => (
              <a
                key={rama.path}
                href={rama.path}
                className="tarjeta group flex flex-col rounded-[16px] border-2 border-brand-200 bg-brand-50 p-7"
              >
                <p className="text-sm font-bold uppercase tracking-[1.5px] text-brand-700">
                  {rama.pregunta}
                </p>
                <h3 className="mt-2 text-[26px] font-black leading-tight text-brand-deep">
                  {rama.title}
                </h3>
                <p className="mt-3 flex-1 leading-relaxed text-ink-muted">
                  {rama.intro}
                </p>
                <p className="mt-5 font-bold text-brand group-hover:text-brand-700">
                  Entrar a esta rama
                </p>
              </a>
            ))}
          </div>
        </Seccion>
      )}

      {/* Casos: las reseñas reales, en vez de una promesa de casos futuros. */}
      {id === "casos" && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <Testimonios />
        </Seccion>
      )}

      {/*
       * El equipo, en la página de Hidrotecnos.

       * Antes esta página tenía la presentación de la empresa en tres tarjetas
       * y nada sobre quién la hace funcionar. Para una empresa de servicio, eso
       * deja fuera justo lo que decide la compra: quién pone el equipo, quién
       * vuelve a los seis meses y a quién se llama cuando falla.
       *
       * El orden es deliberado: primero el equipo en palabras, después los
       * números que lo respaldan, y al final el recorrido de una instalación,
       * que es donde el visitante comprueba si lo que leyó arriba es cierto.
       */}
      {id === "hidrotecnos" && intro?.equipo && (
        <Seccion ritmo="cambio" tinte={primerBloqueEnClaro}>
          <div aria-labelledby="el-equipo">
            <Encabezado
              id="el-equipo"
              titulo="El equipo que instala y responde"
              entrada={intro.equipo.intro}
            />

            {/* Las caras. Antes este bloque eran cuatro tarjetas que describían
                funciones sin nadie detrás; ahora son las personas que las
                hacen, con su cargo. La versión completa, con los técnicos, vive
                en /hidrotecnos/equipo/. */}
            <EquipoHumano compacto />

            {/* La píldora de la plantilla B9: de las caras a la página
                completa del equipo. Este bloque no va dentro de un Reveal,
                así que se ve con o sin animación de entrada. */}
            <p className="mt-8 text-center">
              <a href="/hidrotecnos/" className="boton-accion">
                Conocer al equipo
              </a>
            </p>

            <dl className="mt-10 grid gap-5 sm:grid-cols-2">
              {intro.equipo.roles.map((rol) => (
                <div
                  key={rol.titulo}
                  className="panel flex flex-col items-center p-6 text-center"
                >
                  <dt className="font-bold text-brand-deep">{rol.titulo}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">
                    {rol.detalle}
                  </dd>
                </div>
              ))}
            </dl>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {intro.equipo.cifras.map((cifra) => (
                /* La cifra se ve arriba, pero el término de la lista es la
                   etiqueta: al leerla en voz alta un lector de pantalla dice
                   «año en que empezó a operar: 2011», no «2011» a secas. El
                   orden visual se invierte con flex, no en el marcado. */
                <div
                  key={cifra.etiqueta}
                  className="flex flex-col-reverse panel-tinte p-5"
                >
                  <dt className="text-sm leading-relaxed text-ink-muted">
                    {cifra.etiqueta}
                  </dt>
                  <dd className="mb-1 text-3xl font-black text-brand-deep">
                    {cifra.valor}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-5">
              <a href="/hidrotecnos/" className="link-inline font-bold">
                Cómo se elabora y se corrige el contenido que publicamos
              </a>
            </p>
          </div>
        </Seccion>
      )}

      {id === "hidrotecnos" && intro?.proceso && (
        <Seccion ritmo="cambio" tinte={segundoBloqueEnClaro}>
          <div aria-labelledby="como-es-instalar">
            <Encabezado
              id="como-es-instalar"
              titulo="Cómo es instalar con Hidrotecnos"
              entrada="Cuatro pasos, del primer mensaje a la primera revisión."
            />
            <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {intro.proceso.map((paso, i) => (
                <li
                  key={paso.titulo}
                  className="panel flex flex-col items-center p-6 text-center"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-lg font-black text-brand-deep"
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-[18px] font-bold text-brand-deep">
                    {paso.titulo}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
                    {paso.detalle}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </Seccion>
      )}

      {/* Cierre comercial, como el de la portada: banda en azul profundo y
          botón blanco. Antes era una tarjeta gris con un enlace de texto, que
          en el último pantallazo de la página no se leía como una llamada. */}
      {id === "hidrotecnos" && (
        <Seccion>
          <div
            className="rounded-[20px] px-6 py-10 text-center md:px-12"
            style={{ background: PROFUNDO }}
          >
            <Encabezado
              claro
              centrado
              titulo="¿Quieres hablar con un asesor?"
              entrada="Cuéntanos qué necesitas y te decimos qué equipo conviene a tu caso. Sin compromiso."
            />
            <a href="/hidrotecnos/contacto/" className="boton-claro mt-7">
              Hablar con un asesor
            </a>
          </div>
        </Seccion>
      )}

      {/* Enlaces propios del grupo. Se pintan siempre, también cuando hay una
          página heredada que hace de presentación: si no, un hub como
          /hidrotecnos/ se queda sin enlaces a sus propias secciones. */}
      {intro?.enlaces && intro.enlaces.length > 0 && (
        <Seccion>
          <nav aria-label={`Secciones de ${group.label}`}>
            <ul className="flex flex-wrap gap-3">
              {intro.enlaces.map((enlace) => (
                <li key={`${enlace.href}-${enlace.label}`}>
                  <a
                    href={enlace.href}
                    className="toque-lista rounded-full border border-line bg-surface px-5 text-[15px] font-bold text-brand-deep transition-colors hover:border-brand-200 hover:bg-brand-50"
                  >
                    {enlace.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Seccion>
      )}

      {curated.length > 0 && (
        <Seccion tinte>
          <Encabezado titulo="Por dónde empezar" />
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {curated.map((page) => (
              <a key={page.path} href={page.path} className="tarjeta group panel p-6">
                <h3 className="text-[18px] font-black leading-snug text-brand-deep">
                  {page.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                  {page.intro}
                </p>
                <span className="mt-4 inline-block text-sm font-bold text-brand group-hover:text-brand-700">
                  Entrar
                </span>
              </a>
            ))}
          </div>
        </Seccion>
      )}

      {/* Herramientas interactivas. Solo las tiene el grupo de recursos, así
          que la condición es explícita en vez de dar por hecho que cualquier
          hub podría tenerlas. */}
      {id === "recursos" && (
        <Seccion ritmo="cambio" tinte={segundoBloqueEnClaro}>
          <Encabezado
            titulo="Calculadoras"
            entrada="Para decidir con números en vez de con impresiones. Las dos muestran las operaciones que hacen."
          />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {herramientas.map((h) => (
              <a key={h.path} href={h.path} className="tarjeta group panel p-6">
                <p className="text-sm font-bold uppercase tracking-[1.5px] text-brand-700">
                  {h.pregunta}
                </p>
                <h3 className="mt-2 text-[20px] font-black text-brand-deep">
                  {h.title}
                </h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{h.resumen}</p>
              </a>
            ))}
          </div>
        </Seccion>
      )}

      {childPages.length > 0 && (
        <Seccion>
          <Encabezado titulo="Secciones" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {childPages.map((page) => (
              <li key={page.path}>
                <a
                  href={page.path}
                  className="block panel-tinte px-6 py-5 font-bold text-brand-deep transition-colors hover:bg-brand-50"
                >
                  {page.title}
                </a>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      {/* El listado de artículos ya no vive en los hubs corporativos.
          Un hub de «Equipos» que termina en una rejilla de artículos vuelve a
          parecer un blog, que es justo lo que dejó de ser. Las guías tienen su
          propia sección, y desde aquí se llega con un enlace: una web
          corporativa manda al blog, no lo pega debajo. */}
      {id === "recursos" && (
        <Seccion ritmo="cambio" tinte={tercerBloqueEnClaro}>
          <IndiceRecursos
            items={recursos}
            publicos={branches.map((b) => ({
              id: b.audiencia,
              etiqueta: b.title,
            }))}
          />
        </Seccion>
      )}

      {id !== "recursos" && items.length > 0 && (
        <Seccion>
          <p className="text-ink-muted">
            ¿Buscas más detalle? Hay {items.length} guías sobre este tema en el{" "}
            <a href="/recursos/" className="link-inline font-bold">
              blog
            </a>
            .
          </p>
        </Seccion>
      )}

      <JsonLd data={collectionSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}
    </>
  );
}

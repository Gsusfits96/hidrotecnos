import type { Metadata } from "next";

import Breadcrumbs from "@/components/Breadcrumbs";
import { Encabezado } from "@/components/Encabezado";
import ConsentPreferencesButton from "@/components/ConsentPreferencesButton";
import JsonLd from "@/components/JsonLd";
import Seccion from "@/components/Seccion";
import { direccion as direccionNegocio } from "@/lib/negocio";
import { site } from "@/lib/site";
import { metadatosSociales } from "@/lib/seo";
import { COOKIE_CONSENTIMIENTO, MAX_AGE_CONSENTIMIENTO } from "@/lib/consent";

const TITULO = "Política de privacidad y cookies";

const DESCRIPCION =
  "Qué datos recoge Hidrotecnos en este sitio, para qué se usan, con quién se comparten, cuánto tiempo se guardan y cómo cambiar tu decisión sobre las cookies.";

export const metadata: Metadata = {
  title: "Privacidad y cookies",
  description: DESCRIPCION,
  alternates: { canonical: "/privacidad/" },
  ...metadatosSociales({
    titulo: "Privacidad y cookies · Hidrotecnos",
    descripcion: DESCRIPCION,
    ruta: "/privacidad/",
    tipo: "website",
  }),
};

const diasCookie = Math.round(MAX_AGE_CONSENTIMIENTO / 86_400);

const INDICE = [
  { id: "responsable", label: "Quién es el responsable" },
  { id: "datos", label: "Qué información recogemos" },
  { id: "finalidades", label: "Para qué la usamos" },
  { id: "base", label: "Cómo se decide el tratamiento" },
  { id: "destinatarios", label: "Con quién se comparte" },
  { id: "cookies", label: "Cookies" },
  { id: "conservacion", label: "Cuánto tiempo se guarda" },
  { id: "seguridad", label: "Cómo la protegemos" },
  { id: "derechos", label: "Tus derechos" },
  { id: "menores", label: "Menores de edad" },
  { id: "terceros", label: "Enlaces a otros sitios" },
  { id: "senales", label: "Señales del navegador" },
  { id: "cambios", label: "Cambios en esta política" },
  { id: "contacto", label: "Contacto" },
];

export default function PrivacidadPage() {
  return (
    <Seccion>
      <Breadcrumbs
        items={[
          { label: "Hidrotecnos", href: "/hidrotecnos/" },
          { label: "Privacidad y cookies", href: "/privacidad/" },
        ]}
      />

      <Encabezado
        nivel={1}
        titulo={TITULO}
        entrada="Esta política explica qué datos recoge Hidrotecnos a través de este sitio, para qué se usan, con quién se comparten, cuánto tiempo se guardan y cómo puedes controlarlo. Está escrita para describir lo que el sitio hace de verdad."
        className="mt-5"
      />
      <p className="mt-3 text-sm text-ink-subtle">
        Última actualización: 15 de noviembre de 2026.
      </p>

      <nav aria-label="Contenido de la política" className="measure mt-8">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-subtle">
          Contenido
        </h2>
        <ol className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {INDICE.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="toque-lista text-brand-deep underline-offset-4 hover:underline"
              >
                <span className="mr-2 text-ink-subtle">{i + 1}.</span>
                {item.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="measure mx-auto mt-10 text-center space-y-10">
        <section id="responsable" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">1. Quién es el responsable</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            El responsable del tratamiento es{" "}
            <strong className="text-ink">{site.legalName}</strong>, que opera
            comercialmente como <strong className="text-ink">{site.name}</strong>.
            Su domicilio es {direccionNegocio.calle},{" "}
            {direccionNegocio.referencia}, {direccionNegocio.ciudad},{" "}
            {direccionNegocio.region}.
          </p>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Para cualquier asunto relacionado con tus datos, escribe a{" "}
            <a href={`mailto:${site.contact.email}`} className="link-inline">
              {site.contact.email}
            </a>{" "}
            o llama al{" "}
            <a href={`tel:${site.contact.phone}`} className="link-inline">
              {site.contact.phoneDisplay}
            </a>
            . Es el mismo canal para todo: consultas comerciales, servicio
            técnico y privacidad.
          </p>
        </section>

        <section id="datos" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">2. Qué información recogemos</h2>

          <h3 className="mt-6 text-[19px] font-black leading-snug text-brand-deep">
            2.1. La que nos facilitas tú
          </h3>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Cuando rellenas un formulario en este sitio nos das tu nombre y tu
            teléfono y, si quieres, tu correo electrónico. Según el formulario,
            también puede pedirte el nombre de tu empresa, cuántas personas van a
            usar el equipo, qué tipo de espacio es, qué equipo tienes o qué
            avería sufres, tu zona y un mensaje.
          </p>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Darlos es voluntario. Si prefieres no escribirlos, puedes llamar o
            escribir por WhatsApp con los mismos resultados.
          </p>

          <h3 className="mt-6 text-[19px] font-black leading-snug text-brand-deep">
            2.2. La que se genera al navegar
          </h3>
          <ul className="mt-2 space-y-3 leading-relaxed text-ink-muted">
            <li>
              <strong className="text-ink">La cookie de tu decisión.</strong>{" "}
              Guardamos una sola cookie propia,{" "}
              <code className="rounded bg-surface-sunken px-1.5 py-0.5 text-sm">
                {COOKIE_CONSENTIMIENTO}
              </code>
              , durante {diasCookie} días. Contiene tu decisión sobre la
              medición, la fecha y la versión del texto que viste.
            </li>
            <li>
              <strong className="text-ink">La medición de las visitas.</strong>{" "}
              Si no has pedido que no se te rastree, medimos las visitas con dos
              herramientas: Google Tag Manager, que carga las etiquetas de
              medición de Google, y el pixel de Meta con su API de conversiones.
              Sirven para saber de dónde llega la gente y si la publicidad
              funciona.
            </li>
            <li>
              <strong className="text-ink">Los registros del servidor.</strong>{" "}
              Como cualquier sitio web, el servidor donde vive este guarda
              registros técnicos: la dirección IP, la fecha y la hora, la página
              solicitada y el navegador. Sirven para diagnosticar fallos y para
              detectar abusos.
            </li>
          </ul>

          <h3 className="mt-6 text-[19px] font-black leading-snug text-brand-deep">2.3. La que no recogemos</h3>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Este sitio no tiene área de cliente, ni cuentas de usuario, ni pagos
            en línea, así que no guardamos contraseñas ni datos de tarjetas. No
            recogemos datos sensibles (salud, religión, origen étnico, opiniones
            políticas, datos biométricos) ni datos de menores de edad.
          </p>
        </section>

        <section id="finalidades" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">3. Para qué la usamos</h2>
          <ul className="mt-3 space-y-2 leading-relaxed text-ink-muted">
            <li>Responder tu consulta y preparar una propuesta ajustada a tu caso.</li>
            <li>
              Coordinar la instalación, el mantenimiento y cualquier visita
              técnica.
            </li>
            <li>Facturar y mantener la relación comercial.</li>
            <li>
              Medir la publicidad, solo si no has pedido que no se te rastree.
            </li>
            <li>
              Mantener el sitio funcionando y seguro, a partir de los registros
              técnicos.
            </li>
            <li>Cumplir las obligaciones legales que nos correspondan.</li>
          </ul>
          <p className="mt-4 leading-relaxed text-ink-muted">
            No usamos tus datos para nada que no esté en esta lista.
          </p>
        </section>

        <section id="base" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">4. Cómo se decide el tratamiento</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            <strong className="text-ink">Los formularios.</strong> Los datos
            viajan porque tú pulsas «enviar». Si no los envías, no los tenemos.
          </p>
          <p className="mt-3 leading-relaxed text-ink-muted">
            <strong className="text-ink">La cookie y la medición.</strong> La
            cookie de consentimiento es necesaria para recordar tu decisión, así
            que se guarda siempre. La medición, en cambio,{" "}
            <strong className="text-ink">
              está activa hasta que pides que no
            </strong>
            : no hay que hacer nada para que funcione, y tampoco para apagarla.
            El botón «No rastrear» del aviso, o el de esta misma página, la
            apagan al momento y dejan de enviarse datos.
          </p>
          <p className="mt-3 panel-tinte p-4 leading-relaxed text-ink-muted">
            Es una decisión deliberada y conviene decirla con claridad: este
            sitio no te pregunta antes de medir. Te lo avisa y te da el botón
            para desactivarlo en cualquier momento, sin justificarte y sin
            volver a preguntarte.
          </p>
        </section>

        <section id="destinatarios" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">5. Con quién se comparte</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Solo con los proveedores que hacen falta para que el sitio funcione:
          </p>
          <ul className="mt-3 space-y-3">
            <li className="leading-relaxed text-ink-muted">
              <strong className="text-ink">Resend.</strong> Es el servicio que
              entrega por correo la consulta que envías. Recibe el contenido del
              formulario. Sin él no sabríamos que escribiste.
            </li>
            <li className="leading-relaxed text-ink-muted">
              <strong className="text-ink">
                Meta, salvo que pidas que no se te rastree.
              </strong>{" "}
              Recibe los datos de medición descritos en el apartado 2. Si pulsas
              «No rastrear», deja de recibir cualquier dato nuevo.
            </li>
            <li className="leading-relaxed text-ink-muted">
              <strong className="text-ink">
                Google, salvo que pidas que no se te rastree.
              </strong>{" "}
              El sitio usa Google Tag Manager, el contenedor desde el que se
              cargan las etiquetas de medición de Google. Recibe la página que
              visitas, un identificador de sesión y datos técnicos del navegador.
              No recibe tu nombre, tu correo ni tu teléfono.
            </li>
            <li className="leading-relaxed text-ink-muted">
              <strong className="text-ink">El proveedor de alojamiento.</strong>{" "}
              Guarda los registros técnicos del servidor y el contenido del
              sitio.
            </li>
            <li className="leading-relaxed text-ink-muted">
              <strong className="text-ink">Autoridades.</strong> Solo si existe
              un requerimiento legal o una orden judicial.
            </li>
          </ul>
          <p className="mt-4 leading-relaxed text-ink-muted">
            Tus datos no se venden, no se alquilan y no se ceden a nadie para que
            haga publicidad por su cuenta.
          </p>
        </section>

        <section id="cookies" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">6. Cookies</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Una cookie es un archivo pequeño que un sitio deja en tu navegador
            para recordar algo. Este sitio usa muy pocas, y ninguna para
            identificarte por tu nombre.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Cookies que puede usar este sitio
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="border-b border-line p-3 font-bold text-brand-deep">
                    Nombre
                  </th>
                  <th scope="col" className="border-b border-line p-3 font-bold text-brand-deep">
                    Para qué
                  </th>
                  <th scope="col" className="border-b border-line p-3 font-bold text-brand-deep">
                    Duración
                  </th>
                  <th scope="col" className="border-b border-line p-3 font-bold text-brand-deep">
                    Titular
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="border-b border-line p-3 font-mono text-xs font-normal text-ink">
                    {COOKIE_CONSENTIMIENTO}
                  </th>
                  <td className="border-b border-line p-3 text-ink-muted">
                    Recordar tu decisión sobre la medición.
                  </td>
                  <td className="border-b border-line p-3 text-ink-muted">
                    {diasCookie} días
                  </td>
                  <td className="border-b border-line p-3 text-ink-muted">
                    Hidrotecnos
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b border-line p-3 font-mono text-xs font-normal text-ink">
                    _fbp, _fbc
                  </th>
                  <td className="border-b border-line p-3 text-ink-muted">
                    Saber de qué anuncio o publicación vienes. Solo si no pediste
                    que no se te rastree.
                  </td>
                  <td className="border-b border-line p-3 text-ink-muted">
                    La que fija Meta, 90 días por defecto
                  </td>
                  <td className="border-b border-line p-3 text-ink-muted">Meta</td>
                </tr>
                <tr>
                  <th scope="row" className="border-b border-line p-3 font-mono text-xs font-normal text-ink">
                    _ga, _ga_*
                  </th>
                  <td className="border-b border-line p-3 text-ink-muted">
                    Distinguir una visita de otra y recordar que ya estuviste,
                    para no contar dos veces a la misma persona. Solo si no
                    pediste que no se te rastree.
                  </td>
                  <td className="border-b border-line p-3 text-ink-muted">
                    Hasta 2 años
                  </td>
                  <td className="border-b border-line p-3 text-ink-muted">Google</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 leading-relaxed text-ink-muted">
            No usamos cookies de publicidad de otros proveedores ni botones
            sociales que rastreen tu visita antes de que pulses. Puedes borrar
            las cookies desde tu navegador en cualquier momento; al hacerlo, este
            sitio volverá a mostrarte el aviso.
          </p>
        </section>

        <section id="conservacion" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">7. Cuánto tiempo se guarda</h2>
          <ul className="mt-3 space-y-2 leading-relaxed text-ink-muted">
            <li>
              <strong className="text-ink">Las consultas:</strong> mientras sean
              útiles para atenderte y para llevar la relación comercial, y
              después el plazo que exija la ley.
            </li>
            <li>
              <strong className="text-ink">La cookie de consentimiento:</strong>{" "}
              {diasCookie} días, y pasado ese plazo se te vuelve a preguntar.
            </li>
            <li>
              <strong className="text-ink">Los registros del servidor:</strong>{" "}
              el plazo que fija el proveedor de alojamiento.
            </li>
          </ul>
        </section>

        <section id="seguridad" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">8. Cómo la protegemos</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            El sitio se sirve siempre por HTTPS. Envía cabeceras de seguridad que
            impiden incrustarlo en otra web, ejecutar scripts externos y enviar
            los formularios a otro destino. El acceso a las consultas está
            limitado a quien las necesita para responderte.
          </p>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Antes de enviar a Meta el correo o el teléfono que dejaste en un
            formulario, se cifran con SHA-256. Es lo que Meta exige, y significa
            que viajan como una huella y no como el dato legible.
          </p>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Ningún sistema es infalible. Si ocurriera un incidente que afectara a
            tus datos, te lo comunicaríamos por los medios de contacto que
            tengamos.
          </p>
        </section>

        <section id="derechos" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">9. Tus derechos</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            La Ley 81 de 2019 de Protección de Datos Personales de Panamá te
            reconoce, entre otros, el derecho a:
          </p>
          <ul className="mt-3 space-y-2 leading-relaxed text-ink-muted">
            <li>Saber qué datos tenemos sobre ti y de dónde salieron.</li>
            <li>Pedir que los corrijamos si están mal.</li>
            <li>Pedir que los eliminemos cuando ya no sean necesarios.</li>
            <li>Oponerte a un uso concreto y retirar tu consentimiento.</li>
            <li>Recibir tus datos en un formato que puedas reutilizar.</li>
          </ul>
          <p className="mt-4 leading-relaxed text-ink-muted">
            Para ejercerlos, escribe a{" "}
            <a href={`mailto:${site.contact.email}`} className="link-inline">
              {site.contact.email}
            </a>{" "}
            diciendo qué quieres. No hace falta un formulario ni una fórmula.
          </p>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Si consideras que no te hemos atendido bien, puedes reclamar ante la
            Autoridad Nacional de Transparencia y Acceso a la Información de
            Panamá (ANTAI).
          </p>
        </section>

        <section id="menores" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">10. Menores de edad</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Este sitio no está dirigido a menores de 18 años y no recogemos sus
            datos a sabiendas. Si eres padre, madre o tutor y sabes que un menor
            nos dejó información, escríbenos y la borramos.
          </p>
        </section>

        <section id="terceros" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">11. Enlaces a otros sitios</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            El sitio enlaza a nuestras cuentas de Facebook e Instagram, a
            WhatsApp y a Google Maps. Al pulsar esos enlaces sales de esta web y
            pasas a un servicio con sus propias políticas, que no controlamos.
            Léelas antes de darles datos.
          </p>
        </section>

        <section id="senales" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">12. Señales del navegador</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Algunos navegadores envían la señal «No rastrear» o «Global Privacy
            Control». Este sitio no las interpreta automáticamente: la decisión
            se toma con el botón de cookies, que es el que se guarda y el que
            respeta el código. Si prefieres que se respeten también esas señales,
            dínoslo y lo valoramos.
          </p>
        </section>

        <section id="cambios" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">13. Cambios en esta política</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Si cambia lo que hace el sitio, cambia esta página y la fecha del
            principio. No publicamos una versión nueva sin decirlo ahí.
          </p>
        </section>

        <section id="contacto" className="scroll-mt-28">
          <h2 className="text-[26px] font-bold leading-tight text-brand-deep">14. Contacto</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            {site.legalName}
            <br />
            {direccionNegocio.calle}, {direccionNegocio.referencia}
            <br />
            {direccionNegocio.ciudad}, {direccionNegocio.region}, Panamá
            <br />
            <a href={`mailto:${site.contact.email}`} className="link-inline">
              {site.contact.email}
            </a>
            <br />
            <a href={`tel:${site.contact.phone}`} className="link-inline">
              {site.contact.phoneDisplay}
            </a>
          </p>
        </section>

        <section className="panel-tinte p-6">
          <h2 className="text-[22px] font-bold leading-tight text-brand-deep">Cambiar tu decisión</h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Puedes volver a decidir cuando quieras, sin tener que buscarlo.
          </p>
          <ConsentPreferencesButton className="mt-4 rounded-[12px] border border-brand-deep/50 bg-surface px-5 py-2.5 font-bold text-brand-deep transition-colors hover:bg-brand-50" />
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: TITULO,
          description: DESCRIPCION,
          url: `${site.url}/privacidad/`,
          inLanguage: "es-PA",
          dateModified: "2026-11-15",
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
        }}
      />
    </Seccion>
  );
}

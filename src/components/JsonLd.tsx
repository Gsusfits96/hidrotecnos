/**
 * Inyector de datos estructurados.
 *
 * Se usa un componente en vez de repetir `dangerouslySetInnerHTML` por todo el
 * sitio, y así queda en un solo lugar la decisión de serializar con
 * JSON.stringify sobre objetos construidos en el servidor.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

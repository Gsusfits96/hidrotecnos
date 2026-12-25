# Hidrotecnos Panamá

Sitio de Hidrotecnos desarrollado con Next.js, React y TypeScript.

## Desarrollo

Instala Node.js 22 o 24 y ejecuta los siguientes comandos en la raíz del proyecto.

```sh
npm ci
npm run dev
```

La versión local está disponible en [localhost](http://localhost:3000/).
El contenido se lee desde el repositorio. La compilación descarga la fuente Lato.

## Contenido

- `content/aprobadas/` contiene el HTML de las páginas y su índice de rutas y metadatos.
- `content/aprobadas.config.json` define las rutas y redirecciones del sitio.
- `public/` contiene las imágenes, los estilos, los scripts y las descargas públicas.
- `content/wp-export/` conserva el contenido necesario para la navegación heredada.

## Configuración

Para desarrollo local, copia `.env.example` a `.env.local` y añade únicamente los valores necesarios. En Vercel, configura las variables por entorno en el panel del proyecto. Las variables que empiezan por `NEXT_PUBLIC_` son visibles en el navegador.

La entrega de formularios por correo requiere `RESEND_API_KEY`, `LEAD_EMAIL_TO` y `LEAD_EMAIL_FROM`. Comprueba el dominio de envío y el destinatario al configurar un nuevo entorno.

## Comprobaciones

`npm run ci` comprueba los tipos, las calculadoras, los formularios y el consentimiento, y genera la versión de producción. Para probar esa versión localmente, ejecuta `npm start`.

Con Python 3.10 o posterior, `npm run verify:fichas` y `npm run verify:precios` contrastan las especificaciones y los importes con los datos de referencia de `audit/datos/`. Al actualizar un modelo, coteja las cifras y los sellos con su ficha y registra el SHA-256 del documento de origen.

## Despliegue

Vercel detecta Next.js desde la raíz. La rama de producción es `main`. Los originales de edición y las copias de seguridad se mantienen fuera del repositorio.

Desarrollo por [Nexgenpixels](https://nexgenpixels.com).

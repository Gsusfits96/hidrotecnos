import SellosCertificacion from "@/components/SellosCertificacion";

/**
 * Franja de confianza del héroe.
 *
 * Va debajo de la llamada a la acción principal y enseña lo único que hoy se
 * puede enseñar sin inventar: los sellos que el cliente publica en su propia
 * web, más la norma contra la que declara medir el agua.
 *
 * Sobre los sellos, que es lo que cambió:
 *
 *  · **Ya no llevan ficha blanca.** Se pusieron porque se daba por hecho que los
 *    archivos traían fondos claros. Al medir el canal alfa resultó lo contrario:
 *    los cinco son azul sobre transparente. La ficha los recortaba del fondo sin
 *    proteger nada.
 *  · **Aviso para quien la monte sobre un fondo oscuro.** Esta franja se diseñó
 *    para ir sobre el vídeo del héroe. Los sellos son azul profundo, así que
 *    sobre un fondo oscuro pierden contraste: si algún día se usa así, hay que
 *    envolver el grupo en un panel claro en vez de devolver el recuadro a cada
 *    sello.
 *  · **Sí llevan nombre visible.** Está dentro de las propias imágenes; mostrarlo
 *    al pasar el puntero no inventa nada.
 *  · **Se dice COPANIT 21-2019**, que es un dato concreto y comprobable.
 *  · **La franja entera enlaza a la evidencia.** Quien la mire y quiera el
 *    documento lo tiene a un clic.
 *
 * Hoy no la importa ninguna página: el héroe monta `SellosCertificacion` por su
 * cuenta. Se conserva porque el diseño del héroe la contempla y porque, si vuelve
 * a montarse, debe decir lo mismo que el resto del sitio.
 */
export default function FranjaConfianza() {
  return (
    <div className="mt-6 border-t border-white/15 pt-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <p className="text-xs font-bold uppercase tracking-wide text-white/70">
          Certificaciones
        </p>

        <SellosCertificacion escala="heroe" tono="oscuro" />

        <p className="text-sm text-white/80">
          Ensayos declarados contra{" "}
          <strong className="font-bold text-white">COPANIT 21-2019</strong>
        </p>

        <a
          href="/calidad/"
          className="toque text-sm font-bold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
        >
          Ver la evidencia
        </a>
      </div>
    </div>
  );
}

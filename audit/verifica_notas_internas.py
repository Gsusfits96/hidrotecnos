#!/usr/bin/env python3
"""Revisa que el HTML servido no contenga notas internas."""
from __future__ import annotations

import html as html_mod
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONSTRUIDO = ROOT / ".next" / "server" / "app"
PUBLICO = ROOT / "public"

# Lo que se sirve desde public/ sin pasar por el HTML. Solo texto: los SVG y los
# binarios no llevan prosa que revisar.
SUFIJOS_PUBLICOS = {".txt", ".md", ".json", ".xml", ".webmanifest"}

# Frases que hablan de lo que nos falta a nosotros, no de lo que tiene quien lee.
# Sin acentos ni mayúsculas: el texto se normaliza antes de comparar.
#
# La lista es corta a propósito. «Del cliente» o «el cliente no» serían candidatas
# obvias, pero aparecen en la prosa heredada de los 76 artículos, donde son
# legítimas: ahí «el cliente» es quien bebe el agua, no quien encargó la web. Una
# comprobación que da falsos positivos se acaba ignorando, y entonces no protege
# de nada. Solo entran frases que no significan otra cosa.
FRASES = [
    "pendiente de recibir",
    "falta por recibir",
    "esta pendiente",
    "estan pendientes",
    "en preparacion",
    "el cliente aporte",
    "el cliente entregue",
    "el cliente no ha entregado",
    "el cliente todavia no",
    "cuando el cliente entregue",
    "cuando el cliente aporte",
    "cuando llegue el documento",
    "cuando llegue el informe",
    "no se ha trasladado",
    "no se han trasladado",
    "todavia no esta publicado",
    "aun no esta publicado",
    "aun no tenemos",
    "la lista oficial esta",
    "no la ha entregado",
    "sin texto alternativo en el origen",
    "se marca como decorativa",
    "lo que falta para que",
]

QUITAR_BLOQUES = re.compile(r"<(script|style)\b[^>]*>.*?</\1>", re.S | re.I)
QUITAR_ETIQUETAS = re.compile(r"<[^>]+>")
ESPACIOS = re.compile(r"\s+")
META_DESCRIPCION = re.compile(
    r"""<meta[^>]+(?:name|property)=["'](?:description|og:description|"""
    r"""twitter:description)["'][^>]*content=["']([^"']*)["']""",
    re.I,
)


def normaliza(texto: str) -> str:
    """Sin acentos y en minúsculas, para que «está» y «esta» se comparen igual."""
    sin_acentos = unicodedata.normalize("NFD", texto)
    sin_acentos = "".join(c for c in sin_acentos if not unicodedata.combining(c))
    return sin_acentos.lower()


def texto_visible(marcado: str) -> str:
    sin_bloques = QUITAR_BLOQUES.sub(" ", marcado)
    sin_etiquetas = QUITAR_ETIQUETAS.sub(" ", sin_bloques)
    return ESPACIOS.sub(" ", html_mod.unescape(sin_etiquetas)).strip()


def trozo(texto: str, desde: int, hasta: int, margen: int = 60) -> str:
    inicio = max(0, desde - margen)
    fin = min(len(texto), hasta + margen)
    return ("…" if inicio else "") + texto[inicio:fin].strip() + ("…" if fin < len(texto) else "")


def main() -> int:
    if not CONSTRUIDO.is_dir():
        print("!! no hay compilación; ejecuta `npm run build` antes")
        return 1

    paginas = sorted(CONSTRUIDO.rglob("*.html"))
    publicos = (
        sorted(
            p
            for p in PUBLICO.rglob("*")
            if p.is_file() and p.suffix.lower() in SUFIJOS_PUBLICOS
        )
        if PUBLICO.is_dir()
        else []
    )
    if not paginas and not publicos:
        print("!! la compilación no tiene HTML ni hay archivos públicos")
        return 1

    fallos: list[str] = []
    print(
        f"revisando {len(paginas)} páginas construidas "
        f"y {len(publicos)} archivos servidos desde public/\n"
    )

    for pagina in publicos:
        ruta = pagina.relative_to(ROOT)
        crudo = pagina.read_text(encoding="utf-8", errors="replace")
        for frase in FRASES:
            posicion = normaliza(crudo).find(frase)
            if posicion != -1:
                fallos.append(
                    f"{ruta}: «{frase}»\n      {trozo(crudo, posicion, posicion + len(frase))}"
                )

    for pagina in paginas:
        ruta = pagina.relative_to(CONSTRUIDO)
        crudo = pagina.read_text(encoding="utf-8", errors="replace")

        objetos = [(ruta, texto_visible(crudo))]
        for descripcion in META_DESCRIPCION.findall(crudo):
            if descripcion.strip():
                objetos.append((f"{ruta} (descripción)", html_mod.unescape(descripcion)))

        for donde, texto in objetos:
            plano = normaliza(texto)
            vistos: set[str] = set()
            for frase in FRASES:
                posicion = plano.find(frase)
                if posicion == -1 or frase in vistos:
                    continue
                vistos.add(frase)
                fallos.append(
                    f"{donde}: «{frase}»\n      {trozo(texto, posicion, posicion + len(frase))}"
                )

    print("=" * 70)
    if fallos:
        print(f"FALLOS: {len(fallos)} notas internas publicadas\n")
        for fallo in fallos:
            print(f"  - {fallo}")
        print()
        print("Conserva las notas de revisión en documentación privada.")
        return 1

    print("RESULTADO: ninguna página publica notas sobre lo que nos falta")
    return 0


if __name__ == "__main__":
    sys.exit(main())

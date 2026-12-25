#!/usr/bin/env python3
"""Comprueba que no se publique ni un guion largo.

Regla del proyecto: **el guion largo (—) no se usa.** Ni en el texto de las
páginas, ni en los metadatos, ni en los datos estructurados, ni en el mensaje de
la consola del navegador.

Se revisa lo que se sirve, no el código fuente. La regla es sobre lo que lee el
visitante, y leer el HTML construido es comprobar exactamente eso. Mirar el
código daría además un falso positivo con el propio carácter, que aquí dentro
aparece a propósito, en la lista de lo prohibido.

Por eso se leen el HTML construido y los archivos de `public/`.

El HTML se lee **en crudo**, sin quitarle las etiquetas. Ahí van dentro los
atributos —`alt`, `title`, las descripciones—, los datos estructurados JSON-LD y
el bloque que React incrusta con las props de los componentes de cliente, que es
donde viaja el texto del mensaje de consola.

Sale con código 1 si encuentra alguno.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONSTRUIDO = ROOT / ".next"
PUBLICO = ROOT / "public"

# Los dos guiones tipográficos. Se informan por separado porque no son lo mismo:
# el largo es el que se prohíbe, el medio suele venir de un rango mal escrito.
PROHIBIDOS = {"—": "guion largo", "–": "guion medio"}

SUFIJOS_TEXTO = {".txt", ".md", ".json", ".xml", ".webmanifest", ".html"}

# Todo lo que se sirve y es texto. En `.next` no se miran los `.js`: ahí el guion
# puede venir de React o de Next, que no son nuestros. El texto que ve el
# visitante ya está en el HTML, que sí se revisa.
SERVIDOS = (CONSTRUIDO / "server" / "app", PUBLICO)


def trozo(texto: str, posicion: int, margen: int = 70) -> str:
    inicio = max(0, posicion - margen)
    fin = min(len(texto), posicion + margen)
    limpio = texto[inicio:fin].replace("\n", " ")
    return ("…" if inicio else "") + limpio.strip() + ("…" if fin < len(texto) else "")


def revisa(ruta: Path, nombre: str, hallazgos: dict[str, list[str]]) -> None:
    try:
        texto = ruta.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return
    for caracter, etiqueta in PROHIBIDOS.items():
        posicion = texto.find(caracter)
        while posicion != -1:
            hallazgos[etiqueta].append(f"{nombre}: {trozo(texto, posicion)}")
            posicion = texto.find(caracter, posicion + 1)


def main() -> int:
    if not CONSTRUIDO.is_dir():
        print("!! no hay compilación; ejecuta `npm run build` antes")
        return 1

    hallazgos: dict[str, list[str]] = {etiqueta: [] for etiqueta in PROHIBIDOS.values()}
    contadas = 0

    for raiz in SERVIDOS:
        if not raiz.is_dir():
            continue
        for archivo in sorted(raiz.rglob("*")):
            if not archivo.is_file() or archivo.suffix.lower() not in SUFIJOS_TEXTO:
                continue
            revisa(archivo, str(archivo.relative_to(ROOT)), hallazgos)
            contadas += 1

    print(f"revisados {contadas} archivos servidos\n")
    print("=" * 70)

    total = 0
    for etiqueta, lista in hallazgos.items():
        if not lista:
            continue
        total += len(lista)
        print(f"\n{etiqueta.upper()}: {len(lista)}")
        vistos: set[str] = set()
        for hallazgo in lista:
            if hallazgo in vistos:
                continue
            vistos.add(hallazgo)
            print(f"  · {hallazgo}")
        if len(vistos) < len(lista):
            print(f"  … y {len(lista) - len(vistos)} repeticiones más")

    if total:
        print()
        print("Sustituye el guion largo por coma, dos puntos, punto o paréntesis,")
        print("según lo que pida la frase. Nunca por otro guion.")
        return 1

    print("RESULTADO: no se publica ningún guion largo ni medio")
    return 0


if __name__ == "__main__":
    sys.exit(main())

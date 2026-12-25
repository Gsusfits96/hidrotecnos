#!/usr/bin/env python3
"""Contrasta cada importe con las cifras de las publicaciones citadas."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TABLA = ROOT / "src" / "lib" / "precios.ts"
FUENTE = ROOT / "audit" / "datos" / "importes.json"

problemas: list[str] = []

if not TABLA.exists():
    print(f"FALTA la tabla de precios: {TABLA}")
    sys.exit(1)

fuente_ts = TABLA.read_text(encoding="utf-8")

# Cada entrada de preciosPublicados es un objeto plano. Se corta por la clave,
# que es el primer campo de cada uno.
bloques = re.findall(
    r"\{\s*\n\s*clave:\s*\"([^\"]+)\",(.*?)\n  \},", fuente_ts, re.S
)
if not bloques:
    print("No se pudo leer ninguna entrada de src/lib/precios.ts")
    sys.exit(1)


def campo(texto: str, nombre: str) -> str | None:
    """Valor de un campo de texto, aunque el literal salte de línea."""
    m = re.search(rf"{nombre}:\s*(?:\n\s*)?\"([^\"]*)\"", texto)
    return m.group(1) if m else None


precios = []
for clave, cuerpo in bloques:
    importe = campo(cuerpo, "importe")
    m = re.search(r"publicaciones:\s*\[([0-9,\s]+)\]", cuerpo)
    if not importe or not m:
        problemas.append(f"{clave}: entrada sin importe o sin publicaciones")
        continue
    precios.append(
        {
            "clave": clave,
            "equipo": campo(cuerpo, "equipo") or clave,
            "importe": importe,
            "publicaciones": [int(n) for n in m.group(1).split(",") if n.strip()],
        }
    )

posts = json.loads(FUENTE.read_text(encoding="utf-8"))

print(f"entradas en la tabla de precios: {len(precios)}")
print("=" * 78)


for p in precios:
    citadas = p["publicaciones"]
    confirmadas = [
        i
        for i in citadas
        if p["importe"].replace(",", ".") in posts.get(str(i), [])
    ]

    ok = len(confirmadas) > 0
    print(f"\n{'ok  ' if ok else 'FALLA'} {p['equipo']}")
    print(f"      importe      {p['importe']}")
    print(f"      citadas      {citadas}")
    print(f"      confirmadas  {confirmadas or 'NINGUNA'}")

    if not ok:
        problemas.append(
            f"«{p['equipo']}» publica {p['importe']} pero ninguna de las "
            f"publicaciones {citadas} lo contiene"
        )
    elif len(confirmadas) != len(citadas):
        faltan = [i for i in citadas if i not in confirmadas]
        problemas.append(
            f"«{p['equipo']}»: la publicación {faltan} está citada pero no "
            f"contiene {p['importe']}"
        )

print("\n" + "=" * 78)
if problemas:
    print(f"PROBLEMAS: {len(problemas)}")
    for problema in problemas:
        print(f"  - {problema}")
    sys.exit(1)

print(f"Los {len(precios)} importes de la tabla coinciden con las publicaciones citadas.")

#!/usr/bin/env python3
"""Comprueba que el rastreo de archivos de Next incluya los datos de contenido.

Sin esto, en Vercel las funciones que leen content/*.json con fs fallarian con
ENOENT, aunque en local funcionen porque el arbol completo esta presente.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SERVER = ROOT / ".next" / "server"

traces = sorted(SERVER.rglob("*.nft.json"))
print(f"archivos de rastreo generados: {len(traces)}")

buscados = ["migration-map.json", "redirects.json", "posts.json"]
resumen: dict[str, int] = {b: 0 for b in buscados}

for t in traces:
    try:
        data = json.loads(t.read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        continue
    for f in data.get("files", []):
        for b in buscados:
            if f.endswith(b):
                resumen[b] += 1

print()
print("cuantas funciones incluyen cada archivo:")
for b, n in resumen.items():
    estado = "ok" if n > 0 else "FALTA"
    print(f"  {b:24} {n:4}  {estado}")

print()
# El rastreo de la ruta dinamica es el que importa: es la que se ejecuta en
# caliente cuando llega una URL no generada, y la que revalida con ISR.
dyn = [t for t in traces if "[group]" in str(t) or "group" in t.name]
print(f"archivos de rastreo de rutas con [group]: {len(dyn)}")
for t in dyn[:6]:
    print(f"  {t.relative_to(SERVER)}")

print()
print("iconos generados:")
for name in ("icon.png", "apple-icon.png"):
    hits = list(SERVER.rglob(f"*{name}*"))
    print(f"  {name}: {'si' if hits else 'no'} ({len(hits)} coincidencias)")

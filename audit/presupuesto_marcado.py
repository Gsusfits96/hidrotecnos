#!/usr/bin/env python3
"""Vigila el peso de las páginas para que no se cuele contenido sin limpiar.

Qué mide y por qué mide eso.

El presupuesto original sumaba bytes de HTML sin comprimir con un tope único de
100 KB. Falsó una alarma en los dos hubs de audiencia —182 KB y 122 KB— y
ninguno de los dos es un problema: lo que viaja por la red es el HTML
comprimido, y esas páginas se quedan en 16 KB y 12 KB, porque las tarjetas se
repiten y el compresor las aprovecha.

Así que se miden dos cosas distintas, cada una para lo que sirve:

  · **Transferencia (gzip)** — lo que realmente descarga una persona. Es el
    límite que de verdad protege de un sitio lento, y vale para toda página.
  · **Marcado en crudo** — sirve para detectar contenido heredado que se coló,
    que es el motivo por el que existía este control. Se cuenta por página más
    una holgura por enlace: una página que lista 70 artículos tiene 70 tarjetas
    y no puede medirse con el mismo rasero que un artículo.

Sin esa holgura, cualquier listado legítimo rompe la construcción y la salida
fácil es subir el número, que es justo lo que deja el control sin valor.
"""
import gzip
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / ".next" / "server" / "app"

# Los límites se pueden bajar por variable de entorno para comprobar que el
# control sigue saltando cuando debe. Un presupuesto que nunca falla no vigila
# nada, y eso solo se demuestra forzándolo.

# Lo máximo que debería viajar por la red en una página. El sitio está hoy en
# 16 KB como mucho, así que hay más del doble de margen antes de que salte.
LIMITE_GZIP = int(os.environ.get("LIMITE_GZIP", 40_000))

# Tope de marcado sin comprimir para una página sin listado.
LIMITE_CRUDO = int(os.environ.get("LIMITE_CRUDO", 100_000))

# Holgura por enlace: cada enlace es una tarjeta con su título y su resumen. El
# valor sale de medir el sitio: los listados están en unos 2.000 bytes por
# enlace, así que 2.500 deja margen para crecer sin tapar una degradación.
CRUDO_POR_ENLACE = int(os.environ.get("CRUDO_POR_ENLACE", 2_500))

if not APP.exists():
    print(f"no hay compilación que medir en {APP}")
    sys.exit(1)


def marcado(html: str) -> str:
    """HTML sin el payload de scripts ni las hojas de estilo."""
    limpio = re.sub(r"<script\b[^>]*>[\s\S]*?</script>", "", html, flags=re.I)
    return re.sub(r"<style\b[^>]*>[\s\S]*?</style>", "", limpio, flags=re.I)


filas = []
for ruta in sorted(APP.rglob("*.html")):
    cuerpo = marcado(ruta.read_text(encoding="utf-8", errors="replace"))
    bytes_crudo = len(cuerpo.encode("utf-8"))
    bytes_gzip = len(gzip.compress(cuerpo.encode("utf-8"), 9))
    enlaces = len(set(re.findall(r'href="(/[^"#?]*/)"', cuerpo)))
    filas.append(
        {
            "nombre": ruta.relative_to(APP).as_posix(),
            "crudo": bytes_crudo,
            "gzip": bytes_gzip,
            "enlaces": enlaces,
            "tope": LIMITE_CRUDO + enlaces * CRUDO_POR_ENLACE,
        }
    )

print(f"{'gzip':>7} {'crudo':>9} {'tope':>9}  pagina")
print("-" * 74)
for f in sorted(filas, key=lambda f: f["crudo"], reverse=True)[:5]:
    print(f"{f['gzip']:7} {f['crudo']:9} {f['tope']:9}  {f['nombre']}")

problemas = []
for f in filas:
    if f["gzip"] > LIMITE_GZIP:
        problemas.append(
            f"{f['nombre']}: {f['gzip']} bytes comprimidos, por encima de {LIMITE_GZIP}"
        )
    if f["crudo"] > f["tope"]:
        problemas.append(
            f"{f['nombre']}: {f['crudo']} bytes de marcado para "
            f"{f['enlaces']} enlaces, por encima de {f['tope']}"
        )

print()
if problemas:
    print(f"PROBLEMAS: {len(problemas)}")
    for p in problemas:
        print(f"  - {p}")
    sys.exit(1)

peor_gzip = max(f["gzip"] for f in filas)
print(
    f"{len(filas)} páginas. La más pesada viaja en {peor_gzip} bytes comprimidos "
    f"(límite {LIMITE_GZIP}) y ninguna supera su tope de marcado."
)

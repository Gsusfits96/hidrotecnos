#!/usr/bin/env python3
"""Comprueba que la firma y los mensajes de consola llegan de verdad al navegador.

El riesgo concreto: `removeConsole` borra del paquete del navegador las llamadas
a console que no estén excluidas. Un mensaje escrito con console.log desaparece
en la compilación y nadie se entera hasta abrir la consola y no ver nada. Por eso
esto se comprueba sobre los archivos compilados, no sobre el código fuente.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHUNKS = ROOT / ".next" / "static" / "chunks"
APP = ROOT / ".next" / "server" / "app"

fallos: list[str] = []

if not CHUNKS.exists():
    print("!! no hay compilación. Ejecuta `npx next build` primero.")
    sys.exit(1)

print("=" * 74)
print("1) EL MENSAJE SOBREVIVE A LA COMPILACIÓN")
print("=" * 74)

js = sorted(CHUNKS.rglob("*.js"))
print(f"  archivos js del navegador: {len(js)}")

# El mensaje viaja por dos caminos distintos y hay que comprobar los dos:
#   - el componente y la llamada a console.warn van en el chunk de JS
#   - el TEXTO llega como propiedad desde el servidor, así que vive en el payload
#     de la página, no en el chunk. Buscar solo en el JS daría un falso negativo.
chunks_txt = "\n".join(f.read_text(encoding="utf-8", errors="replace") for f in js)
paginas_html = sorted(APP.rglob("*.html"))
html_txt = (
    (APP / "index.html").read_text(encoding="utf-8", errors="replace")
    if paginas_html
    else ""
)
todo = chunks_txt + "\n" + html_txt

marcas = {
    "cabecera de marca (NEXGENPIXELS)": "NEXGENPIXELS",
    "aviso de seguridad (Alto.)": "Esto es una consola para desarrolladores",
    "el dominio": "nexgenpixels.com",
    "llamada a console.log": "console.log",
}

for etiqueta, aguja in marcas.items():
    presente = aguja in todo
    if not presente:
        fallos.append(f"no llegó al navegador: {etiqueta}")
    donde = (
        "js" if aguja in chunks_txt else ("payload de la pagina" if aguja in html_txt else "—")
    )
    print(f"  {'ok  ' if presente else 'FALTA'} {etiqueta:36} ({donde})")

# ---------------------------------------------------------------------------
# La guarda que sustituye a `removeConsole`.
#
# Se retiró esa opción para que el mensaje de la firma llegue siempre, y eso
# significa que una llamada de depuración olvidada llegaría también al
# visitante. Contar las que hay en el paquete compilado no sirve: React mete
# las suyas y el número cambia con cada versión. Se comprueba el código fuente,
# que es donde está el riesgo y donde se puede señalar el archivo exacto.
# ---------------------------------------------------------------------------
PERMITIDO = "src/components/ConsoleCredits.tsx"
con_log: list[tuple[str, int]] = []
for archivo in sorted((ROOT / "src").rglob("*.ts*")):
    rel = archivo.relative_to(ROOT).as_posix()
    if rel == PERMITIDO:
        continue
    for i, linea in enumerate(archivo.read_text(encoding="utf-8").splitlines(), 1):
        if re.search(r"console\.log\s*\(", linea):
            con_log.append((rel, i))

print()
print("  llamadas a console.log fuera de la firma:")
if con_log:
    fallos.append(
        f"{len(con_log)} console.log en el código: llegarían al visitante "
        f"porque removeConsole está desactivado"
    )
    for rel, i in con_log[:10]:
        print(f"    {rel}:{i}")
else:
    print("    ninguna: solo la firma usa console.log")

print()
print("=" * 74)
print("2) LA FIRMA EN EL PIE")
print("=" * 74)
paginas = sorted(APP.rglob("*.html"))
if not paginas:
    fallos.append("no hay páginas compiladas")
con_firma = 0
con_enlace = 0
for p in paginas:
    html = p.read_text(encoding="utf-8", errors="replace")
    if "nexgenpixels.com" in html:
        con_firma += 1
    if 'href="https://nexgenpixels.com"' in html:
        con_enlace += 1
print(f"  páginas: {len(paginas)}")
print(f"  con la firma en el pie:   {con_firma}/{len(paginas)}")
print(f"  con el enlace:            {con_enlace}/{len(paginas)}")
if con_firma != len(paginas):
    fallos.append(f"la firma solo aparece en {con_firma} de {len(paginas)} páginas")
if con_enlace != len(paginas):
    fallos.append(f"el enlace solo aparece en {con_enlace} de {len(paginas)} páginas")

print()
print("=" * 74)
print("2b) EL MENSAJE ESTÁ EN TODAS LAS PÁGINAS")
print("=" * 74)
con_msg = 0
for p in paginas:
    if "Esto es una consola para desarrolladores" in p.read_text(
        encoding="utf-8", errors="replace"
    ):
        con_msg += 1
print(f"  páginas con el aviso de seguridad: {con_msg}/{len(paginas)}")
if con_msg != len(paginas):
    fallos.append(f"el aviso solo llega en {con_msg} de {len(paginas)} páginas")

print()
print("=" * 74)
print("2c) LOS NÚMEROS DEL MENSAJE SON CIERTOS")
print("=" * 74)

home = (APP / "index.html").read_text(encoding="utf-8", errors="replace")

# Se leen del HTML servido, no del código fuente: así la comprobación detecta que
# alguien cambie el contenido y se olvide de la cifra del mensaje.
import json as _json  # noqa: E402

mapa = _json.loads((ROOT / "content" / "migration-map.json").read_text(encoding="utf-8"))
rutas_articulo = {
    p["new_path"] for p in mapa["posts"] if p["new_path"]
}
esperado_articulos = len(rutas_articulo)
esperado_redirecciones = len(
    _json.loads((ROOT / "content" / "redirects.json").read_text(encoding="utf-8"))
)

m = re.search(r"(\d+) artículos", home)
if not m:
    fallos.append("el mensaje no declara el número de artículos")
    print("  FALTA  la cifra de artículos en el mensaje")
else:
    declarado = int(m.group(1))
    ok = declarado == esperado_articulos
    if not ok:
        fallos.append(
            f"el mensaje dice {declarado} artículos y hay {esperado_articulos}"
        )
    print(f"  {'ok  ' if ok else 'MAL '} artículos: dice {declarado}, hay {esperado_articulos}")

m = re.search(r"(\d+) redirecciones heredadas", home)
if not m:
    fallos.append("el mensaje no declara el número de redirecciones")
else:
    declarado = int(m.group(1))
    ok = declarado == esperado_redirecciones
    if not ok:
        fallos.append(
            f"el mensaje dice {declarado} redirecciones y hay {esperado_redirecciones}"
        )
    print(f"  {'ok  ' if ok else 'MAL '} redirecciones: dice {declarado}, hay {esperado_redirecciones}")

print()
print("=" * 74)
print("3) METADATOS Y DATOS ESTRUCTURADOS")
print("=" * 74)

comprobaciones = [
    ('<meta name="creator"', "meta creator"),
    ('<meta name="developer"', "meta developer"),
    ("nexgenpixels.com/#organizacion", "nodo de la organización desarrolladora"),
    ('"@type":"WebSite"', "nodo WebSite"),
    ('"creator":{"@id":"https://nexgenpixels.com/#organizacion"}', "autoría declarada en WebSite"),
    ('"publisher":{"@id":"https://hidrotecnos.com/#organizacion"}', "propiedad sigue siendo del cliente"),
    ('"@type":"Organization","@id":"https://hidrotecnos.com/#organizacion"', "nodo de la organización del cliente"),
]
for aguja, etiqueta in comprobaciones:
    presente = aguja in home
    if not presente:
        fallos.append(f"falta en la portada: {etiqueta}")
    print(f"  {'ok  ' if presente else 'FALTA'} {etiqueta}")

print()
print("=" * 74)
print("4) humans.txt")
print("=" * 74)
hum = ROOT / "public" / "humans.txt"
if hum.exists():
    texto = hum.read_text(encoding="utf-8", errors="replace")
    tiene_nexgen = "Nexgenpixels" in texto
    if not tiene_nexgen:
        fallos.append("humans.txt no menciona a Nexgenpixels")
    print(f"  ok     public/humans.txt ({hum.stat().st_size} bytes), menciona al estudio: {tiene_nexgen}")
else:
    fallos.append("no existe public/humans.txt")
    print("  FALTA  public/humans.txt")

print()
print("=" * 74)
if fallos:
    print(f"RESULTADO: {len(fallos)} FALLOS")
    for f in fallos:
        print(f"  - {f}")
    sys.exit(1)
print("RESULTADO: todas las comprobaciones pasaron")

#!/usr/bin/env python3
"""Comprueba en un navegador real que la cabecera se comporta según la página.

La regla, desde el rediseño: **la cabecera es siempre blanca y sólida**, como
en el sitio que el cliente tiene en producción. Antes se volvía transparente
sobre el héroe; esa variante se retiró porque el héroe nuevo es una fotografía
clara y el texto blanco de la cabecera se perdía. Lo que se comprueba ahora es
que nadie reintroduzca la transparencia por descuido y que la portada siga
llevando la marca `[data-hero]`, que es la que usan las pruebas de móvil.

Se abre cada página con el navegador, se deja que el script se ejecute y se lee
el atributo `class` de la cabecera tal como quedó.
"""
from __future__ import annotations

import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

NAVEGADORES = ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser")
BANDERAS = (
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--no-first-run",
    "--no-default-browser-check",
    "--virtual-time-budget=6000",
    "--dump-dom",
)

fallos: list[str] = []


def puerto_libre() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def elegir_navegador() -> str:
    for nombre in NAVEGADORES:
        binario = shutil.which(nombre)
        if not binario:
            continue
        perfil = tempfile.mkdtemp(prefix="hidrotecnos-header-")
        try:
            subprocess.run(
                [binario, *BANDERAS, f"--user-data-dir={perfil}", "about:blank"],
                capture_output=True,
                text=True,
                timeout=25,
            )
        except (subprocess.TimeoutExpired, OSError):
            continue
        return binario
    print("!! ningún navegador responde; no se puede comprobar la cabecera")
    sys.exit(1)


CHROME = elegir_navegador()
PUERTO = puerto_libre()
BASE = f"http://127.0.0.1:{PUERTO}"
print(f"navegador: {CHROME}\n")

log = Path(tempfile.gettempdir()) / "hidrotecnos-cabecera.log"
manejador = log.open("w", encoding="utf-8")
servidor = subprocess.Popen(
    ["npx", "next", "start", "-p", str(PUERTO)],
    cwd=ROOT,
    stdout=manejador,
    stderr=subprocess.STDOUT,
)
listo = False
for _ in range(120):
    time.sleep(0.5)
    if servidor.poll() is not None:
        break
    try:
        with urllib.request.urlopen(f"{BASE}/robots.txt", timeout=3) as r:
            if r.status == 200:
                listo = True
                break
    except Exception:  # noqa: BLE001
        continue

if not listo:
    servidor.kill()
    print(log.read_text(encoding="utf-8", errors="replace")[-600:])
    sys.exit(1)


def clases_de_la_cabecera(ruta: str) -> str | None:
    perfil = tempfile.mkdtemp(prefix="hidrotecnos-header-")
    try:
        salida = subprocess.run(
            [CHROME, *BANDERAS, f"--user-data-dir={perfil}", f"{BASE}{ruta}"],
            capture_output=True,
            text=True,
            timeout=90,
        ).stdout
    except (subprocess.TimeoutExpired, OSError):
        return None
    m = re.search(r"<header\b[^>]*class=\"([^\"]*)\"", salida, re.I)
    return m.group(1) if m else None


try:
    print("=" * 78)
    print("LA CABECERA SEGÚN LA PÁGINA")
    print("=" * 78)

    casos = [
        ("/", False, "tiene el héroe, pero la cabecera ya no se transparenta"),
        ("/equipos/", False, "no tiene héroe"),
        ("/planes/", False, "no tiene héroe"),
        ("/privacidad/", False, "no tiene héroe"),
    ]

    for ruta, debe_ser_claro, motivo in casos:
        clases = clases_de_la_cabecera(ruta)
        if clases is None:
            fallos.append(f"{ruta}: no se pudo leer la cabecera")
            print(f"  {ruta:16} sin respuesta")
            continue

        transparente = "bg-transparent" in clases
        estado = "transparente" if transparente else "sólida"
        esperado = "transparente" if debe_ser_claro else "sólida"
        ok = transparente == debe_ser_claro

        print(f"  {'ok  ' if ok else 'MAL '} {ruta:16} {estado:14} (esperado {esperado}; {motivo})")
        if not ok:
            fallos.append(
                f"{ruta}: la cabecera quedó {estado} y debería estar {esperado}"
            )

    # El héroe tiene que llevar la marca que usan las pruebas de móvil.
    print()
    print("=" * 78)
    print("LA MARCA DEL HÉROE EN EL HTML SERVIDO")
    print("=" * 78)
    index = (ROOT / ".next" / "server" / "app" / "index.html").read_text(
        encoding="utf-8", errors="replace"
    )
    if 'data-hero="inicio"' in index:
        print("  ok   / lleva [data-hero], que es la marca del héroe")
    else:
        fallos.append("la portada no lleva la marca [data-hero]")
        print("  MAL  la portada no lleva [data-hero]")

    equipos = (ROOT / ".next" / "server" / "app" / "equipos.html").read_text(
        encoding="utf-8", errors="replace"
    )
    if "data-hero" not in equipos:
        print("  ok   /equipos/ no lleva la marca, así que no hay héroe que medir")
    else:
        fallos.append("/equipos/ lleva [data-hero] y no debería")
        print("  MAL  /equipos/ lleva [data-hero]")

finally:
    servidor.terminate()
    try:
        servidor.wait(timeout=10)
    except subprocess.TimeoutExpired:
        servidor.kill()
    manejador.close()

print()
print("=" * 78)
if fallos:
    print(f"RESULTADO: {len(fallos)} FALLOS")
    for f in fallos:
        print(f"  - {f}")
    sys.exit(1)
print("RESULTADO: la cabecera es sólida en todas las páginas")

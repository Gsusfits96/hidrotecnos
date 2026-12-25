#!/usr/bin/env python3
"""Comprueba en un navegador real que el rechazo detiene el rastreo.

Es la garantía central de un modelo de exclusión: no que el aviso exista, sino
que pulsar «No rastrear» sirva de algo. Se abre el sitio dos veces con perfiles
de navegador distintos —uno limpio y otro que ya dijo que no— y se mira si el
script de Meta llega a cargarse.

Cómo se le pone la cookie al segundo perfil sin tocar la aplicación: las cookies
no distinguen el puerto, solo el host. Así que se levanta un servidor mínimo en
otro puerto de 127.0.0.1 que la escribe, el navegador la visita, y luego entra al
sitio con esa cookie puesta.

Necesita su propia compilación: NEXT_PUBLIC_META_PIXEL_ID se incrusta en el
paquete al compilar. Por eso no está en `npm run verify` —dejaría el árbol
compilado con un identificador de pruebas— y se ejecuta a demanda.
"""
from __future__ import annotations

import http.server
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP_PORT = 3811
COOKIE_PORT = 3899
BASE = f"http://127.0.0.1:{APP_PORT}"
BASECOOKIE = f"http://127.0.0.1:{COOKIE_PORT}"
PIXEL_ID = "111111111111111"

NAVEGADORES = ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "chrome")
CHROME = next((shutil.which(n) for n in NAVEGADORES if shutil.which(n)), None)

fallos: list[str] = []
if CHROME is None:
    print("!! no hay navegador instalado. Esta comprobación lo necesita.")
    sys.exit(1)
print(f"navegador: {CHROME}\n")


def exigir(cond: bool, msg: str) -> None:
    if not cond:
        fallos.append(msg)


# ---------------------------------------------------------------------------
# El servidor que pone la cookie
# ---------------------------------------------------------------------------
COOKIE_VALOR = "v1.1700000000000.m0"


class ManejadorCookie(http.server.BaseHTTPRequestHandler):
    def do_GET(self):  # noqa: N802
        cuerpo = b"<html><body>cookie puesta</body></html>"
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header(
            "Set-Cookie",
            f"hidrotecnos_consent={COOKIE_VALOR}; Path=/; Max-Age=15552000; SameSite=Lax",
        )
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def log_message(self, *a):  # silencio
        pass


def perfil(destino: Path) -> Path:
    destino.mkdir(parents=True, exist_ok=True)
    return destino


def visitar(url: str, datos: Path, esperar_ms: int = 9000) -> str:
    cmd = [
        CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
        "--disable-dev-shm-usage", f"--user-data-dir={datos}",
        "--enable-logging=stderr", "--v=0",
        f"--virtual-time-budget={esperar_ms}", "--dump-dom", url,
    ]
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=150)
    return p.stdout + p.stderr


def carga_meta(salida: str) -> bool:
    return "connect.facebook.net" in salida or "fbevents" in salida


print("=" * 78)
print("1) COMPILAR CON UN IDENTIFICADOR DE PIXEL DE PRUEBA")
print("=" * 78)
entorno = {**__import__("os").environ, "NEXT_PUBLIC_META_PIXEL_ID": PIXEL_ID}
subprocess.run(["npx", "next", "build"], cwd=ROOT, env=entorno, capture_output=True)
print(f"  compilado con NEXT_PUBLIC_META_PIXEL_ID={PIXEL_ID}")

servidor = subprocess.Popen(
    ["npx", "next", "start", "-p", str(APP_PORT)],
    cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT,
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

cookies = socketserver.TCPServer(("127.0.0.1", COOKIE_PORT), ManejadorCookie)
hilo = threading.Thread(target=cookies.serve_forever, daemon=True)
hilo.start()

base_tmp = Path(tempfile.mkdtemp(prefix="hidrotecnos-rastreo-"))
try:
    if not listo:
        print("  el servidor no arrancó")
        sys.exit(1)

    print()
    print("=" * 78)
    print("2) VISITA LIMPIA — NO HACER NADA EQUIVALE A ACEPTAR")
    print("=" * 78)
    limpio = visitar(f"{BASE}/", perfil(base_tmp / "limpio"))
    carga = carga_meta(limpio)
    print(f"  ¿se pide el script de Meta?  {'SÍ' if carga else 'no'}")
    print(f"  ¿aparece el aviso?           {'SÍ' if 'No rastrear' in limpio else 'no'}")
    exigir(carga, "en una visita limpia NO se carga el script de Meta")
    exigir("No rastrear" in limpio, "el aviso no ofrece la opción de no ser rastreado")

    print()
    print("=" * 78)
    print("3) VISITA CON «NO RASTREAR» — NO SE DEBE CARGAR NADA")
    print("=" * 78)
    perfil_rechazo = perfil(base_tmp / "rechazo")
    # Primero se le pone la cookie, en el mismo host y otro puerto.
    visitar(f"{BASECOOKIE}/", perfil_rechazo, esperar_ms=3000)
    despues = visitar(f"{BASE}/", perfil_rechazo)
    carga2 = carga_meta(despues)
    print(f"  ¿se pide el script de Meta?  {'SÍ' if carga2 else 'no'}")
    print(f"  ¿aparece el aviso?           {'SÍ' if 'No rastrear' in despues else 'no'}")
    exigir(not carga2, "con «no rastrear» el script de Meta SE SIGUE CARGANDO")
    exigir(
        "No rastrear" not in despues,
        "el aviso vuelve a aparecer a quien ya dijo que no",
    )

    print()
    print("=" * 78)
    print("RESULTADO")
    print("=" * 78)
    if fallos:
        print(f"  {len(fallos)} FALLOS")
        for f in fallos:
            print(f"    - {f}")
    else:
        print("  El rechazo detiene el rastreo, y en una visita limpia sí se mide.")
finally:
    cookies.shutdown()
    servidor.terminate()
    try:
        servidor.wait(timeout=10)
    except subprocess.TimeoutExpired:
        servidor.kill()
    shutil.rmtree(base_tmp, ignore_errors=True)
    # Se deja el árbol compilado sin el identificador de pruebas.
    print("\n  recompilando sin el identificador de prueba ...")
    subprocess.run(["npx", "next", "build"], cwd=ROOT, capture_output=True)

sys.exit(1 if fallos else 0)

#!/usr/bin/env python3
"""Comprueba, con un navegador de verdad, que el mensaje llega a la consola.

No basta con ver la llamada dentro del paquete compilado: eso solo demuestra que
el código está ahí. Aquí se abre el sitio con un navegador en modo headless y se
lee lo que escribe en su consola.
"""
from __future__ import annotations

import os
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


# El puerto se pide al sistema en vez de fijarlo. Con un puerto fijo pasó algo
# que costó encontrar: un servidor de una ejecución anterior que había quedado
# vivo seguía escuchando ahí, la comprobación se conectaba a él y acababa
# midiendo la compilación vieja. Salió como «el CSS se sirve con el tipo MIME
# equivocado», que era cierto —el hash ya no existía— pero el fallo no estaba en
# el sitio, sino en a quién le estaba preguntando.
#
# Pidiéndole un puerto libre al sistema, esa colisión no puede ocurrir.
def puerto_libre() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


PUERTO = puerto_libre()
BASE = f"http://127.0.0.1:{PUERTO}"

# El orden y la prueba existen por un caso real: en el runner de GitHub había
# `/usr/bin/chromium` en el disco, `shutil.which` lo encontraba y el proceso se
# colgaba sin devolver nada hasta agotar el tiempo. Un binario presente no es un
# binario que funcione, así que no basta con mirar si existe: hay que pedirle que
# abra una página y ver si contesta.
NAVEGADORES = (
    # Primero los de Chrome, que es el que el runner de GitHub trae ya montado.
    "google-chrome",
    "google-chrome-stable",
    "chromium",
    "chromium-browser",
    "chrome",
)

# Para forzar uno concreto:  CHROME_BIN=/ruta/al/navegador python3 audit/...
PREFERIDO = os.environ.get("CHROME_BIN")

# Banderas que necesita un Chrome sin escritorio ni sesión de usuario. Las de
# «first-run», «default-browser-check» y «sync» evitan que el navegador se quede
# esperando cosas que no existen dentro de un contenedor.
BANDERAS = (
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-sync",
    "--disable-translate",
    "--disable-background-networking",
    # Sin esto, headless no imprime la consola del navegador.
    "--enable-logging=stderr",
    "--v=0",
    # Se le da tiempo a hidratar React, que es cuando corre el efecto.
    "--virtual-time-budget=9000",
    "--dump-dom",
)

fallos: list[str] = []


def intenta_volcado(binario: str, url: str, timeout: int) -> str | None:
    """Abre una URL y devuelve lo que escribe el navegador, o None si no responde.

    Devolver None en vez de propagar la excepción es lo que permite pasar al
    siguiente candidato en lugar de dar la comprobación por perdida.
    """
    perfil = tempfile.mkdtemp(prefix="hidrotecnos-chrome-")
    cmd = [binario, *BANDERAS, f"--user-data-dir={perfil}", url]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except (subprocess.TimeoutExpired, OSError):
        return None
    return proc.stderr + proc.stdout


def elegir_navegador() -> str:
    """Devuelve el primer navegador que responda de verdad."""
    candidatos = (PREFERIDO,) if PREFERIDO else NAVEGADORES
    for nombre in candidatos:
        binario = nombre if PREFERIDO else shutil.which(nombre)
        if not binario:
            continue
        if intenta_volcado(binario, "about:blank", timeout=25) is not None:
            print(f"navegador: {binario}\n")
            return binario
        print(f"descartado, existe pero no responde: {binario}")
    print("!! ningún navegador de estos responde:", ", ".join(NAVEGADORES))
    print("   Esta comprobación necesita un navegador para leer su consola.")
    sys.exit(1)


CHROME = elegir_navegador()


def consola_del_navegador(ruta: str) -> str:
    """Abre una página del sitio y devuelve todo lo que el navegador escribe."""
    salida = intenta_volcado(CHROME, f"{BASE}{ruta}", timeout=90)
    if salida is None:
        print(f"!! el navegador no respondió al abrir {ruta}")
        sys.exit(1)
    return salida


print("=" * 78)
print("1) ARRANCAR EL SITIO COMPILADO")
print("=" * 78)

log = Path(tempfile.gettempdir()) / "hidrotecnos-console.log"
manejador = log.open("w", encoding="utf-8")
servidor = subprocess.Popen(
    ["npx", "next", "start", "-p", str(PUERTO)],
    cwd=ROOT, stdout=manejador, stderr=subprocess.STDOUT,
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
    print(log.read_text(encoding="utf-8", errors="replace")[-800:])
    sys.exit(1)
print(f"  listo en {BASE}")


try:
    print()
    print("=" * 78)
    print("2) LO QUE ESCRIBE EL NAVEGADOR EN SU CONSOLA")
    print("=" * 78)

    for ruta, nombre in (("/", "portada"), ("/equipos/", "hub")):
        salida = consola_del_navegador(ruta)
        lineas = [
            l for l in salida.splitlines()
            if "CONSOLE" in l or "CONSOLE(" in l
        ]
        print(f"\n  --- {nombre} ({ruta}) --- {len(lineas)} mensajes de consola")
        for l in lineas[:12]:
            print("    " + re.sub(r"\s+", " ", l)[:170])

        tiene_marca = "NEXGENPIXELS" in salida
        # La ficha técnica del sitio sustituyó al mensaje dirigido a la
        # competencia. Se comprueba un fragmento estable de su primera línea,
        # que es lo que Chromium deja ver en el registro.
        tiene_ficha = "Sitio Next.js con" in salida
        tiene_seguridad = "consola para desarrolladores" in salida

        print(f"    marca:        {'SI' if tiene_marca else 'NO'}")
        print(f"    seguridad:    {'SI' if tiene_seguridad else 'NO'}")
        print(f"    ficha:        {'SI' if tiene_ficha else 'NO'}")

        if not tiene_marca:
            fallos.append(f"{ruta}: el mensaje de marca no aparece en la consola del navegador")
        if not tiene_seguridad:
            fallos.append(f"{ruta}: el aviso de seguridad no aparece")
        if not tiene_ficha:
            fallos.append(f"{ruta}: la ficha técnica del sitio no aparece en la consola")

        # La consola también es sitio publicado: ahí no va un guion largo.
        # Chromium corta cada mensaje en su primera línea, así que esto cubre
        # solo lo que se ve de un vistazo; el resto lo revisa
        # `audit/verifica_guiones.py` sobre el HTML construido, que lleva el
        # mensaje entero.
        for l in lineas:
            if "—" in l:
                fallos.append(
                    f"{ruta}: la consola publica un guion largo: "
                    f"{re.sub(r'\s+', ' ', l)[:120]}"
                )

    # Y que no haya ningún log de depuración suelto.
    print()
    print("=" * 78)
    print("3) ¿HAY ALGÚN console.log DE MÁS?")
    print("=" * 78)
    salida = consola_del_navegador("/")
    # Los mensajes del propio navegador también salen por aquí; se filtran.
    ajenos = [
        l for l in salida.splitlines()
        if "CONSOLE" in l
        # Chromium corta el registro del mensaje en su primera línea, así que
        # hay que reconocer los mensajes por cómo empiezan, no por su contenido
        # completo: el aviso de seguridad empieza por «Alto.».
        and "NEXGENPIXELS" not in l
        and "Alto." not in l
        and "desarrolladores" not in l
        and "Ctrl+U" not in l
        and "nexgenpixels" not in l
        and "Analizando" not in l
    ]
    print(f"  mensajes de consola ajenos a la firma: {len(ajenos)}")
    for l in ajenos[:8]:
        print("    " + re.sub(r"\s+", " ", l)[:160])
    if ajenos:
        fallos.append(f"hay {len(ajenos)} mensajes de consola que no son la firma")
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
print("RESULTADO: el mensaje aparece en la consola del navegador")

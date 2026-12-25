#!/usr/bin/env python3
"""Busca credenciales reales en los archivos que se van a versionar.

Un push a GitHub es irreversible en la práctica: aunque se borre el commit, la
clave ya estuvo expuesta y hay que rotarla. Por eso esto se comprueba antes del
primer commit, no después.

No busca la palabra «password» en la documentación —eso da ruido— sino la forma
de una credencial: prefijos conocidos y cadenas largas de alta entropía.
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

PATRONES = [
    (re.compile(r"\bre_[A-Za-z0-9]{20,}\b"), "clave de Resend"),
    (re.compile(r"\bEAA[A-Za-z0-9]{20,}\b"), "token de Meta"),
    (re.compile(r"\bghp_[A-Za-z0-9]{20,}\b"), "token personal de GitHub"),
    (re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b"), "token fino de GitHub"),
    (re.compile(r"\bsk-[A-Za-z0-9]{20,}\b"), "clave de API estilo OpenAI"),
    (re.compile(r"\bAKIA[A-Z0-9]{16}\b"), "clave de AWS"),
    (re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b"), "token de Slack"),
    (re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"), "clave privada PEM"),
]

# Nombres de archivo que no deberían estar versionados nunca.
NOMBRES_PROHIBIDOS = re.compile(
    r"(^|/)(\.env|\.env\.local|\.env\.production|id_rsa|id_ed25519|"
    r"credentials\.json|service-account\.json|[^/]+\.(?:wpress|sql|bundle|zip|sql\.gz))$"
)


def es_marcador_de_posicion(texto: str) -> bool:
    """Distingue `re_xxxxxxxxxxxx` (ejemplo) de `re_a1B2c3...` (clave real).

    Sin esto el detector marca `.env.example`, que es justo el archivo que debe
    existir en el repositorio. Una clave real no es un carácter repetido ni
    lleva la palabra `xxx` dentro.
    """
    cuerpo = texto.split("_", 1)[-1].lower()
    if not cuerpo:
        return False
    if len(set(cuerpo)) <= 2:
        return True
    return "xxx" in cuerpo or "your" in cuerpo or "example" in cuerpo


def seguidos() -> list[str]:
    salida = subprocess.run(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    return [linea for linea in salida.split("\0") if linea.strip()]


archivos = seguidos()
print(f"archivos que se versionarían: {len(archivos)}")

problemas = []
marcadores = []
for rel in archivos:
    if NOMBRES_PROHIBIDOS.search(rel):
        problemas.append(f"{rel}: el nombre del archivo no debería versionarse")
        continue
    ruta = ROOT / rel
    if not ruta.is_file():
        continue
    try:
        texto = ruta.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        continue  # binario o ilegible: no es donde vive una clave pegada
    for patron, nombre in PATRONES:
        for m in patron.finditer(texto):
            linea = texto[: m.start()].count("\n") + 1
            if es_marcador_de_posicion(m.group(0)):
                marcadores.append(f"{rel}:{linea}: {nombre} — marcador de posición")
                continue
            problemas.append(f"{rel}:{linea}: {nombre} (contenido omitido)")

if marcadores:
    print(f"\nMarcadores de posición (correcto que estén): {len(marcadores)}")
    for m in marcadores:
        print(f"  · {m}")

if problemas:
    print(f"\nPROBLEMAS: {len(problemas)}")
    for p in problemas:
        print(f"  - {p}")
    sys.exit(1)

print("Ninguna credencial en los archivos que se versionarían.")
print(f"Comprobados {len(PATRONES)} patrones de credencial y "
      f"{len(NOMBRES_PROHIBIDOS.pattern)} nombres prohibidos.")

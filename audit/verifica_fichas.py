#!/usr/bin/env python3
"""Valida magnitudes y certificaciones contra los datos cotejados con los PDF originales."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FICHAS_TS = ROOT / "src" / "lib" / "fichas.ts"
REFERENCIAS = ROOT / "audit" / "datos" / "modelos.json"
NUMERO = re.compile(r"\d+(?:[.,]\d+)?")



def cifras_de(valor: str) -> list[str]:
    """
    Los números de un valor publicado, sin los que son parte de un código.

    `T33`, `R134A` y `SUS 304` son referencias de piezas, no magnitudes: el
    número que llevan dentro no se comprueba como si fuera un caudal. Se
    descartan los que van pegados a una letra en el propio valor.
    """
    cifras = []
    for m in NUMERO.finditer(valor):
        antes = valor[m.start() - 1] if m.start() else ""
        despues = valor[m.end()] if m.end() < len(valor) else ""
        if antes.isalpha() or despues.isalpha():
            continue
        cifras.append(m.group(0))
    return cifras


def descomentar(codigo: str) -> str:
    """Quita los comentarios: solo se revisa lo que se publica, no lo que se explica."""
    codigo = re.sub(r"/\*.*?\*/", "", codigo, flags=re.S)
    return re.sub(r"^\s*//.*$", "", codigo, flags=re.M)


def fichas_del_ts() -> list[dict]:
    codigo = descomentar(FICHAS_TS.read_text(encoding="utf-8"))

    fichas: list[dict] = []
    for bloque in re.finditer(r"\n  \{\n    modelo: \"(.*?)\",(.*?)\n  \},", codigo, re.S):
        modelo, cuerpo = bloque.group(1), bloque.group(2)
        valores = re.findall(r'valor: "((?:[^"\\]|\\.)*)"', cuerpo)
        valores += re.findall(r'tecnologia: "((?:[^"\\]|\\.)*)"', cuerpo)
        valores += re.findall(r'temperaturas: "((?:[^"\\]|\\.)*)"', cuerpo)
        valores += re.findall(r'sistema: "((?:[^"\\]|\\.)*)"', cuerpo)
        valores += re.findall(r'resumen:\s*\n?\s*"((?:[^"\\]|\\.)*)"', cuerpo, re.S)
        valores += re.findall(r'distintivo:\s*\n?\s*"((?:[^"\\]|\\.)*)"', cuerpo, re.S)
        filtros = re.search(r'filtros:\s*\n?\s*"((?:[^"\\]|\\.)*)"', cuerpo)
        if filtros:
            valores.append(filtros.group(1))

        sellos: list[str] = []
        certs = re.search(r"certificaciones: \[(.*?)\]", cuerpo, re.S)
        if certs:
            sellos = re.findall(r'"((?:[^"\\]|\\.)*)"', certs.group(1))

        fichas.append(
            {"modelo": modelo, "valores": valores, "sellos": sellos}
        )

    return fichas


def main() -> int:
    referencias = json.loads(REFERENCIAS.read_text(encoding="utf-8"))
    fichas = fichas_del_ts()
    modelos = {f["modelo"] for f in fichas}
    if not modelos or modelos != set(referencias) or len(modelos) != len(fichas):
        print("Modelos ausentes, nuevos o repetidos", modelos ^ referencias.keys())
        return 1

    errores = []
    total = 0
    for ficha in fichas:
        modelo = ficha["modelo"]
        referencia = referencias[modelo]
        cifras = [n for v in ficha["valores"] for n in cifras_de(v)]
        total += len(cifras)
        for campo, publicados in (("cifras", cifras), ("sellos", ficha["sellos"])):
            diferencias = set(publicados) ^ set(referencia[campo])
            if diferencias:
                errores.append(f"{modelo} · {campo} · {sorted(diferencias)}")
    if errores:
        print(*errores, sep="\n")
        return 1
    print(f"Verificados {len(modelos)} modelos y {total} cifras.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

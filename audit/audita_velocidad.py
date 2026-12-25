#!/usr/bin/env python3
"""Mide el sitio con Lighthouse de verdad, sobre el servidor de producción.

No hay estimaciones aquí: se levanta el sitio compilado, se abre Chromium en
modo headless y se ejecuta Lighthouse contra tres páginas representativas. Los
resultados son los que daría cualquier herramienta externa.

Se miden tres porque el sitio tiene tres formas distintas de página:
  - la portada, que es la más pesada en imágenes y secciones
  - un artículo, que es lo que va a recibir el tráfico de búsqueda
  - un hub con 22 tarjetas, el caso con más imágenes en una sola página
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUERTO = 3411
BASE = f"http://127.0.0.1:{PUERTO}"

PAGINAS = [
    ("Portada", "/"),
    ("Artículo", "/tecnologia/ultrafiltracion-vs-osmosis-inversa/"),
    ("Hub con 22 tarjetas", "/equipos/"),
]

# Chromium está instalado en el sistema; Lighthouse lo necesita.
CHROME = "/usr/bin/chromium"

log = Path(tempfile.gettempdir()) / "hidrotecnos-lh-servidor.log"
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
    print("el servidor no arrancó:")
    print(log.read_text(encoding="utf-8", errors="replace")[-1200:])
    sys.exit(1)

print(f"servidor listo en {BASE}\n")

salida = Path(tempfile.gettempdir()) / "hidrotecnos-lighthouse"
salida.mkdir(exist_ok=True)

resultados = []
try:
    for nombre, ruta in PAGINAS:
        archivo = salida / f"{re.sub(r'[^a-z0-9]+', '-', nombre.lower())}.json"
        print("=" * 74)
        print(f"MIDIENDO: {nombre}  ({ruta})")
        print("=" * 74)

        cmd = [
            "npx", "--yes", "lighthouse@12", f"{BASE}{ruta}",
            "--output=json",
            f"--output-path={archivo}",
            "--only-categories=performance,accessibility,best-practices,seo",
            "--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu",
            "--quiet",
            "--max-wait-for-load=45000",
        ]
        proc = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=300)

        if not archivo.exists():
            print(f"  Lighthouse falló (código {proc.returncode})")
            print("  " + (proc.stderr or proc.stdout)[-800:])
            continue

        data = json.loads(archivo.read_text(encoding="utf-8"))
        cats = data.get("categories", {})
        aud = data.get("audits", {})

        def nota(cat: str) -> str:
            v = cats.get(cat, {}).get("score")
            return f"{round(v * 100)}" if isinstance(v, (int, float)) else "—"

        def metrica(clave: str) -> str:
            a = aud.get(clave, {})
            return a.get("displayValue", "—")

        resumen = {
            "pagina": nombre,
            "ruta": ruta,
            "rendimiento": nota("performance"),
            "accesibilidad": nota("accessibility"),
            "buenas_practicas": nota("best-practices"),
            "seo": nota("seo"),
            "lcp": metrica("largest-contentful-paint"),
            "cls": metrica("cumulative-layout-shift"),
            "tbt": metrica("total-blocking-time"),
            "fcp": metrica("first-contentful-paint"),
            "si": metrica("speed-index"),
            "peso_total": metrica("total-byte-weight"),
            "js": metrica("bootup-time"),
            "auditorias_fallidas": [
                a.get("title", clave)
                for clave, a in aud.items()
                if a.get("score") is not None and a["score"] < 0.9
                and a.get("scoreDisplayMode") not in ("informative", "notApplicable", "manual")
            ][:12],
        }
        resultados.append(resumen)

        print(f"  Rendimiento:     {resumen['rendimiento']}")
        print(f"  Accesibilidad:   {resumen['accesibilidad']}")
        print(f"  Buenas prácticas:{resumen['buenas_practicas']}")
        print(f"  SEO:             {resumen['seo']}")
        print(f"  LCP:  {resumen['lcp']}")
        print(f"  CLS:  {resumen['cls']}")
        print(f"  TBT:  {resumen['tbt']}")
        print(f"  Peso: {resumen['peso_total']}")
        if resumen["auditorias_fallidas"]:
            print("  por debajo de 0.9:")
            for a in resumen["auditorias_fallidas"]:
                print(f"    - {a}")
        print()
finally:
    servidor.terminate()
    try:
        servidor.wait(timeout=10)
    except subprocess.TimeoutExpired:
        servidor.kill()
    manejador.close()

(ROOT / "content" / "INFORME-VELOCIDAD.json").write_text(
    json.dumps(resultados, indent=2, ensure_ascii=False), encoding="utf-8"
)

print("=" * 74)
print("RESUMEN")
print("=" * 74)
print(f"{'página':24} {'rend':>5} {'acces':>6} {'buenas':>7} {'seo':>5}   {'LCP':>8} {'CLS':>7}")
print("-" * 74)
for r in resultados:
    print(
        f"{r['pagina']:24} {r['rendimiento']:>5} {r['accesibilidad']:>6} "
        f"{r['buenas_practicas']:>7} {r['seo']:>5}   {r['lcp']:>8} {r['cls']:>7}"
    )
print()
print("escrito content/INFORME-VELOCIDAD.json")

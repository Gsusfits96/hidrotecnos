#!/usr/bin/env python3
"""Verificacion end-to-end: levanta el servidor de produccion y comprueba que
las redirecciones heredadas funcionan, que las paginas responden y que el
archivo de exclusion y el mapa del sitio apuntan a la arquitectura nueva."""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = 3111
BASE = f"http://127.0.0.1:{PORT}"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: D102
        return None


opener = urllib.request.build_opener(NoRedirect)


def probe(path: str):
    req = urllib.request.Request(BASE + path, headers={"User-Agent": "hidrotecnos-verificador"})
    try:
        with opener.open(req, timeout=20) as r:
            return r.status, r.headers.get("Location"), r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        body = ""
        try:
            body = e.read().decode("utf-8", "replace")
        except Exception:  # noqa: BLE001
            pass
        return e.code, e.headers.get("Location"), body


def cabeceras_de(path: str) -> dict[str, str]:
    """Cabeceras de una respuesta, en minúsculas. `probe` no las devuelve:\n    su segundo valor es la cabecera Location, que es otra cosa."""
    req = urllib.request.Request(
        BASE + path, headers={"User-Agent": "hidrotecnos-verificador"}
    )
    try:
        with opener.open(req, timeout=20) as r:
            return {k.lower(): v for k, v in r.headers.items()}
    except urllib.error.HTTPError as e:
        return {k.lower(): v for k, v in e.headers.items()}
    except Exception:  # noqa: BLE001
        return {}


print("== levantando servidor de produccion ==")
# La salida va a un archivo, no a una tuberia sin leer: una tuberia llena
# bloquea el proceso hijo, y el servidor no llega a arrancar.
log = Path(tempfile.gettempdir()) / "hidrotecnos-e2e-servidor.log"
manejador = log.open("w", encoding="utf-8")

server = subprocess.Popen(
    ["npx", "next", "start", "-p", str(PORT)],
    cwd=ROOT,
    stdout=manejador,
    stderr=subprocess.STDOUT,
    text=True,
)

ready = False
for intento in range(120):
    time.sleep(0.5)
    if server.poll() is not None:
        break
    try:
        with urllib.request.urlopen(f"{BASE}/robots.txt", timeout=3) as r:
            if r.status == 200:
                ready = True
                break
    except Exception:  # noqa: BLE001
        continue

if not ready:
    server.kill()
    print(f"!! el servidor no arranco tras {120 * 0.5:.0f}s")
    print(f"   salida del servidor ({log}):")
    for linea in log.read_text(encoding="utf-8", errors="replace").splitlines()[-25:]:
        print("   " + linea)
    sys.exit(1)

print("   listo\n")
failures = []

try:
    print("=" * 74)
    print("1) REDIRECCIONES 301 HEREDADAS")
    print("=" * 74)
    casos = [
        ("/uncategorized/ultrafiltracion-vs-osmosis-inversa/", "/tecnologia/ultrafiltracion-vs-osmosis-inversa/"),
        ("/uncategorized/dispensador-purificador-para-oficina/", "/equipos/dispensador-purificador-para-oficina/"),
        ("/uncategorized/cada-cuanto-cambiar-filtros-de-agua/", "/servicio/cada-cuanto-cambiar-filtros-de-agua/"),
        ("/uncategorized/como-calcular-consumo-agua-oficina/", "/soluciones/como-calcular-consumo-agua-oficina/"),
        ("/hogar/", "/soluciones/hogar/"),
        ("/oficina/", "/soluciones/oficina/"),
        ("/fuentes-de-agua/", "/equipos/fuentes-touchless/"),
        ("/sobre-hidrotecnos/", "/hidrotecnos/"),
        ("/contacto/", "/hidrotecnos/contacto/"),
        ("/respuesta/", "/gracias/"),
    ]
    for source, expected in casos:
        status, location, _ = probe(source)
        good = status == 308 and location == expected
        mark = "ok  " if good else "FALLA"
        if not good:
            failures.append(f"redireccion {source}: {status} -> {location} (esperado 308 -> {expected})")
        print(f"  {mark} {source:56} -> {location}")

    print()
    print("=" * 74)
    print("2) LA REDIRECCION NO FORMA CADENA (un solo salto)")
    print("=" * 74)
    status, location, _ = probe("/uncategorized/mealguno/")
    print(f"  ruta inexistente: {status} (esperado 404) -> {location}")
    if status != 404:
        failures.append(f"ruta inexistente devolvio {status}, no 404")

    # Si el destino de una redireccion fuese a su vez origen de otra, el
    # siguiente destino tambien seria 3xx.
    status, location, _ = probe("/uncategorized/ultrafiltracion-vs-osmosis-inversa/")
    status2, location2, _ = probe(location or "/")
    ok = status2 == 200
    print(f"  destino final: {location} -> {status2} (esperado 200)")
    if not ok:
        failures.append(f"el destino {location} devolvio {status2}, no 200: habria cadena")

    print()
    print("=" * 74)
    print("3) PAGINAS REALES")
    print("=" * 74)
    paginas = [
        "/", "/soluciones/", "/equipos/", "/planes/", "/tecnologia/", "/calidad/",
        "/casos/", "/servicio/", "/recursos/", "/cobertura/", "/hidrotecnos/",
        "/hidrotecnos/contacto/", "/gracias/", "/soluciones/hogar/",
        "/soluciones/alto-trafico/", "/planes/comparativa/", "/calificacion-civil/",
        "/tecnologia/ultrafiltracion-vs-osmosis-inversa/",
        "/recursos/calculadoras/",
        "/recursos/calculadoras/garrafon-vs-purificador/",
        "/recursos/calculadoras/capacidad-oficina/",
        "/calidad/certificaciones/", "/calidad/fichas-tecnicas/",
        "/calidad/laboratorio/", "/calidad/metodologia/",
        "/recursos/hogar/", "/recursos/oficina/",
        "/icon.png",
    ]
    for path in paginas:
        status, location, body = probe(path)
        size = len(body)
        expected = 404 if path in ("/calificacion-civil/",) else 200
        good = status == expected
        if not good:
            failures.append(f"{path}: {status} (esperado {expected})")
        print(f"  {'ok  ' if good else 'FALLA'} {path:52} {status}  {size:7} bytes  {location or ''}")

    print()
    print("=" * 74)
    print("4) ARCHIVO DE EXCLUSION Y MAPA DEL SITIO")
    print("=" * 74)
    status, _, robots = probe("/robots.txt")
    print(f"  /robots.txt {status}")
    print("   " + robots.strip().replace("\n", "\n   "))

    status, _, sm = probe("/sitemap.xml")
    urls = re.findall(r"<loc>([^<]+)</loc>", sm)
    print(f"\n  /sitemap.xml {status}  ->  {len(urls)} URLs")
    legacy = [u for u in urls if "uncategorized" in u]
    print(f"  URLs heredadas en el mapa del sitio: {len(legacy)} (esperado 0)")
    if legacy:
        failures.append(f"el sitemap aun contiene {len(legacy)} URLs heredadas")
    print("  primeras 8:")
    for u in urls[:8]:
        print(f"    {u}")

    print()
    print("=" * 74)
    print("6) LAS IMAGENES SE SIRVEN EN LOCAL")
    print("=" * 74)
    status, _, cuerpo = probe("/tecnologia/ultrafiltracion-vs-osmosis-inversa/")
    locales = len(re.findall(r'src="/images/', cuerpo))
    remotas = len(re.findall(r'hidrotecnos\.com/wp-content', cuerpo))
    optimizadas = cuerpo.count("data-nimg=")
    print(f"  imagenes locales:            {locales}")
    print(f"  referencias al sitio viejo:  {remotas} (esperado 0)")
    print(f"  servidas por next/image:     {optimizadas}")
    if remotas:
        failures.append(f"quedan {remotas} referencias a imagenes del sitio viejo")
    if locales + optimizadas == 0:
        failures.append("la pagina no sirve ninguna imagen")

    print()
    print("=" * 74)
    print("7) CALCULADORAS Y FORMULARIOS")
    print("=" * 74)
    for ruta, etiqueta, esperado in (
        ("/recursos/calculadoras/garrafon-vs-purificador/", "calculadora de garrafones", 'id="calc-garrafones"'),
        ("/recursos/calculadoras/capacidad-oficina/", "calculadora de capacidad", 'id="cap-personas"'),
        ("/hidrotecnos/contacto/", "formulario de contacto", 'name="website"'),
        ("/servicio/cambiar-filtro-fuente-agua/", "formulario de mantenimiento", 'value="mantenimiento"'),
        ("/soluciones/hogar/", "formulario de hogar", 'value="hogar"'),
        ("/equipos/dispensador-purificador-para-oficina/", "formulario de empresa", 'value="empresa"'),
    ):
        status, _, cuerpo = probe(ruta)
        tiene = esperado in cuerpo
        ok = status == 200 and tiene
        if not ok:
            failures.append(f"{ruta}: {status}, {'sin' if not tiene else 'con'} {esperado}")
        print(f"  {'ok  ' if ok else 'FALLA'} {etiqueta:28} {status}  {esperado}")

    print()
    print("=" * 74)
    print("8) CABECERAS DE SEGURIDAD")
    print("=" * 74)
    _, cabeceras_raw, _ = probe("/")
    presentes = cabeceras_de("/")

    exigidas = {
        "content-security-policy": "bloquea scripts externos y la salida de datos",
        "strict-transport-security": "fuerza HTTPS",
        "x-content-type-options": "impide adivinar el tipo de archivo",
        "x-frame-options": "impide incrustar el sitio en un iframe",
        "referrer-policy": "no filtra la ruta a terceros",
        "permissions-policy": "apaga cámara, micrófono y ubicación",
        "cross-origin-opener-policy": "aísla el contexto de navegación",
        "cross-origin-resource-policy": "los recursos solo se cargan desde el sitio",
    }
    for nombre, para in exigidas.items():
        tiene = nombre in presentes
        if not tiene:
            failures.append(f"falta la cabecera {nombre}")
        print(f"  {'ok  ' if tiene else 'FALTA'} {nombre:34} {para}")

    if "x-powered-by" in presentes:
        failures.append("se sigue anunciando el framework en x-powered-by")
    print(f"  {'ok  ' if 'x-powered-by' not in presentes else 'MAL '} {'x-powered-by':34} no anuncia el framework")

    csp = presentes.get("content-security-policy", "")
    for directiva in ("default-src 'self'", "connect-src 'self'", "frame-ancestors 'none'", "object-src 'none'"):
        tiene = directiva in csp
        if not tiene:
            failures.append(f"la CSP no incluye «{directiva}»")
        print(f"  {'ok  ' if tiene else 'FALTA'} CSP: {directiva}")

    # En desarrollo la política se relaja para que `next dev` pueda recompilar
    # (`'unsafe-eval'`) y para su websocket de recarga. Lo que se publica no
    # lleva ninguna de las dos, y aquí se comprueba sobre la cabecera que sirve
    # el sitio compilado, que es la única versión que ve un visitante.
    for laxitud in ("'unsafe-eval'", "ws:"):
        ausente = laxitud not in csp
        if not ausente:
            failures.append(f"la CSP servida en producción permite «{laxitud}», que solo es de desarrollo")
        print(f"  {'ok  ' if ausente else 'MAL '} CSP: sin «{laxitud}» fuera de desarrollo")

    print()
    print("  caché de los archivos estáticos:")
    ch = cabeceras_de("/images/imagen-bebe-2-1.webp")
    cc = ch.get("cache-control", "")
    ok = "max-age=31536000" in cc
    if not ok:
        failures.append(f"las imagenes no se cachean: «{cc}»")
    print(f"  {'ok  ' if ok else 'MAL '} /images/…  {cc or '(sin cabecera)'}")

    print()
    print("=" * 74)
    print("5) COMPROBACION DE ENLACES INTERNOS DEL CUERPO EDITORIAL")
    print("=" * 74)
    status, _, body = probe("/tecnologia/ultrafiltracion-vs-osmosis-inversa/")
    internal = sorted(set(re.findall(r'href="(/[^"#?]*)"', body)))
    bad = [u for u in internal if "uncategorized" in u]
    print(f"  articulo de prueba: /tecnologia/ultrafiltracion-vs-osmosis-inversa/  {status}")
    print(f"  enlaces internos distintos: {len(internal)}")
    print(f"  enlaces heredados dentro del cuerpo: {len(bad)}  (esperado 0)")
    if bad:
        failures.append(f"enlaces heredados en el cuerpo: {bad[:3]}")
    print("  muestra de enlaces reescritos:")
    for u in internal[:10]:
        print(f"    {u}")

finally:
    server.terminate()
    try:
        server.wait(timeout=10)
    except subprocess.TimeoutExpired:
        server.kill()
    manejador.close()

print()
print("=" * 74)
if failures:
    print(f"RESULTADO: {len(failures)} FALLOS")
    for f in failures:
        print("  -", f)
    sys.exit(1)
print("RESULTADO: todas las comprobaciones pasaron")

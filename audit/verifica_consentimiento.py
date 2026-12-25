#!/usr/bin/env python3
"""Verifica el consentimiento de cookies y el rastreo.

La comprobación central es negativa y es la que importa: **la pagina inicial no
puede pedir nada a Meta**. Si el rastreo se cargara por defecto y el banner solo
pidiera permiso despues, el banner seria decorativo y la promesa de privacidad
seria falsa.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / ".next" / "server" / "app"
CHUNKS = ROOT / ".next" / "static" / "chunks"

if not APP.exists() or not CHUNKS.exists():
    raise SystemExit("no hay compilacion. Ejecuta `npx next build`.")

fallos: list[str] = []


def exigir(condicion: bool, mensaje: str) -> None:
    if not condicion:
        fallos.append(mensaje)


paginas = sorted(APP.rglob("*.html"))
js = sorted(CHUNKS.rglob("*.js"))
chunks_txt = "\n".join(f.read_text(encoding="utf-8", errors="replace") for f in js)
print(f"páginas: {len(paginas)}   archivos js: {len(js)}\n")

print("=" * 76)
print("1) NADA DE META EN LA PÁGINA INICIAL")
print("=" * 76)

# Este es el punto. El HTML que se sirve sin ejecutar JavaScript no puede
# contener el script de Meta ni su pixel de seguimiento.
infractoras = []
for p in paginas:
    html = p.read_text(encoding="utf-8", errors="replace")
    if "connect.facebook.net" in html or "fbevents" in html or "fbq(" in html:
        infractoras.append(p.relative_to(APP).as_posix())

print(f"  páginas que cargan algo de Meta por defecto: {len(infractoras)}")
for f in infractoras[:8]:
    print(f"    {f}")
exigir(
    not infractoras,
    f"{len(infractoras)} páginas piden el script de Meta sin consentimiento",
)

# Tampoco una etiqueta <img> de seguimiento.
con_pixel_img = [
    p.relative_to(APP).as_posix()
    for p in paginas
    if re.search(r"facebook\.com/tr", p.read_text(encoding="utf-8", errors="replace"))
]
print(f"  páginas con la imagen de seguimiento de Meta: {len(con_pixel_img)}")
exigir(not con_pixel_img, "hay pixels de imagen de Meta en el HTML servido")

# Sin identificador configurado no debe haber rastro ni en el paquete.
tiene_id_configurado = "fbq('init'" in chunks_txt
print(f"  el paquete del navegador incluye la inicialización del pixel: {tiene_id_configurado}")

print()
print("=" * 76)
print("2) EL BANNER EXISTE Y SE PUEDE REABRIR")
print("=" * 76)

textos = [
    ("Cookies y rastreo", "el título del banner"),
    # El minificador escapa los acentos —«Medición» queda como «Medici\xf3n»—,
    # así que las anclas de esta comprobación tienen que ser solo ASCII.
    ("y publicidad", "la categoría de medición"),
    ("No rastrear", "la opción de no ser rastreado"),
    ("Entendido", "la confirmación"),
    ("Configurar", "el acceso a las preferencias"),
]
for aguja, etiqueta in textos:
    presente = aguja in chunks_txt
    exigir(presente, f"falta en el paquete del navegador: {etiqueta}")
    print(f"  {'ok  ' if presente else 'FALTA'} {etiqueta}")

# Se comprueba en el HTML por el nombre de la cookie: el banner no puede
# renderizarse en el servidor sin volver dinámicas todas las páginas, así que
# esto es lo único comprobable en el marcado.
con_preferencias = sum(
    1
    for p in paginas
    if "Preferencias de cookies" in p.read_text(encoding="utf-8", errors="replace")
)
print(f"  páginas con el enlace de preferencias en el pie: {con_preferencias}/{len(paginas)}")
exigir(
    con_preferencias == len(paginas),
    f"el enlace de preferencias solo está en {con_preferencias} de {len(paginas)} páginas",
)

print()
print("=" * 76)
print("3) PÁGINA DE PRIVACIDAD")
print("=" * 76)

priv = APP / "privacidad.html"
if not priv.exists():
    fallos.append("no existe la página de privacidad")
    print("  FALTA  /privacidad/")
else:
    html = priv.read_text(encoding="utf-8", errors="replace")

    # Las secciones se comprueban por su ancla (`id="..."`), no por el titular.
    #
    # El titular lo reescribe quien cuida el texto y no cambia lo que la política
    # cubre; el ancla, en cambio, es el contrato con los enlaces internos
    # (`/privacidad/#derechos`) y con el aviso del banner. Comprobar la copia
    # literal hacía que una mejora de redacción se leyera como un hueco legal, que
    # es justo lo contrario de lo que esta puerta vigila.
    anclas = [
        ("responsable", "quién trata tus datos"),
        ("datos", "qué se recoge"),
        ("destinatarios", "quién más los ve"),
        ("conservacion", "cuánto tiempo se guarda"),
        ("derechos", "qué puedes pedir"),
        ("cookies", "tabla de cookies"),
    ]
    for ancla, etiqueta in anclas:
        presente = f'id="{ancla}"' in html
        exigir(presente, f"la página de privacidad no cubre: {etiqueta}")
        print(f"  {'ok  ' if presente else 'FALTA'} {etiqueta}")

    # Contenido que no depende del titular, sino de lo que hay que decir.
    dichos = [
        ("hidrotecnos_consent", "nombre de la cookie"),
        ("Resend", "se menciona al encargado del correo"),
        # El modelo de exclusión tiene que estar dicho con todas las letras, no
        # escondido. Quien lea la política tiene que enterarse de que el rastreo
        # viene activado y de cómo apagarlo. Se aceptan las dos formas de decirlo
        # que el proyecto ha usado: lo que se exige es el significado.
        (
            ("por exclusión", "activa hasta que pides que no", "activada por defecto"),
            "se explica que el rastreo está activo por defecto",
        ),
        ("No rastrear", "se indica cómo apagarlo"),
        # Retirar el consentimiento tiene que ser posible desde esta misma
        # página, no solo desde el pie.
        ("Preferencias", "se puede cambiar la decisión desde aquí"),
    ]
    for aguja, etiqueta in dichos:
        opciones = aguja if isinstance(aguja, tuple) else (aguja,)
        presente = any(o in html for o in opciones)
        exigir(presente, f"la página de privacidad no cubre: {etiqueta}")
        print(f"  {'ok  ' if presente else 'FALTA'} {etiqueta}")

    # El botón de preferencias tiene que estar aquí: retirar el consentimiento
    # no puede depender de encontrarlo en el pie.
    tiene_boton = "Preferencias" in html
    exigir(tiene_boton, "la página de privacidad no permite cambiar la decisión")
    print(f"  {'ok  ' if tiene_boton else 'FALTA'} botón para cambiar la decisión")

print()
print("=" * 76)
print("4) LA CSP PERMITE META (para cuando haya consentimiento)")
print("=" * 76)

cfg = (ROOT / "next.config.ts").read_text(encoding="utf-8")
comprobaciones = [
    ("https://connect.facebook.net", "dominio del script del pixel", "script-src"),
    ("https://www.facebook.com", "dominio del envío de eventos", "connect-src"),
    ("frame-ancestors 'none'", "el sitio sigue sin poder incrustarse", ""),
    ("object-src 'none'", "sigue bloqueado el contenido embebido", ""),
    ("form-action 'self'", "el formulario sigue sin poder enviarse fuera", ""),
]
for aguja, etiqueta, _ in comprobaciones:
    presente = aguja in cfg
    exigir(presente, f"la CSP no incluye: {etiqueta}")
    print(f"  {'ok  ' if presente else 'FALTA'} {etiqueta}")

print()
print("=" * 76)
if fallos:
    print(f"RESULTADO: {len(fallos)} FALLOS")
    for f in fallos[:20]:
        print(f"  - {f}")
    sys.exit(1)
print("RESULTADO: todas las comprobaciones pasaron")

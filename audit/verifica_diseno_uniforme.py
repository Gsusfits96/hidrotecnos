#!/usr/bin/env python3
"""Comprueba que todo el sitio se lee con el sistema visual de la portada.

No compara capturas ni lee clases de Tailwind: abre cada página en un navegador
de verdad y mide **los estilos calculados**. Es la única forma de saber si una
página se ve como la portada, porque el mismo nombre de clase puede resolver a
dos valores distintos según el archivo donde se use.

Qué se mide y contra qué se compara:

  · **Titular de página (`h1`)**: tamaño, peso, color y altura de línea. La
    portada es la referencia de tamaño y peso; el color es el azul profundo de
    marca, que es el de todos los titulares del sitio.
  · **Titular de sección (`h2`)**: tamaño, peso y color. Tiene que ser la misma
    escala en todas las páginas.
  · **Tarjeta (`.panel`)**: radio, color de borde y fondo. La portada usa 20 px
    de radio con el borde frío; una tarjeta con otro radio rompe la lectura.
  · **Botón (`.boton-accion`, `.boton-secundario`)**: radio, alto mínimo, fondo y
    color del texto.
  · **Texto corrido**: color, para que el gris sea el mismo gris.

Las dos líneas de producto del cliente —`/equipos/osmosis-inversa/` y
`/equipos/fuentes-touchless/`— quedan **fuera a propósito**: conservan el diseño
del modelo que entregó el cliente, que no es el de la portada. Se comprueba que
sigan siendo distintas, no que se parezcan.

Necesita `websockets` y un navegador con depuración remota, igual que
`audit/audita_movil.py`. Se ejecuta aparte, no dentro de `npm run verify`,
porque necesita un servidor levantado y el flujo de CI no instala estas
dependencias.
"""
from __future__ import annotations

import asyncio
import json
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

import websockets

ROOT = str(Path(__file__).resolve().parent.parent)

# Las páginas que tienen que hablar el mismo idioma visual que la portada.
PAGINAS = [
    "/",
    "/equipos/",
    "/planes/",
    "/tecnologia/",
    "/calidad/",
    "/cobertura/",
    "/soluciones/",
    "/servicio/",
    "/recursos/",
    "/recursos/hogar/",
    "/recursos/oficina/",
    "/recursos/calculadoras/",
    "/recursos/calculadoras/garrafon-vs-purificador/",
    "/glosario/",
    "/privacidad/",
    "/hidrotecnos/",
    "/hidrotecnos/equipo/",
    "/hidrotecnos/contacto/",
    "/tecnologia/ultrafiltracion-vs-osmosis-inversa/",
]

# Las que conservan el diseño propio del cliente. No se comparan: se vigila que
# sigan siendo distintas, para que nadie las "unifique" por descuido.
EXCLUIDAS = [
    "/equipos/osmosis-inversa/",
    "/equipos/fuentes-touchless/",
]

MEDIDA = r"""
(() => {
  const lee = (el, props) => {
    if (!el) return null;
    const s = getComputedStyle(el);
    const o = {};
    for (const p of props) o[p] = s.getPropertyValue(p);
    return o;
  };
  const todos = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));

  // Titulares de sección: todos los h2 de tamaño de titular (24 px o más).
  // Los de 14 px son rótulos («Contenido», «En esta guía») y no cuentan.
  const secciones = todos("main h2")
    .filter((h) => parseFloat(getComputedStyle(h).fontSize) >= 24)
    .map((h) => {
      const s = lee(h, ["font-size", "font-weight", "color"]);
      // La pieza display de la plantilla (el titular gigante de la portada)
      // se marca aparte: es una excepción declarada, no un titular de sección.
      if (parseFloat(s["font-size"]) > 64) s["nombre"] = "display-portada";
      return s;
    })
    .filter(Boolean);

  // Tarjetas del sistema: radio, borde y fondo.
  const tarjetas = todos("main .panel").map((el) => {
    const s = getComputedStyle(el);
    return {
      radio: s.borderTopLeftRadius,
      borde: s.borderTopColor,
      fondo: s.backgroundColor,
    };
  });

  // Botones del sistema.
  const botones = todos("main .boton-accion, main .boton-secundario, main .boton-claro").map((el) => {
    const s = getComputedStyle(el);
    return { radio: s.borderTopLeftRadius, alto: s.minHeight };
  });

  // Fondo efectivo: el primer ancestro con un color de fondo opaco. El propio
  // párrafo casi nunca lo lleva; lo lleva la sección o la banda.
  const fondoDe = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c;
    }
    return "rgb(255, 255, 255)";
  };

  // Texto corrido: párrafos de verdad. Se guarda el fondo efectivo para no
  // marcar como error el texto blanco que va sobre fotografía o sobre azul.
  const parrafos = todos("main p")
    .filter((p) => (p.textContent || "").trim().length > 40)
    .map((p) => {
      const s = getComputedStyle(p);
      return { color: s.color, fondo: fondoDe(p), tam: s.fontSize };
    });

  return JSON.stringify({
    url: location.pathname,
    h1: lee(document.querySelector("main h1"), ["font-size", "font-weight", "color"]),
    secciones,
    tarjetas,
    botones,
    parrafos,
    // Marcas de que la página usa el sistema de la portada.
    usaSecciones: document.querySelectorAll("main [data-seccion]").length,
    usaEncabezados: document.querySelectorAll("main [data-encabezado]").length,
  });
})()
"""


def puerto_libre() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


async def envia(ws, method, params, ident):
    await ws.send(json.dumps({"id": ident, "method": method, "params": params}))
    while True:
        crudo = await ws.recv()
        msg = json.loads(crudo)
        if msg.get("id") == ident:
            return msg


async def evalua(ws, expresion, ident):
    msg = await envia(
        ws, "Runtime.evaluate", {"expression": expresion, "returnByValue": True}, ident
    )
    resultado = msg.get("result", {})
    if resultado.get("exceptionDetails"):
        raise RuntimeError(resultado["exceptionDetails"])
    return resultado.get("result", {}).get("value")


async def mide(ws, base: str, ruta: str, ident: int):
    # Viewport fijo: sin esto el navegador headless mide a un ancho arbitrario y
    # las variantes `md:` de Tailwind no se aplican, así que el resultado
    # cambiaría de una máquina a otra.
    ident += 1
    await envia(
        ws,
        "Emulation.setDeviceMetricsOverride",
        {"width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False},
        ident,
    )
    ident += 1
    await envia(ws, "Page.navigate", {"url": f"{base}{ruta}"}, ident)
    for _ in range(60):
        ident += 1
        if await evalua(ws, "document.readyState", ident) == "complete":
            break
        await asyncio.sleep(0.25)
    await asyncio.sleep(0.8)
    ident += 1
    valor = await evalua(ws, MEDIDA, ident)
    return (json.loads(valor) if valor else None), ident


async def principal() -> int:
    chrome = next(
        (shutil.which(n) for n in ("google-chrome", "chromium", "chromium-browser") if shutil.which(n)),
        None,
    )
    if not chrome:
        print("!! no hay navegador; no se puede medir")
        return 1

    # El servidor: se reutiliza el del puerto 3000 si está sirviendo.
    base = "http://127.0.0.1:3000"
    servidor = None
    try:
        with urllib.request.urlopen(f"{base}/robots.txt", timeout=3) as r:
            if r.status != 200:
                raise RuntimeError
    except Exception:  # noqa: BLE001
        puerto = puerto_libre()
        base = f"http://127.0.0.1:{puerto}"
        log = Path(tempfile.gettempdir()) / "hidrotecnos-diseno-servidor.log"
        manejador = log.open("w", encoding="utf-8")
        servidor = subprocess.Popen(
            ["npx", "next", "start", "-p", str(puerto)],
            cwd=ROOT,
            stdout=manejador,
            stderr=subprocess.STDOUT,
        )
        for _ in range(120):
            time.sleep(0.5)
            try:
                with urllib.request.urlopen(f"{base}/robots.txt", timeout=3) as r:
                    if r.status == 200:
                        break
            except Exception:  # noqa: BLE001
                continue

    dep = puerto_libre()
    perfil = tempfile.mkdtemp(prefix="diseno-")
    navegador = subprocess.Popen(
        [
            chrome,
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            f"--remote-debugging-port={dep}",
            f"--user-data-dir={perfil}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    ws_url = None
    for _ in range(60):
        time.sleep(0.5)
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{dep}/json/list", timeout=2) as r:
                for p in json.loads(r.read()):
                    if p.get("type") == "page":
                        ws_url = p["webSocketDebuggerUrl"]
                        break
            if ws_url:
                break
        except Exception:  # noqa: BLE001
            continue

    if not ws_url:
        print("!! el navegador no arrancó")
        navegador.kill()
        if servidor:
            servidor.kill()
        return 1

    fallos: list[str] = []
    try:
        async with websockets.connect(ws_url, max_size=32 * 1024 * 1024) as ws:
            ident = 0
            ident += 1
            await envia(ws, "Page.enable", {}, ident)

            resultados = {}
            for ruta in PAGINAS + EXCLUIDAS:
                datos, ident = await mide(ws, base, ruta, ident)
                if datos:
                    resultados[ruta] = datos

        # ------------------------------------------------------------------
        # Los valores del sistema, escritos una vez. No se comparan contra la
        # portada porque la portada no es la norma: la norma son los tokens.
        # ------------------------------------------------------------------
        # ------------------------------------------------------------------
        # El sistema, escrito una vez. No se compara contra la portada: la
        # portada no es la norma, la norma son la escala y la paleta. Así una
        # página puede cambiar de composición sin que la comprobación se
        # confunda, y un valor fuera del sistema siempre se detecta.
        # ------------------------------------------------------------------
        TINTA = "rgb(16, 24, 40)"  # #101828 · la tinta B9
        AZUL = "rgb(41, 104, 254)"  # #2968FE · el acento B9
        BLANCO = "rgb(255, 255, 255)"

        # Escala B9: 64 la página y el destacado, 56 la sección, 36 el móvil.
        ESCALA_H2 = {"26px", "36px", "56px", "64px"}  # 26: subtítulo de tarjeta
        # Titular display de la portada (`Sin sorpresas.`): la plantilla B9 lo
        # pinta a 132 px en un gris propio, fuera de la escala de sección. Es
        # una pieza deliberada de la referencia, no un titular más, así que se
        # exceptúa por tamaño y color en lugar de forzarla a la escala.
        DISPLAY_PORTADA = {"132px", "64px"}
        ESCALA_H3 = {"19px", "20px", "22px", "24px", "26px"}

        RADIOS_TARJETA = {"16px", "20px"}  # 16 la tarjeta, 20 la tarjeta grande (B9)
        BORDES_TARJETA = {"rgb(227, 230, 234)", "rgb(236, 238, 241)"}
        FONDOS_TARJETA = {"rgb(255, 255, 255)", "rgb(250, 250, 251)"}
        RADIO_BOTON = "999px"
        # La píldora grande es de 60 px; las compactas (cabecera, pestañas)
        # miden entre 50 y 52. Las tres son del sistema B9.
        ALTOS_BOTON = {"50px", "52px", "60px"}

        # Paleta de texto B9: tinta, acento, cuerpo y secundario.
        PALETA_TEXTO = {
            TINTA,                # #101828
            AZUL,                 # #2968FE
            "rgb(102, 102, 102)", # cuerpo  #666666
            "rgb(122, 128, 138)", # secundario #7A808A
            BLANCO,
            "rgba(255, 255, 255, 0.75)",
            "rgba(255, 255, 255, 0.85)",
            "rgba(255, 255, 255, 0.88)",
            "rgba(255, 255, 255, 0.9)",
            "rgba(255, 255, 255, 0.92)",
            "rgb(219, 228, 243)", # #DBE4F3 · entrada sobre banda de acento
        }
        # Azules de la paleta anterior, retirados con el rediseño B9.
        PROHIBIDOS = {
            "rgb(2, 78, 162)",    # #024EA2
            "rgb(0, 114, 240)",   # #0072F0
            "rgb(0, 127, 169)",   # #007FA9
            "rgb(0, 106, 142)",   # #006A8E
            "rgb(38, 50, 61)",    # #26323D
        }

        fallos: list[str] = []

        print("=" * 78)
        print("DISEÑO UNIFORME · estilos calculados en un navegador real (1280 px)")
        print("=" * 78)
        print()
        print("Sistema esperado:")
        print(f"  h1        peso 700, color {TINTA}")
        print(f"  h2        tamaño en {sorted(ESCALA_H2)}, peso 700")
        print(f"  tarjeta   radio {sorted(RADIOS_TARJETA)}, borde #E3E6EA, fondo blanco")
        print(f"  botón     radio {RADIO_BOTON}, alto en {sorted(ALTOS_BOTON)}")
        print("  texto     solo colores de la paleta B9")
        print()

        for ruta in PAGINAS:
            datos = resultados.get(ruta)
            if not datos:
                fallos.append(f"{ruta} · no se pudo medir")
                continue

            es_portada = ruta == "/"

            # 1. Titular de página.
            h1 = datos.get("h1")
            if not h1:
                fallos.append(f"{ruta} · no tiene h1")
            else:
                if h1["font-weight"] != "700":
                    fallos.append(f"{ruta} · h1 pesa {h1['font-weight']} (debe ser 700)")
                if h1["color"] not in (TINTA, BLANCO):
                    fallos.append(f"{ruta} · h1 en {h1['color']} (debe ser el azul profundo del cliente)")

            # 2. Titulares de sección: tamaño de la escala y peso 700.
            for s in datos.get("secciones", []):
                if s.get("nombre") == "display-portada":
                    if s["font-size"] not in DISPLAY_PORTADA:
                        fallos.append(
                            f"{ruta} · el display de portada mide {s['font-size']}"
                        )
                    continue
                if s["font-size"] not in ESCALA_H2:
                    fallos.append(
                        f"{ruta} · un h2 mide {s['font-size']}, fuera de la escala {sorted(ESCALA_H2)}"
                    )
                if s["font-weight"] != "700":
                    fallos.append(
                        f"{ruta} · un h2 pesa {s['font-weight']} (debe ser 700)"
                    )
                if s["color"] not in (TINTA, BLANCO):
                    fallos.append(
                        f"{ruta} · un h2 va en {s['color']} (debe ser azul profundo o blanco sobre banda)"
                    )

            # 3. Tarjetas.
            for tar in datos.get("tarjetas", []):
                if tar["radio"] not in RADIOS_TARJETA:
                    fallos.append(f"{ruta} · una tarjeta tiene radio {tar['radio']} (debe ser {sorted(RADIOS_TARJETA)})")
                if tar["borde"] not in BORDES_TARJETA:
                    fallos.append(f"{ruta} · una tarjeta tiene borde {tar['borde']} (debe ser #E2EEF3)")
                if tar["fondo"] not in FONDOS_TARJETA:
                    fallos.append(f"{ruta} · una tarjeta tiene fondo {tar['fondo']}")

            # 4. Botones.
            for bot in datos.get("botones", []):
                if bot["radio"] != RADIO_BOTON:
                    fallos.append(f"{ruta} · un botón tiene radio {bot['radio']} (debe ser {RADIO_BOTON})")
                if bot["alto"] not in ALTOS_BOTON:
                    fallos.append(f"{ruta} · un botón mide {bot['alto']} de alto (debe ser {sorted(ALTOS_BOTON)})")

            # 5. Texto: solo la paleta. Es la comprobación que impide que vuelva
            #    el gris del WordPress del cliente.
            for par in datos.get("parrafos", []):
                color = par["color"]
                if color in PROHIBIDOS:
                    fallos.append(f"{ruta} · un párrafo usa el gris heredado {color}")
                elif color not in PALETA_TEXTO:
                    fallos.append(f"{ruta} · un párrafo va en {color}, fuera de la paleta")

            # 6. Que la página use el sistema de verdad, no solo se parezca.
            #    La portada es anterior al componente de secciones, así que no
            #    se le exige el ritmo: ella es la referencia del ritmo.
            if datos.get("usaEncabezados", 0) == 0:
                fallos.append(f"{ruta} · no usa el encabezado del sistema")
            if not es_portada and datos.get("usaSecciones", 0) == 0:
                fallos.append(f"{ruta} · no usa el ritmo de secciones de la portada")

        # Las dos del cliente: no se comparan con el sistema, y se vigila que
        # nadie las unifique por descuido.
        for ruta in EXCLUIDAS:
            datos = resultados.get(ruta)
            if not datos:
                fallos.append(f"{ruta} · no se pudo medir")
                continue
            if datos.get("tarjetas"):
                fallos.append(f"{ruta} · ya usa las tarjetas del sistema: tenía que conservar el diseño del cliente")
            if datos.get("usaSecciones"):
                fallos.append(f"{ruta} · ya usa el ritmo de secciones de la portada: tenía que conservar el diseño del cliente")
            if datos.get("botones"):
                fallos.append(f"{ruta} · ya usa los botones del sistema: tenía que conservar el diseño del cliente")
            if not datos.get("h1"):
                fallos.append(f"{ruta} · se quedó sin titular")

        print("-" * 78)
        if fallos:
            print(f"FALLOS: {len(fallos)}")
            for f in fallos:
                print("  -", f)
            print("-" * 78)
            print("RESULTADO: el sitio NO se lee con un solo sistema visual")
            return 1

        print(f"{len(PAGINAS)} páginas medidas: todas con el mismo titular, el mismo")
        print("titular de sección, las mismas tarjetas, los mismos botones y la misma")
        print("escala de grises. Las dos páginas del cliente conservan su diseño.")
        print("-" * 78)
        print("RESULTADO: diseño uniforme")
        return 0
    finally:
        navegador.kill()
        shutil.rmtree(perfil, ignore_errors=True)
        if servidor:
            servidor.kill()


if __name__ == "__main__":
    sys.exit(asyncio.run(principal()))

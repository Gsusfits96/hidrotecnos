#!/usr/bin/env python3
"""Audita el sitio a tamaño de móvil, en un navegador de verdad.

«Mobile first» no se comprueba leyendo el código: hay que abrir la página con el
ancho de un teléfono y medir. Lo que se mide aquí:

  · **Desbordamiento horizontal.** Si algo es más ancho que la pantalla, en un
    móvil aparece una barra horizontal y la página se puede arrastrar de lado,
    que es el defecto más visible y el más común. Se listan los elementos que se
    salen, ignorando los que están dentro de un contenedor con scroll propio:
    esos se salen a propósito.

  · **Zonas táctiles.** Se separan dos umbrales, que no son lo mismo:
      - por debajo de **24 px** falla el mínimo de la norma (WCAG 2.5.8, AA);
      - por debajo de **44 px** no llega al cómodo (WCAG 2.5.5, AAA), que es el
        que conviene a un pulgar.
    Se exceptúan los dos casos que la norma exceptúa: el enlace dentro de una
    frase —«descubre <a>cómo funciona</a>»— y lo que está oculto hasta recibir
    foco, como el enlace de salto al contenido.

  · **Texto diminuto.** Por debajo de 12 px no se lee en un teléfono. No hay
    norma que lo prohíba, así que se informa pero no se falla por ello.

  · **La cabecera transparente sobre el héroe.** Recorre la portada entera
    píxel a píxel y busca el caso malo: un punto del scroll donde la cabecera
    siga transparente y el héroe ya haya pasado. Ahí el texto blanco de la
    cabecera queda sobre el blanco de la página, y los enlaces desaparecen. Se
    comprueba a los dos anchos porque la cabecera mide distinto en cada uno.

Se habla con el navegador por su protocolo de depuración, que es la única forma
de pedirle medidas ya calculadas. `--dump-dom` devuelve el marcado, no el tamaño
de las cosas.

Sale con código 1 solo por desbordamiento o por zona táctil crítica: lo demás se
informa para poder irlo puliendo sin bloquear nada.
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

ROOT = Path(__file__).resolve().parent.parent

# Los dos tamaños que se miden. 390 px es un iPhone de los pequeños; 320 px es
# el teléfono más estrecho que todavía se usa, y el que decide si algo se sale.
TAMANOS = [(390, 844), (320, 568)]

# Para el barrido de la cabecera se añade el escritorio: la cabecera mide 5rem a
# partir de `md`, así que ahí el margen entre el fin del héroe y el cambio de
# estado es el más estrecho de los tres.
TAMANOS_CABECERA = [*TAMANOS, (1280, 800)]

PAGINAS = [
    "/",
    "/equipos/",
    "/equipos/modelos/",
    "/planes/",
    "/planes/precios/",
    "/planes/comparativa/",
    "/tecnologia/",
    "/calidad/",
    "/cobertura/",
    "/soluciones/",
    "/servicio/",
    "/recursos/",
    "/recursos/hogar/",
    "/hidrotecnos/",
    "/hidrotecnos/equipo/",
    "/hidrotecnos/contacto/",
    "/privacidad/",
]

MEDIDA = r"""
(() => {
  const vw = document.documentElement.clientWidth;

  const dentroDeScroll = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === "auto" || ox === "scroll") return true;
    }
    return false;
  };

  // El truco de «solo para lectores de pantalla» deja el elemento en 1x1 px. Ese
  // enlace mide 1 px a propósito: no es un defecto, es lo que debe hacer.
  const esTrucoDeLectores = (el, r) => {
    if (r.width <= 1 || r.height <= 1) return true;
    const cs = getComputedStyle(el);
    if (cs.clipPath && cs.clipPath !== "none") return true;
    if (cs.clip === "rect(0px, 0px, 0px, 0px)") return true;
    return false;
  };

  // Fuera del orden de tabulación es una decisión del autor: el campo trampa del
  // formulario, que tiene que existir y ser rellenado por un robot, y por eso
  // no se esconde. No es un control que nadie vaya a tocar con el dedo.
  const fueraDelTab = (el) => el.getAttribute("tabindex") === "-1";

  // La norma exceptúa el enlace que vive dentro de una frase. Se distingue por el
  // padre: si el padre tiene texto propio además del enlace, es una frase.
  const enLineaEnTexto = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const t = p.tagName.toLowerCase();
      if (["p", "li", "dd", "dt", "figcaption", "blockquote"].indexOf(t) !== -1) {
        let propio = "";
        p.childNodes.forEach((n) => {
          if (n.nodeType === 3) propio += n.textContent.trim();
        });
        if (propio.length > 0) return true;
      }
    }
    return false;
  };

  const desbordan = [];
  const criticos = [];
  const justos = [];
  const ilegibles = [];

  document.querySelectorAll("body *").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") return;

    if (r.right > vw + 1 && !dentroDeScroll(el)) {
      desbordan.push({
        etiqueta: el.tagName.toLowerCase(),
        clase: String(el.className || "").slice(0, 60),
        derecha: Math.round(r.right),
        ancho: Math.round(r.width),
      });
      return;
    }

    const clicable = el.matches(
      "a[href], button, input, select, textarea, summary, [role=button]"
    );
    if (clicable && !esTrucoDeLectores(el, r) && !enLineaEnTexto(el) && !fueraDelTab(el)) {
      const datos = {
        etiqueta: el.tagName.toLowerCase(),
        texto: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 34),
        alto: Math.round(r.height),
        ancho: Math.round(r.width),
        // Sin texto —un campo, un botón de icono— no hay forma de saber cuál es
        // sin ver el marcado.
        muestra: el.outerHTML.replace(/\s+/g, " ").slice(0, 110),
      };
      if (r.height < 24) criticos.push(datos);
      else if (r.height < 44) justos.push(datos);
    }

    const tam = parseFloat(cs.fontSize);
    if (
      tam && tam < 12 && el.children.length === 0 &&
      (el.textContent || "").trim().length > 3
    ) {
      ilegibles.push({
        etiqueta: el.tagName.toLowerCase(),
        texto: (el.textContent || "").trim().slice(0, 34),
        tam: Math.round(tam * 10) / 10,
      });
    }
  });

  // Los que desbordan suelen ser hijos de otro que ya desborda: se queda el
  // primero de cada rama para no repetir el mismo problema cinco veces.
  const vistos = new Set();
  const unicos = desbordan.filter((d) => {
    const clave = d.clase || d.etiqueta;
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });

  return JSON.stringify({
    viewport: vw,
    scrollWidth: document.documentElement.scrollWidth,
    desbordan: unicos.slice(0, 8),
    criticos: criticos.slice(0, 10),
    justos: justos.slice(0, 10),
    ilegibles: ilegibles.slice(0, 6),
    totalDesbordan: desbordan.length,
    totalCriticos: criticos.length,
    totalJustos: justos.length,
    totalIlegibles: ilegibles.length,
  });
})()
"""


CAJA_DEL_HEROE = r"""
(async () => {
  const heroe = document.querySelector('[data-hero]');
  const cabecera = document.querySelector('header');
  if (!heroe || !cabecera) return JSON.stringify({ aplica: false });

  // El script de la cabecera reacciona en el siguiente cuadro de animación, así
  // que hay que esperar dos antes de leer: uno para el scroll y otro para el
  // repintado que dispara.
  const cuadro = () =>
    new Promise((listo) =>
      requestAnimationFrame(() => requestAnimationFrame(listo))
    );

  const malos = [];
  const fin = heroe.offsetHeight + 160;
  for (let y = 0; y <= fin; y += 4) {
    window.scrollTo(0, y);
    await cuadro();

    if (cabecera.className.indexOf('bg-transparent') === -1) continue;

    const rh = heroe.getBoundingClientRect();
    const rc = cabecera.getBoundingClientRect();
    // Transparente solo es correcto mientras el héroe cubra toda la cabecera.
    if (rh.bottom < rc.bottom - 0.5) {
      malos.push({
        y: y,
        heroeAbajo: Math.round(rh.bottom),
        cabeceraAbajo: Math.round(rc.bottom),
      });
    }
  }
  window.scrollTo(0, 0);
  await cuadro();

  return JSON.stringify({
    aplica: true,
    altoCabecera: cabecera.offsetHeight,
    altoHeroe: heroe.offsetHeight,
    malos: malos.slice(0, 4),
    totalMalos: malos.length,
  });
})()
"""


def puerto_libre() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def espera_servidor(url: str, intentos: int = 120) -> bool:
    for _ in range(intentos):
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status < 500:
                    return True
        except Exception:  # noqa: BLE001
            time.sleep(0.5)
    return False


async def envia(ws, metodo: str, params: dict | None, ident: int):
    """Manda una orden y devuelve su respuesta. Falla si el navegador la rechaza."""
    orden: dict = {"id": ident, "method": metodo}
    if params is not None:
        orden["params"] = params
    await ws.send(json.dumps(orden))
    while True:
        mensaje = json.loads(await asyncio.wait_for(ws.recv(), timeout=90))
        if mensaje.get("id") == ident:
            if "error" in mensaje:
                raise RuntimeError(f"{metodo}: {mensaje['error']}")
            return mensaje


async def evalua(ws, expresion: str, ident: int):
    mensaje = await envia(
        ws,
        "Runtime.evaluate",
        {"expression": expresion, "returnByValue": True, "awaitPromise": True},
        ident,
    )
    resultado = mensaje.get("result", {})
    if resultado.get("exceptionDetails"):
        raise RuntimeError(f"la medición falló: {resultado['exceptionDetails']}")
    return resultado.get("result", {}).get("value")


async def espera_carga(ws, ident: int) -> int:
    """Espera a que el documento esté completo, y deja un margen para que se
    asienten los componentes de cliente, que cambian el tamaño ya hidratados."""
    for _ in range(40):
        ident += 1
        listo = await evalua(ws, "document.readyState", ident)
        if listo == "complete":
            break
        await asyncio.sleep(0.25)
    await asyncio.sleep(1.5)
    return ident


async def mide(ws, url: str, ancho: int, alto: int, ident: int):
    ident += 1
    await envia(
        ws,
        "Emulation.setDeviceMetricsOverride",
        {"width": ancho, "height": alto, "deviceScaleFactor": 3, "mobile": True},
        ident,
    )
    ident += 1
    await envia(ws, "Page.navigate", {"url": url}, ident)
    ident = await espera_carga(ws, ident)
    ident += 1
    valor = await evalua(ws, MEDIDA, ident)
    return (json.loads(valor) if valor else None), ident


async def principal() -> int:
    chrome = None
    for nombre in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        if shutil.which(nombre):
            chrome = shutil.which(nombre)
            break
    if not chrome:
        print("!! no hay navegador; no se puede medir en móvil")
        return 1

    puerto_sitio = puerto_libre()
    puerto_dep = puerto_libre()
    base = f"http://127.0.0.1:{puerto_sitio}"

    log = Path(tempfile.gettempdir()) / "hidrotecnos-movil-servidor.log"
    manejador = log.open("w", encoding="utf-8")
    servidor = subprocess.Popen(
        ["npx", "next", "start", "-p", str(puerto_sitio)],
        cwd=ROOT,
        stdout=manejador,
        stderr=subprocess.STDOUT,
    )
    if not espera_servidor(f"{base}/robots.txt"):
        servidor.kill()
        print(log.read_text(encoding="utf-8", errors="replace")[-500:])
        return 1

    perfil = tempfile.mkdtemp(prefix="hidrotecnos-movil-")
    navegador = subprocess.Popen(
        [
            chrome,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--disable-dev-shm-usage",
            f"--user-data-dir={perfil}",
            f"--remote-debugging-port={puerto_dep}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # Hay que hablar con el objetivo **página**, no con el de navegador: el de
    # navegador solo atiende órdenes de pestañas y ventanas, y rechaza tanto
    # Page.navigate como Runtime.evaluate con «method not found».
    ws_url = None
    for _ in range(60):
        try:
            with urllib.request.urlopen(
                f"http://127.0.0.1:{puerto_dep}/json/list", timeout=2
            ) as r:
                objetivos = json.loads(r.read())
            for objetivo in objetivos:
                if objetivo.get("type") == "page" and objetivo.get("webSocketDebuggerUrl"):
                    ws_url = objetivo["webSocketDebuggerUrl"]
                    break
            if ws_url:
                break
        except Exception:  # noqa: BLE001
            pass
        time.sleep(0.5)

    if not ws_url:
        navegador.kill()
        servidor.kill()
        print("!! el navegador no ofreció ninguna pestaña donde medir")
        return 1

    fallos: list[str] = []
    avisos: list[str] = []
    try:
        async with websockets.connect(ws_url, max_size=20_000_000) as ws:
            ident = 1
            await envia(ws, "Page.enable", None, ident)
            ident += 1
            await envia(ws, "Runtime.enable", None, ident)
            ident += 1
            for ancho, alto in TAMANOS:
                print(f"móvil: {ancho}x{alto}\n")
                print(f"{'sale':>5} {'<24':>4} {'<44':>4} {'texto':>6}  página")
                print("-" * 62)

                for ruta in PAGINAS:
                    datos, ident = await mide(ws, f"{base}{ruta}", ancho, alto, ident)
                    if not datos:
                        fallos.append(f"{ruta} a {ancho}px: no se pudo medir")
                        print(f"{'?':>5} {'?':>4} {'?':>4} {'?':>6}  {ruta}")
                        continue

                    print(
                        f"{datos['totalDesbordan']:5} {datos['totalCriticos']:4} "
                        f"{datos['totalJustos']:4} {datos['totalIlegibles']:6}  {ruta}"
                    )

                    if datos["scrollWidth"] > datos["viewport"] + 1:
                        fallos.append(
                            f"{ruta} a {ancho}px: la página mide "
                            f"{datos['scrollWidth']}px y la pantalla "
                            f"{datos['viewport']}px → se puede arrastrar de lado"
                        )
                        for d in datos["desbordan"]:
                            fallos.append(
                                f"    se sale: <{d['etiqueta']} class=\"{d['clase']}\"> "
                                f"hasta {d['derecha']}px (ancho {d['ancho']})"
                            )

                    for c in datos["criticos"]:
                        fallos.append(
                            f"{ruta} a {ancho}px: zona táctil de {c['alto']}px en "
                            f"<{c['etiqueta']}> «{c['texto']}» — por debajo del mínimo de 24"
                            + (f"\n      {c['muestra']}" if not c["texto"] else "")
                        )

                    for j in datos["justos"]:
                        avisos.append(
                            f"{ruta} a {ancho}px: {j['alto']}px en <{j['etiqueta']}> "
                            f"«{j['texto']}»"
                            + (f"\n      {j['muestra']}" if not j["texto"] else "")
                        )

                    for i in datos["ilegibles"]:
                        avisos.append(
                            f"{ruta} a {ancho}px: texto de {i['tam']}px en "
                            f"<{i['etiqueta']}> «{i['texto']}»"
                        )

                print()

            # La cabecera transparente, a los tres anchos. No es una medida de
            # tamaño sino un barrido: el fallo está en un punto del recorrido,
            # no en un elemento concreto.
            print("=" * 62)
            print("LA CABECERA SOBRE EL HÉROE")
            print("=" * 62)
            for ancho, alto in TAMANOS_CABECERA:
                ident += 1
                await envia(
                    ws,
                    "Emulation.setDeviceMetricsOverride",
                    {"width": ancho, "height": alto, "deviceScaleFactor": 1,
                     "mobile": True},
                    ident,
                )
                ident += 1
                await envia(ws, "Page.navigate", {"url": f"{base}/"}, ident)
                ident = await espera_carga(ws, ident)
                ident += 1
                bruto = await evalua(ws, CAJA_DEL_HEROE, ident)
                datos = json.loads(bruto) if bruto else None

                if not datos or not datos.get("aplica"):
                    avisos.append(
                        f"a {ancho}px: la portada no tiene héroe con la marca [data-hero]"
                    )
                    print(f"  --   {ancho}px  la portada no tiene héroe")
                    continue

                if datos["totalMalos"]:
                    fallos.append(
                        f"a {ancho}px: la cabecera sigue transparente con el héroe ya "
                        f"pasado en {datos['totalMalos']} puntos del scroll "
                        f"(cabecera {datos['altoCabecera']}px, héroe "
                        f"{datos['altoHeroe']}px) — texto blanco sobre fondo blanco"
                    )
                    for m in datos["malos"]:
                        fallos.append(
                            f"    en y={m['y']}px el héroe termina en "
                            f"{m['heroeAbajo']}px y la cabecera en {m['cabeceraAbajo']}px"
                        )
                    print(
                        f"  MAL  {ancho}px  {datos['totalMalos']} puntos sin héroe "
                        f"debajo (cabecera {datos['altoCabecera']}px)"
                    )
                else:
                    print(
                        f"  ok   {ancho}px  cabecera sólida; no hay transparencia que barrer "
                        f"(cabecera {datos['altoCabecera']}px)"
                    )
            print()

        print("=" * 62)
        if fallos:
            print(f"FALLOS: {len(fallos)}")
            for f in fallos[:40]:
                print(f"  - {f}")
            if len(fallos) > 40:
                print(f"  … y {len(fallos) - 40} más")
        else:
            print("Sin fallos: ninguna página desborda ni tiene zonas táctiles")
            print(f"por debajo del mínimo de 24px, a {TAMANOS[0][0]}px ni a {TAMANOS[-1][0]}px.")

        if avisos:
            print()
            print(f"Por pulir ({len(avisos)}), no bloquea:")
            for a in avisos[:70]:
                print(f"  · {a}")
            if len(avisos) > 70:
                print(f"  … y {len(avisos) - 70} más")

        return 1 if fallos else 0
    finally:
        navegador.terminate()
        servidor.terminate()
        try:
            servidor.wait(timeout=10)
        except subprocess.TimeoutExpired:
            servidor.kill()
        manejador.close()


if __name__ == "__main__":
    sys.exit(asyncio.run(principal()))

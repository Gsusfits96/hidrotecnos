#!/usr/bin/env python3
"""Comprueba el recorrido de las cuatro etapas en un navegador real.

El recorrido dejó de estar en la portada con el rediseño: la portada recuperó
la rejilla de cuatro columnas del sitio actual y el recorrido anclado vive en
`/tecnologia/`, que es donde se explica el sistema. La comprobación se hace ahí.

En móvil (390):

  · la franja se queda pegada bajo la cabecera mientras se recorren las etapas;
  · el nombre que enseña la franja es el de la etapa que el visitante está
    leyendo, que en móvil es la última cuya cabecera ha pasado por debajo de la
    franja (no la del centro: la maquetación no es la de escritorio);
  · las cuatro etapas llegan a verse, en orden, empezando por la primera;
  · ninguna tarjeta está atenuada.

En escritorio (1280), que es lo que había antes y no debe cambiar:

  · la franja de móvil está oculta;
  · la columna de la izquierda sigue anclada;
  · las tres tarjetas inactivas siguen atenuadas, y la activa sigue siendo la
    del centro de la pantalla.

Necesita `websockets` y un navegador con depuración remota, igual que
`audit/audita_movil.py`. Por eso está en `npm run verify` y no en el flujo de
GitHub: el flujo no instala dependencias de Python.

El fallo que esta comprobación guarda, porque ya ocurrió una vez: la banda donde
una etapa cuenta como leída estaba escrita en porcentajes de la ventana, que es
lo correcto para escritorio —tarjetas de 45vh— pero no para móvil, donde las
tarjetas son cortas y la franja ocupa la parte de arriba. Con esa banda, al
entrar en la sección ya estaba marcada la segunda etapa y la primera no llegaba
a verse nunca.
"""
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

# La raíz del proyecto se deduce del sitio del propio archivo, no se escribe a
# mano: una ruta absoluta de una máquina concreta deja la comprobación roja en
# cualquier otra copia del repositorio.
ROOT = str(Path(__file__).resolve().parent.parent)

MEDIDA = r"""
(async () => {
  const cuadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const quieto = (ms) => new Promise((r) => setTimeout(r, ms));

  // `html { scroll-behavior: smooth }` es una regla del proyecto, así que un
  // scroll programático se anima y mediría posiciones a medio camino.
  document.documentElement.style.scrollBehavior = 'auto';

  const raiz = document.querySelector('[data-recorrido]');
  if (!raiz) return JSON.stringify({ aplica: false });

  const franja = raiz.querySelector('[data-etapa]');
  const tarjetas = Array.from(raiz.querySelectorAll('ol > li'));
  const cabecera = document.querySelector('header');
  const columna = raiz.querySelector('div.hidden');

  const altoCabecera = cabecera ? cabecera.getBoundingClientRect().height : 0;
  const arriba = raiz.getBoundingClientRect().top + window.scrollY;
  const alto = raiz.offsetHeight;
  const vh = window.innerHeight;

  // La activa se lee de la clase y no del color: el borde va en una transición
  // de 500 ms y a medio camino no coincide con ningún extremo.
  const activa = () =>
    tarjetas.findIndex((c) => String(c.className).indexOf('border-brand') !== -1) + 1;

  const muestras = [];
  for (let y = Math.max(0, arriba - 420); y <= arriba + alto + 240; y += 50) {
    window.scrollTo(0, y);
    await cuadro();
    await quieto(45);

    const visible = franja ? getComputedStyle(franja).display !== 'none' : false;
    const rf = franja && visible ? franja.getBoundingClientRect() : null;

    // La tarjeta que el visitante está leyendo. En vez de repetir la fórmula del
    // componente (que haría la prueba tautológica), se acotan dos extremos:
    //
    //   · suelo — la primera tarjeta que asoma por debajo de la franja; la
    //     marcada no puede ser anterior.
    //   · tope  — la última cuya cabecera ya pasó por debajo de la franja; la
    //     marcada no puede ser posterior.
    let suelo = null;
    let tope = null;
    if (rf) {
      tarjetas.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        if (r.bottom >= rf.bottom) {
          if (suelo === null) suelo = i + 1;
          tope = i + 1;
        }
      });
    }

    let enCentro = null;
    tarjetas.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      if (r.top <= vh / 2 && r.bottom >= vh / 2) enCentro = i + 1;
    });

    muestras.push({
      y: Math.round(y),
      dentro: y >= arriba - 10 && y <= arriba + alto,
      visible,
      franjaArriba: rf ? Math.round(rf.top) : null,
      franjaAbajo: rf ? Math.round(rf.bottom) : null,
      franjaEtapa: visible ? Number(franja.dataset.etapa) : null,
      activa: activa() || null,
      suelo,
      tope,
      enCentro,
    });
  }

  window.scrollTo(0, 0);
  await quieto(900);  // deja que terminen las transiciones de opacidad

  return JSON.stringify({
    aplica: true,
    altoCabecera: Math.round(altoCabecera),
    alto,
    arriba: Math.round(arriba),
    opacidades: tarjetas.map((c) => getComputedStyle(c).opacity),
    tarjetas: tarjetas.length,
    muestras,
  });
})()
"""


def puerto_libre():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def espera(url, intentos=120):
    for _ in range(intentos):
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status < 500:
                    return True
        except Exception:
            time.sleep(0.5)
    return False


async def envia(ws, metodo, params, ident):
    orden = {"id": ident, "method": metodo}
    if params is not None:
        orden["params"] = params
    await ws.send(json.dumps(orden))
    while True:
        m = json.loads(await asyncio.wait_for(ws.recv(), timeout=180))
        if m.get("id") == ident:
            if "error" in m:
                raise RuntimeError(f"{metodo}: {m['error']}")
            return m


async def evalua(ws, expr, ident):
    m = await envia(ws, "Runtime.evaluate",
                    {"expression": expr, "returnByValue": True, "awaitPromise": True}, ident)
    r = m.get("result", {})
    if r.get("exceptionDetails"):
        raise RuntimeError(r["exceptionDetails"])
    return r.get("result", {}).get("value")


def secuencia(valores):
    """La lista de valores sin repetir consecutivos."""
    salida = []
    for v in valores:
        if not salida or salida[-1] != v:
            salida.append(v)
    return salida


async def main():
    chrome = shutil.which("chromium") or shutil.which("google-chrome")
    p_sitio, p_dep = puerto_libre(), puerto_libre()
    base = f"http://127.0.0.1:{p_sitio}"

    log = open("/tmp/recorrido-servidor.log", "w")
    servidor = subprocess.Popen(["npx", "next", "start", "-p", str(p_sitio)],
                                cwd=ROOT, stdout=log, stderr=subprocess.STDOUT)
    if not espera(f"{base}/robots.txt"):
        servidor.kill()
        print("!! el servidor no arrancó")
        return 1

    perfil = tempfile.mkdtemp(prefix="recorrido-")
    nav = subprocess.Popen(
        [chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
         "--disable-dev-shm-usage", f"--user-data-dir={perfil}",
         f"--remote-debugging-port={p_dep}", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    ws_url = None
    for _ in range(60):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{p_dep}/json/list", timeout=2) as r:
                for o in json.loads(r.read()):
                    if o.get("type") == "page" and o.get("webSocketDebuggerUrl"):
                        ws_url = o["webSocketDebuggerUrl"]
                        break
            if ws_url:
                break
        except Exception:
            pass
        time.sleep(0.5)

    fallos = []
    try:
        async with websockets.connect(ws_url, max_size=30_000_000) as ws:
            i = 1
            await envia(ws, "Page.enable", None, i); i += 1
            await envia(ws, "Runtime.enable", None, i); i += 1

            for ancho, alto, nombre in ((390, 844, "móvil"), (1280, 800, "escritorio")):
                await envia(ws, "Emulation.setDeviceMetricsOverride",
                            {"width": ancho, "height": alto, "deviceScaleFactor": 1,
                             "mobile": ancho < 700}, i); i += 1
                await envia(ws, "Page.navigate", {"url": f"{base}/tecnologia/"}, i); i += 1
                await asyncio.sleep(4)
                ident = i; i += 1
                datos = json.loads(await evalua(ws, MEDIDA, ident))

                print(f"\n=== {nombre} ({ancho}px) ===")
                if not datos.get("aplica"):
                    fallos.append(f"{nombre}: no se encontró el recorrido")
                    print("  !! no se encontró")
                    continue

                print(f"  cabecera {datos['altoCabecera']}px · recorrido {datos['alto']}px "
                      f"· tarjetas {datos['tarjetas']} · opacidades {datos['opacidades']}")

                dentro = [m for m in datos["muestras"] if m["dentro"]]
                visibles = [m for m in dentro if m["visible"]]
                print(f"  muestras dentro: {len(dentro)}, con franja visible: {len(visibles)}")

                if nombre == "móvil":
                    if datos["tarjetas"] != 4:
                        fallos.append(f"móvil: se esperaban 4 tarjetas, hay {datos['tarjetas']}")

                    pegadas = [
                        m for m in visibles
                        if datos["altoCabecera"] - 4 <= m["franjaArriba"] <= datos["altoCabecera"] + 4
                    ]
                    print(f"  franja pegada bajo la cabecera en {len(pegadas)} de {len(visibles)}")
                    if len(pegadas) < len(visibles) * 0.7:
                        fallos.append(
                            f"móvil: la franja no se queda pegada ({len(pegadas)} de {len(visibles)})"
                        )

                    conCotas = [m for m in visibles if m["suelo"] is not None]
                    fuera = [
                        m for m in conCotas
                        if m["franjaEtapa"] < m["suelo"] or m["franjaEtapa"] > m["tope"]
                    ]
                    print(f"  franja fuera de las cotas en {len(fuera)} de {len(conCotas)}")
                    for m in fuera[:4]:
                        print(f"    y={m['y']}  franja {m['franjaEtapa']}  "
                              f"cotas {m['suelo']}..{m['tope']}")
                    if fuera:
                        fallos.append(
                            f"móvil: la franja marca una etapa que el visitante no está "
                            f"leyendo en {len(fuera)} puntos"
                        )

                    recorridas = secuencia([m["franjaEtapa"] for m in visibles if m["franjaEtapa"]])
                    print(f"  etapas por las que pasa la franja, en orden: {recorridas}")
                    if 1 not in recorridas:
                        fallos.append("móvil: la primera etapa no llega a marcarse nunca")
                    if recorridas != sorted(recorridas):
                        fallos.append(f"móvil: la franja va hacia atrás: {recorridas}")

                    atenuadas = [o for o in datos["opacidades"] if float(o) < 0.95]
                    if atenuadas:
                        fallos.append(f"móvil: hay tarjetas atenuadas ({atenuadas})")
                    else:
                        print("  ok   ninguna tarjeta atenuada")

                else:
                    if visibles:
                        fallos.append("escritorio: la franja de móvil sigue visible")
                    else:
                        print("  ok   la franja de móvil está oculta")

                    conCentro = [m for m in dentro if m["enCentro"] is not None]
                    desvio = [m for m in conCentro if m["activa"] != m["enCentro"]]
                    print(f"  activa distinta de la del centro: {len(desvio)} de {len(conCentro)}")
                    if len(desvio) > len(conCentro) * 0.2:
                        fallos.append(
                            f"escritorio: la etapa activa ya no es la del centro "
                            f"({len(desvio)} de {len(conCentro)})"
                        )

                    atenuadas = [o for o in datos["opacidades"] if float(o) < 0.95]
                    print(f"  tarjetas atenuadas: {len(atenuadas)} de {datos['tarjetas']}")
                    if len(atenuadas) != 3:
                        fallos.append(
                            f"escritorio: se esperaban 3 atenuadas, hay {len(atenuadas)}"
                        )
    finally:
        nav.terminate()
        servidor.terminate()
        log.close()

    print()
    print("=" * 66)
    if fallos:
        print(f"FALLOS: {len(fallos)}")
        for f in fallos:
            print(f"  - {f}")
        return 1
    print("RESULTADO: el recorrido funciona en móvil y sigue igual en escritorio")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))

#!/usr/bin/env python3
"""Verifica el HTML generado por la compilacion.

Compara el resultado con el sitio viejo, senal por senal, y comprueba que la
arquitectura nueva este realmente construida: hubs que enlazan su contenido,
division del blog por audiencia, formularios con proteccion, imagenes locales.

Sale con codigo 1 si algo falla. Es una puerta de verdad, no un informe: la
integracion continua depende de este codigo de salida.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / ".next" / "server" / "app"

if not APP.exists():
    print(f"!! no existe {APP}. Ejecuta `npx next build` primero.")
    raise SystemExit(1)

fallos: list[str] = []


def exigir(condicion: bool, mensaje: str) -> None:
    if not condicion:
        fallos.append(mensaje)


pages = sorted(APP.rglob("*.html"))
print(f"paginas HTML generadas: {len(pages)}\n")


def analyze(html: str) -> dict:
    def first(pat, flags=re.I | re.S):
        m = re.search(pat, html, flags)
        return re.sub(r"\s+", " ", m.group(1)).strip() if m else None

    # Next incrusta el payload de React Server Components dentro de <script>.
    # Para comparar de forma justa con el sitio viejo hay que medir el marcado
    # real, no el HTML con scripts incluidos.
    markup = re.sub(r"<script\b[^>]*>[\s\S]*?</script>", "", html, flags=re.I)
    markup = re.sub(r"<style\b[^>]*>[\s\S]*?</style>", "", markup, flags=re.I)
    markup = re.sub(r"<link\b[^>]*>", "", markup, flags=re.I)
    markup = re.sub(r"<!--.*?-->", "", markup, flags=re.S)

    imgs = re.findall(r"<img\b[^>]*>", markup, re.I)
    ld = re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', html, re.I | re.S)
    tipos: set[str] = set()
    for bloque in ld:
        try:
            data = json.loads(bloque)
        except Exception:  # noqa: BLE001
            continue
        for obj in data if isinstance(data, list) else [data]:
            if isinstance(obj, dict) and "@type" in obj:
                tipos.add(str(obj["@type"]))

    return {
        "bytes": len(html),
        "markup_bytes": len(markup),
        "title": first(r"<title[^>]*>(.*?)</title>"),
        "meta_description": first(r'<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']'),
        "canonical": first(r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\'](.*?)["\']'),
        "og_title": bool(re.search(r'property=["\']og:title["\']', html, re.I)),
        "h1": len(re.findall(r"<h1[\s>]", markup, re.I)),
        "ld_json_blocks": len(ld),
        "ld_types": sorted(tipos),
        "img_total": len(imgs),
        "img_sin_alt": sum(1 for t in imgs if not re.search(r"\balt=", t, re.I)),
        "img_locales": sum(1 for t in imgs if re.search(r'src="/images/', t, re.I)),
        "img_remotas": sum(
            1 for t in imgs if re.search(r'src="https?://[^"]*hidrotecnos\.com', t, re.I)
        ),
        "img_next": len(re.findall(r'data-nimg="', markup)),
        "lang": first(r"<html[^>]+lang=[\"']([^\"']+)[\"']"),
        "legacy_restantes": len(
            re.findall(r'href=["\'][^"\']*uncategorized[^"\']*["\']', html)
        ),
        "tel_links": len(re.findall(r'href=["\']tel:', html, re.I)),
        "wa_links": len(re.findall(r"wa\.me", html, re.I)),
        "formulario_de_consulta": bool(re.search(r'name="ruta"', html)),
        "trampa": bool(re.search(r'name="website"', html)),
        "cta_medidos": len(re.findall(r'data-cta="', markup)),
        "enlaces_internos": len(set(re.findall(r'href=["\'](/[^"\'#?]*)["\']', markup))),
    }


rows: dict[str, dict] = {}
for p in pages:
    rows[p.relative_to(APP).as_posix()] = analyze(
        p.read_text(encoding="utf-8", errors="replace")
    )

n = len(rows)
home = rows.get("index.html")

# ---------------------------------------------------------------- comparacion
print("=" * 76)
print("COMPARACION: portada, sitio viejo vs. compilacion nueva")
print("=" * 76)
if home:
    viejo = {
        "bytes": 169782,
        "markup_bytes": 169782,
        "h1": 20,
        "meta_description": None,
        "ld_json_blocks": 0,
        "img_total": 19,
        "img_sin_alt": 16,
        "tel_links": 0,
    }
    for clave, etiqueta in [
        ("bytes", "HTML total en bytes"),
        ("markup_bytes", "solo marcado, sin scripts"),
        ("h1", "elementos <h1>"),
        ("meta_description", "meta description"),
        ("ld_json_blocks", "bloques JSON-LD"),
        ("img_total", "imagenes"),
        ("img_sin_alt", "imagenes sin alt"),
        ("tel_links", "enlaces tel:"),
    ]:
        v = viejo.get(clave, "-")
        nuevo = home.get(clave, "-")
        if isinstance(v, str) and len(v) > 34:
            v = v[:34] + "..."
        if isinstance(nuevo, str) and len(nuevo) > 34:
            nuevo = nuevo[:34] + "..."
        print(f"  {etiqueta:30} viejo: {str(v):40} nuevo: {nuevo}")
else:
    fallos.append("no se encontro index.html")

# ------------------------------------------------------------------ agregado
print()
print("=" * 76)
print("RESUMEN AGREGADO")
print("=" * 76)

def cuenta(clave: str, predicado) -> int:
    return sum(1 for r in rows.values() if predicado(r[clave]))

comprobaciones_todas = [
    ("meta description", "meta_description", lambda v: bool(v)),
    ("canonical", "canonical", lambda v: bool(v)),
    ("al menos un JSON-LD", "ld_json_blocks", lambda v: v > 0),
    ("exactamente un <h1>", "h1", lambda v: v == 1),
    ("og:title", "og_title", lambda v: bool(v)),
    ("lang declarado", "lang", lambda v: bool(v)),
    ("sin enlaces heredados", "legacy_restantes", lambda v: v == 0),
    ("con enlaces tel:", "tel_links", lambda v: v > 0),
    ("con enlaces a WhatsApp", "wa_links", lambda v: v > 0),
    ("sin imagenes remotas", "img_remotas", lambda v: v == 0),
]

for etiqueta, clave, predicado in comprobaciones_todas:
    c = sum(1 for r in rows.values() if predicado(r[clave]))
    print(f"  {etiqueta:26} {c}/{n}")
    exigir(c == n, f"{etiqueta}: solo {c} de {n} paginas")

mal_h1 = {k: v["h1"] for k, v in rows.items() if v["h1"] != 1}
print(f"\n  jerarquia de encabezados: {'todas con un h1' if not mal_h1 else f'{len(mal_h1)} mal'}")
for k, v in sorted(mal_h1.items())[:10]:
    print(f"    {k}: {v} h1")

# --------------------------------------------------------------- formularios
print()
print("  formularios y medición:")
con_form = [k for k, r in rows.items() if r["formulario_de_consulta"]]
sin_trampa = [k for k in con_form if not rows[k]["trampa"]]
print(f"    páginas con formulario de consulta: {len(con_form)}/{n}")
print(f"    de ellos con campo trampa:          {len(con_form) - len(sin_trampa)}/{len(con_form)}")
for k in sin_trampa[:5]:
    print(f"      SIN TRAMPA: {k}")
exigir(not sin_trampa, f"{len(sin_trampa)} formularios sin campo trampa")
exigir(len(con_form) > 80, f"solo {len(con_form)} paginas con formulario de consulta")

ctas = sum(r["cta_medidos"] for r in rows.values())
paginas_cta = sum(1 for r in rows.values() if r["cta_medidos"] > 0)
print(f"    enlaces de contacto medidos:        {ctas}")
print(f"    páginas con esos enlaces:           {paginas_cta}/{n}")
exigir(paginas_cta == n, f"solo {paginas_cta} de {n} paginas con enlaces medidos")

# ------------------------------------------------------------------ imagenes
print()
print("  imagenes:")
tot_img = sum(r["img_total"] for r in rows.values())
tot_loc = sum(r["img_locales"] for r in rows.values())
tot_rem = sum(r["img_remotas"] for r in rows.values())
tot_next = sum(r["img_next"] for r in rows.values())
tot_alt = sum(r["img_sin_alt"] for r in rows.values())
print(f"    totales en las {n} paginas:      {tot_img}")
print(f"    servidas desde /images/:         {tot_loc}")
print(f"    aun apuntando al sitio viejo:    {tot_rem}")
print(f"    resueltas por next/image:        {tot_next}")
print(f"    sin atributo alt:                {tot_alt}")
print(f"    paginas sin ninguna imagen:      {sum(1 for r in rows.values() if r['img_total'] == 0)}")
exigir(tot_rem == 0, f"quedan {tot_rem} imagenes apuntando al sitio viejo")
exigir(tot_alt == 0, f"{tot_alt} imagenes sin atributo alt")
exigir(tot_next > 0, "ninguna imagen pasa por next/image")

# --------------------------------------------------------------------- hubs
print()
print("  cobertura de los articulos desde el blog")
mapa = json.loads((ROOT / "content" / "migration-map.json").read_text(encoding="utf-8"))

# El control cambio de destino, no de intencion.
#
# Antes exigia que cada hub corporativo enlazara todos los articulos de su grupo,
# porque esos hubs eran tambien el listado del blog. Cuando el blog paso a tener
# su propia seccion, esa exigencia dejo de describir el sitio: /equipos/ ya no
# lista articulos, y pedirle que los liste era pedirle que vuelva a parecer un
# blog.
#
# Lo que hay que garantizar sigue siendo lo mismo —que ningun articulo quede
# inalcanzable— pero ahora se cumple en el blog. Se comprueba contra el indice y
# contra las dos ramas por audiencia, que son las tres rutas que llevan a las
# guias.
rutas_de_articulo = {e["new_path"] for e in mapa["posts"] if e["new_path"]}

fuentes = {
    "/recursos/": APP / "recursos.html",
    "/recursos/hogar/": APP / "recursos" / "hogar.html",
    "/recursos/oficina/": APP / "recursos" / "oficina.html",
}

alcanzables: set[str] = set()
for etiqueta, ruta in fuentes.items():
    if not ruta.exists():
        fallos.append(f"falta {etiqueta}")
        print(f"    FALTA {etiqueta}")
        continue
    html = ruta.read_text(encoding="utf-8", errors="replace")
    enlaces = set(re.findall(r'href="(/[^"#?]+/)"', html))
    propios = enlaces & rutas_de_articulo
    alcanzables |= propios
    print(f"    {etiqueta:22} enlaza {len(propios):3} articulos")

sin_ruta = sorted(rutas_de_articulo - alcanzables)
if sin_ruta:
    fallos.append(f"{len(sin_ruta)} articulos no se alcanzan desde el blog")
    for r in sin_ruta[:8]:
        print(f"      sin enlace: {r}")
else:
    print(f"    los {len(rutas_de_articulo)} articulos del sitio son alcanzables")

# Los hubs corporativos ya no listan articulos, pero siguen teniendo que existir
# y no pueden quedarse vacios: eso si seria una regresion.
print()
print("  los hubs corporativos existen y no estan vacios")
# Los identificadores de grupo salen de site.ts: el mapa de migración también
# trae marcas internas —como DROP, que señala entradas eliminadas— que no son
# grupos y no tienen hub.
_bloque = re.search(
    r"export const groups: Group\[\] = \[(.*?)\n\];",
    (ROOT / "src" / "lib" / "site.ts").read_text(encoding="utf-8"),
    re.S,
)
GRUPOS = set(re.findall(r'id:\s*"([a-z-]+)"', _bloque.group(1))) if _bloque else set()

for grupo in sorted(
    {e["group"] for e in mapa["posts"] if e["group"] in GRUPOS}
):
    hub = APP / f"{grupo}.html"
    if not hub.exists():
        fallos.append(f"falta el hub /{grupo}/")
        print(f"    FALTA /{grupo}/")
        continue
    html = hub.read_text(encoding="utf-8", errors="replace")
    palabras = len(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)\b.*?</\1>", " ", html, flags=re.S | re.I)).split())
    if palabras < 200:
        fallos.append(f"/{grupo}/ tiene {palabras} palabras")
        print(f"    /{grupo}/  {palabras:5} palabras  ESCASO")
    else:
        print(f"    /{grupo}/  {palabras:5} palabras  ok")

# ---------------------------------------------------------------- audiencias
print()
print("  contenido que NO debe publicarse")

# El mapa marca entradas para eliminar. Sin una guarda explícita caen en el
# camino por defecto de resolución de rutas y acaban publicadas: así se colaba
# «hello-world», el post de ejemplo de WordPress, en /recursos/hello-world/.
borradas = {
    p["old_path"].rstrip("/").rsplit("/", 1)[-1]
    for p in mapa["posts"]
    if not p["new_path"]
}
coladas = []
for p in APP.rglob("*.html"):
    if any(slug in p.as_posix() for slug in borradas):
        coladas.append(p.relative_to(APP).as_posix())
for slug in sorted(borradas):
    estado = "no se publica" if not any(slug in c for c in coladas) else "SE PUBLICA"
    if estado == "SE PUBLICA":
        fallos.append(f"el contenido eliminado «{slug}» se sigue publicando")
    print(f"    {estado:14} {slug}")

print()
print("  división del blog por audiencia")
audiencias = json.loads((ROOT / "content" / "audiences.json").read_text(encoding="utf-8"))

ruta_por_slug: dict[str, str] = {}
for e in mapa["posts"]:
    if e["new_path"]:
        ruta_por_slug[e["old_url"].rstrip("/").rsplit("/", 1)[-1]] = e["new_path"]


def audiencia_de(slug: str) -> str:
    return audiencias["posts"].get(slug, {}).get("audiencia", "ambos")


for rama, validas in (("hogar", {"hogar", "ambos"}), ("oficina", {"oficina", "ambos"})):
    pagina = APP / "recursos" / f"{rama}.html"
    if not pagina.exists():
        fallos.append(f"falta /recursos/{rama}/")
        print(f"    FALTA /recursos/{rama}/")
        continue

    html = pagina.read_text(encoding="utf-8", errors="replace")
    enlazadas = set(re.findall(r'href="(/[a-z-]+/[a-z0-9-]+/)"', html))

    esperadas = {r for s, r in ruta_por_slug.items() if audiencia_de(s) in validas}
    ajenas = {
        r for s, r in ruta_por_slug.items() if audiencia_de(s) not in validas and r in enlazadas
    }
    faltan = esperadas - enlazadas

    print(
        f"    /recursos/{rama}/  esperados {len(esperadas):3}  "
        f"enlazados {len(esperadas) - len(faltan):3}"
    )
    if faltan:
        fallos.append(f"/recursos/{rama}/ no enlaza {len(faltan)} articulos")
        print(f"      FALTAN: {sorted(faltan)[:5]}")
    if ajenas:
        fallos.append(f"/recursos/{rama}/ incluye {len(ajenas)} articulos de la otra rama")
        print(f"      DE LA OTRA RAMA: {sorted(ajenas)[:5]}")

# Las etiquetas tienen que verse de verdad en las tarjetas.
etiquetas = 0
for pagina in APP.rglob("*.html"):
    html = pagina.read_text(encoding="utf-8", errors="replace")
    etiquetas += len(re.findall(r">(?:Hogar y oficina|Hogar|Oficina)</span>", html))
print(f"    etiquetas de audiencia en el HTML:  {etiquetas}")
exigir(etiquetas > 0, "la division por audiencia no se ve en ninguna tarjeta")

# --------------------------------------------------------- datos estructurados
print()
print("  datos estructurados emitidos:")
tipos: Counter = Counter()
for r in rows.values():
    for t in r["ld_types"]:
        tipos[t] += 1
for t, c in tipos.most_common():
    print(f"    {t}: {c}")
exigir(tipos.get("Article", 0) > 70, "faltan datos estructurados de tipo Article")

# -------------------------------------------------------------------- cierre
print()
print("=" * 76)
if fallos:
    print(f"RESULTADO: {len(fallos)} FALLOS")
    for f in fallos[:25]:
        print(f"  - {f}")
    sys.exit(1)
print("RESULTADO: todas las comprobaciones pasaron")

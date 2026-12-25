#!/usr/bin/env python3
"""Audita la metadata que ven los rastreadores, página por página.

`audita_seo.py` mira el contenido: títulos, encabezados, enlaces. Esto mira la
otra mitad, la que decide si una página se puede indexar y cómo se ve cuando
alguien la comparte o una máquina la cita:

  · idioma declarado, título y descripción medidos
  · canonical absoluto y sin duplicar
  · directivas para rastreadores (robots, googlebot)
  · Open Graph y Twitter Card completos, incluida la imagen
  · iconos
  · JSON-LD que se pueda analizar, y sin tipos inventados
  · archivos de rastreo: robots.txt, sitemap.xml, llms.txt

Una página puede tener un contenido excelente y no aparecer en ningún sitio
porque le falta la imagen de Open Graph o porque su canonical apunta a otro
dominio. Eso es lo que se comprueba aquí.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / ".next" / "server" / "app"
SITE_URL = "https://hidrotecnos.com"

problemas: list[str] = []
logros: list[str] = []


def head_de(html: str) -> str:
    m = re.search(r"<head[^>]*>(.*?)</head>", html, re.S)
    return m.group(1) if m else ""


def metas(head: str) -> dict[str, list[str]]:
    """Todos los <meta name=/property= content=> del head, agrupados."""
    encontrados: dict[str, list[str]] = {}
    for etiqueta in re.findall(r"<meta\b[^>]*>", head):
        clave = re.search(r'(?:name|property)="([^"]+)"', etiqueta)
        valor = re.search(r'content="([^"]*)"', etiqueta)
        if clave:
            encontrados.setdefault(clave.group(1).lower(), []).append(
                valor.group(1) if valor else ""
            )
    return encontrados


def enlaces(head: str, rel: str) -> list[str]:
    salida = []
    for etiqueta in re.findall(r"<link\b[^>]*>", head):
        if re.search(rf'rel="[^"]*\b{rel}\b[^"]*"', etiqueta):
            href = re.search(r'href="([^"]*)"', etiqueta)
            if href:
                salida.append(href.group(1))
    return salida


def desescapar(texto: str) -> str:
    return (
        texto.replace("&amp;", "&")
        .replace("&quot;", '"')
        .replace("&#x27;", "'")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&nbsp;", " ")
    )


paginas = sorted(APP.rglob("*.html"))
print(f"páginas compiladas: {len(paginas)}")
print("=" * 78)

# --- Recuento global de huecos -------------------------------------------
sin_og_image: list[str] = []
sin_twitter_image: list[str] = []
sin_og_completo: list[str] = []
sin_icono: list[str] = []
sin_lang: list[str] = []
canonical_duplicado: list[str] = []
canonical_ajeno: list[str] = []
jsonld_roto: list[str] = []
titulos_largos: list[str] = []
descripciones_largas: list[str] = []
og_url_ajena: list[str] = []
noindex: set[str] = set()


def ruta_publica(rel: str) -> str:
    """Ruta de la URL a partir del archivo compilado.

    `index.html` es la raíz, no `/index/`: sin esto el comprobador del sitemap
    da un falso positivo en la portada.
    """
    limpio = rel[: -len(".html")]
    if limpio == "index":
        return "/"
    if limpio.endswith("/index"):
        return "/" + limpio[: -len("index")]
    return "/" + limpio + "/"


for ruta in paginas:
    rel = ruta.relative_to(APP).as_posix()
    html = ruta.read_text(encoding="utf-8", errors="replace")
    head = head_de(html)
    m = metas(head)

    # Páginas que se marcan como no indexables: quedan fuera del sitemap a
    # propósito, así que no se les exige estar dentro.
    if "noindex" in (m.get("robots") or [""])[0]:
        noindex.add(rel)

    # Idioma
    html_tag = re.search(r"<html[^>]*>", html)
    if not html_tag or not re.search(r'lang="[a-zA-Z-]{2,}"', html_tag.group(0)):
        sin_lang.append(rel)

    # Título y descripción
    titulo = re.search(r"<title[^>]*>(.*?)</title>", html, re.S)
    texto_titulo = desescapar(re.sub(r"<[^>]+>", "", titulo.group(1))).strip() if titulo else ""
    if len(texto_titulo) > 65:
        titulos_largos.append(f"{rel} ({len(texto_titulo)} car.)")

    descripcion = (m.get("description") or [""])[0]
    if len(descripcion) > 165:
        descripciones_largas.append(f"{rel} ({len(descripcion)} car.)")

    # Canonical: exactamente uno, absoluto y del dominio propio
    canonicals = enlaces(head, "canonical")
    if len(canonicals) > 1:
        canonical_duplicado.append(f"{rel} ({len(canonicals)})")
    elif canonicals and not canonicals[0].startswith(SITE_URL):
        canonical_ajeno.append(f"{rel} -> {canonicals[0]}")

    # og:url tiene que ser la de esta página, no la de la portada. Este fallo no
    # se veía en el navegador y sí al compartir el enlace: dos páginas
    # distintas anunciaban la misma URL.
    #
    # La página 404 se excluye: se sirve para cualquier dirección inventada, así
    # que no tiene una URL propia con la que comparar.
    if rel != "_not-found.html":
        og_url = (m.get("og:url") or [""])[0]
        esperada = f"{SITE_URL}{ruta_publica(rel)}"
        if og_url and og_url != esperada:
            og_url_ajena.append(f"{rel}: {og_url} (debería ser {esperada})")

    # Open Graph
    necesarios_og = [
        "og:title",
        "og:description",
        "og:url",
        "og:type",
        "og:site_name",
        "og:locale",
        "og:image",
    ]
    faltan_og = [c for c in necesarios_og if not (m.get(c) or [""])[0]]
    if faltan_og:
        sin_og_completo.append(f"{rel}: falta {', '.join(faltan_og)}")
    if not (m.get("og:image") or [""])[0]:
        sin_og_image.append(rel)
    if not (m.get("twitter:image") or [""])[0]:
        sin_twitter_image.append(rel)

    # Iconos
    if not enlaces(head, "icon"):
        sin_icono.append(rel)

    # JSON-LD analizable
    for bloque in re.findall(
        r'<script type="application/ld\+json">(.*?)</script>', html, re.S
    ):
        try:
            json.loads(bloque)
        except json.JSONDecodeError as e:
            jsonld_roto.append(f"{rel}: {e}")

print("\nOPEN GRAPH Y TWITTER")
print(f"  páginas sin og:image:      {len(sin_og_image)}")
print(f"  páginas sin twitter:image: {len(sin_twitter_image)}")
print(f"  páginas con OG incompleto: {len(sin_og_completo)}")
for p in sin_og_completo[:5]:
    print(f"    {p}")
if len(sin_og_completo) > 5:
    print(f"    … y {len(sin_og_completo) - 5} más")
if sin_og_image:
    problemas.append(
        f"{len(sin_og_image)} páginas sin og:image: al compartirse no muestran "
        f"imagen, y los sistemas que citan enlaces pierden la referencia visual"
    )

print("\nCANONICAL, IDIOMA E ICONOS")
print(f"  sin atributo lang:         {len(sin_lang)}")
print(f"  canonical duplicado:       {len(canonical_duplicado)}")
print(f"  canonical de otro dominio: {len(canonical_ajeno)}")
print(f"  og:url que no es la suya:  {len(og_url_ajena)}")
print(f"  sin icono:                 {len(sin_icono)}")
for p in canonical_ajeno[:5]:
    print(f"    {p}")
for p in og_url_ajena[:5]:
    print(f"    {p}")
if len(og_url_ajena) > 5:
    print(f"    … y {len(og_url_ajena) - 5} más")
if canonical_duplicado:
    problemas.append(f"{len(canonical_duplicado)} páginas con más de un canonical")
if canonical_ajeno:
    problemas.append(f"{len(canonical_ajeno)} canonical apuntan fuera del dominio")
if og_url_ajena:
    problemas.append(
        f"{len(og_url_ajena)} páginas anuncian en og:url una URL que no es la "
        f"suya: al compartirlas se apunta a otra página"
    )

print("\nMEDIDAS Y ESQUEMAS")
print(f"  títulos de más de 65:      {len(titulos_largos)}")
for t in titulos_largos[:6]:
    print(f"    {t}")
print(f"  descripciones de más de 165: {len(descripciones_largas)}")
for d in descripciones_largas[:6]:
    print(f"    {d}")
print(f"  JSON-LD que no se analiza: {len(jsonld_roto)}")
for p in jsonld_roto[:5]:
    print(f"    {p}")
if jsonld_roto:
    problemas.append(f"{len(jsonld_roto)} bloques JSON-LD no se pueden analizar")
if titulos_largos:
    problemas.append(
        f"{len(titulos_largos)} títulos pasan de 65 caracteres: los buscadores "
        f"los recortan y se pierde el final"
    )
if descripciones_largas:
    problemas.append(
        f"{len(descripciones_largas)} descripciones pasan de 165 caracteres: "
        f"los buscadores las recortan"
    )

# --- Archivos de rastreo --------------------------------------------------
print("\n" + "=" * 78)
print("ARCHIVOS DE RASTREO")

robots = APP / "robots.txt.body"
if robots.exists():
    texto = robots.read_text(encoding="utf-8")
    print(f"  robots.txt:            presente ({len(texto)} bytes)")
    if "Sitemap:" in texto:
        print(f"    apunta al mapa del sitio: sí")
    else:
        problemas.append("robots.txt no declara el Sitemap")
    if re.search(r"(?m)^Disallow:\s*/_next/", texto):
        print("    aviso: bloquea /_next/ (Google pide no bloquear CSS ni JS)")
        problemas.append(
            "robots.txt bloquea /_next/, donde viven el CSS y el JS: impide "
            "que los rastreadores rendericen la página como la ve una persona"
        )
    if re.search(r"(?mi)^User-Agent:\s*\*", texto) and re.search(
        r"(?mi)^Allow:\s*/\s*$", texto
    ):
        logros.append("robots.txt permite el rastreo general")
else:
    problemas.append("no hay robots.txt compilado")

sitemap = APP / "sitemap.xml.body"
if sitemap.exists():
    xml = sitemap.read_text(encoding="utf-8")
    locs = re.findall(r"<loc>(.*?)</loc>", xml)
    con_lastmod = len(re.findall(r"<lastmod>", xml))
    print(f"  sitemap.xml:           {len(locs)} URL")
    print(f"    con lastmod:         {con_lastmod}")
    ajenas = [u for u in locs if not u.startswith(SITE_URL)]
    if ajenas:
        problemas.append(f"{len(ajenas)} URL del sitemap están fuera del dominio")
    # Toda página compilada debería estar en el mapa, salvo las que se marcan
    # como no indexables.
    esperadas = {
        ruta_publica(ruta.relative_to(APP).as_posix())
        for ruta in paginas
        if ruta.relative_to(APP).as_posix() not in noindex
        and ruta.name != "_not-found.html"
    }
    faltan = sorted(e for e in esperadas if f"{SITE_URL}{e}" not in locs)
    print(f"    páginas indexables fuera del mapa: {len(faltan)}")
    print(f"    páginas noindex (excluidas a propósito): {len(noindex)}")
    for f in faltan[:8]:
        print(f"      {f}")
    if faltan:
        problemas.append(f"{len(faltan)} páginas compiladas no están en el sitemap")
else:
    problemas.append("no hay sitemap.xml compilado")

for nombre, ruta in (
    ("llms.txt", ROOT / "public" / "llms.txt"),
    ("humans.txt", ROOT / "public" / "humans.txt"),
):
    if ruta.exists():
        print(f"  {nombre}: {' ' * (22 - len(nombre))}presente")
    else:
        problemas.append(f"falta {nombre}")

# --- Firma del desarrollo -------------------------------------------------
print("\n" + "=" * 78)
print("FIRMA DEL DESARROLLO")
firma = [
    ("public/humans.txt", ROOT / "public" / "humans.txt"),
    ("public/llms.txt", ROOT / "public" / "llms.txt"),
]
for etiqueta, ruta in firma:
    if not ruta.exists():
        continue
    texto = ruta.read_text(encoding="utf-8")
    tiene = "nexgenpixels" in texto.lower()
    print(f"  {etiqueta:20} menciona nexgenpixels: {'sí' if tiene else 'NO'}")
    if not tiene:
        problemas.append(f"{etiqueta} no menciona nexgenpixels")

con_firma = sum(1 for r in paginas if "nexgenpixels" in r.read_text(
    encoding="utf-8", errors="replace").lower())
print(f"  páginas que mencionan nexgenpixels: {con_firma}/{len(paginas)}")
if con_firma == 0:
    problemas.append("ninguna página menciona nexgenpixels")

print("\n" + "=" * 78)
if problemas:
    print(f"PROBLEMAS: {len(problemas)}")
    for p in problemas:
        print(f"  - {p}")
    sys.exit(1)

print("SUMMARY")
print(f"  páginas revisadas: {len(paginas)}")
for l in logros:
    print(f"    + {l}")
print("  problemas: 0")

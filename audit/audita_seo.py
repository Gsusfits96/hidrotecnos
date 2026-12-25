#!/usr/bin/env python3
"""Auditoría de SEO, AEO y GEO sobre el HTML que se sirve.

No mide «buenas prácticas» en abstracto: mide lo que un buscador y un sistema de
respuesta con IA encuentran de verdad al leer el sitio.

  SEO  — que cada página se pueda indexar y entender.
  AEO  — que un motor de respuestas pueda extraer una respuesta directa.
  GEO  — que un sistema generativo pueda identificar la entidad y citarla.

Salida: informe por consola y content/INFORME-SEO.md
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / ".next" / "server" / "app"

if not APP.exists():
    raise SystemExit("no hay compilación. Ejecuta `npx next build`.")

paginas = sorted(APP.rglob("*.html"))
print(f"páginas analizadas: {len(paginas)}\n")

problemas: list[str] = []
logros: list[str] = []


def texto_visible(html: str) -> str:
    html = re.sub(r"<(script|style|noscript|svg)\b.*?</\1>", " ", html, flags=re.I | re.S)
    html = re.sub(r"<[^>]+>", " ", html)
    for a, b in (("&nbsp;", " "), ("&amp;", "&"), ("&quot;", '"'), ("&#x27;", "'"),
                 ("&gt;", ">"), ("&lt;", "<")):
        html = html.replace(a, b)
    html = re.sub(r"&#(\d+);", lambda m: chr(int(m.group(1))), html)
    return re.sub(r"\s+", " ", html).strip()


def attr(html: str, etiqueta: str, nombre: str) -> str | None:
    m = re.search(rf"<{etiqueta}[^>]*\b{nombre}=[\"']([^\"']*)[\"']", html, re.I)
    return m.group(1) if m else None


def meta(html: str, nombre: str) -> str | None:
    m = re.search(
        rf'<meta[^>]+name=["\']{nombre}["\'][^>]+content=["\'](.*?)["\']', html, re.I | re.S
    )
    if not m:
        m = re.search(
            rf'<meta[^>]+content=["\'](.*?)["\'][^>]+name=["\']{nombre}["\']', html, re.I | re.S
        )
    return m.group(1) if m else None


def metaprop(html: str, prop: str) -> str | None:
    m = re.search(
        rf'<meta[^>]+property=["\']{prop}["\'][^>]+content=["\'](.*?)["\']', html, re.I | re.S
    )
    return m.group(1) if m else None


def ld_json(html: str) -> list[dict]:
    salida = []
    for bloque in re.findall(
        r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', html, re.I | re.S
    ):
        try:
            data = json.loads(bloque)
        except Exception:  # noqa: BLE001
            continue
        salida.extend(data if isinstance(data, list) else [data])
    return [d for d in salida if isinstance(d, dict)]


registros = []
for p in paginas:
    rel = p.relative_to(APP).as_posix()
    html = p.read_text(encoding="utf-8", errors="replace")
    titulo = attr(html, "title", "") or (
        re.search(r"<title[^>]*>(.*?)</title>", html, re.S).group(1)
        if re.search(r"<title[^>]*>(.*?)</title>", html, re.S)
        else ""
    )
    titulo = re.sub(r"\s+", " ", titulo).strip()

    h1 = re.findall(r"<h1[^>]*>(.*?)</h1>", html, re.S | re.I)
    h1_txt = re.sub(r"<[^>]+>", "", h1[0]).strip() if h1 else ""

    encabezados = [
        (m.group(1), re.sub(r"<[^>]+>", "", m.group(2)).strip())
        for m in re.finditer(r"<h([2-4])[^>]*>(.*?)</h\1>", html, re.S | re.I)
    ]

    enlaces = set(re.findall(r'href="(/[^"#?]*)"', html))
    imgs = re.findall(r"<img\b[^>]*>", html, re.I)

    registros.append(
        {
            "rel": rel,
            "ruta": "/" + rel.replace(".html", "/").replace("index/", ""),
            "html": html,
            "titulo": titulo,
            "descripcion": meta(html, "description") or "",
            "canonical": attr(html, 'link rel="canonical"', "href")
            or (re.search(r'rel=["\']canonical["\'][^>]+href=["\']([^"\']+)', html, re.I) or [None, None])[1],
            "h1": h1_txt,
            "n_h1": len(h1),
            "encabezados": encabezados,
            "enlaces": enlaces,
            "imgs": imgs,
            "esquemas": ld_json(html),
            "texto": texto_visible(html),
        }
    )

# ===========================================================================
print("=" * 78)
print("SEO — QUE CADA PAGINA SE PUEDA INDEXAR Y ENTENDER")
print("=" * 78)

# --- títulos
largos = [r for r in registros if len(r["titulo"]) > 60]
cortos = [r for r in registros if len(r["titulo"]) < 25]
vacios = [r for r in registros if not r["titulo"]]
dup_titulo = [t for t, n in Counter(r["titulo"] for r in registros).items() if n > 1]
print(f"\n  títulos")
print(f"    media de longitud:  {sum(len(r['titulo']) for r in registros) / len(registros):.0f} caracteres")
print(f"    por encima de 60:   {len(largos)}")
print(f"    por debajo de 25:   {len(cortos)}")
print(f"    sin título:         {len(vacios)}")
print(f"    duplicados:         {len(dup_titulo)}")
if vacios:
    problemas.append(f"{len(vacios)} páginas sin título")
if dup_titulo:
    problemas.append(f"{len(dup_titulo)} títulos duplicados: {dup_titulo[:3]}")
if not vacios and not dup_titulo:
    logros.append("Todas las páginas tienen título único")

# --- descripciones
sin_desc = [r for r in registros if not r["descripcion"]]
largas = [r for r in registros if len(r["descripcion"]) > 160]
cortas = [r for r in registros if 0 < len(r["descripcion"]) < 70]
dup_desc = [d for d, n in Counter(r["descripcion"] for r in registros).items() if n > 1 and d]
print(f"\n  meta descripciones")
print(f"    media de longitud:  {sum(len(r['descripcion']) for r in registros) / len(registros):.0f} caracteres")
print(f"    sin descripción:    {len(sin_desc)}")
print(f"    por encima de 160:  {len(largas)}")
print(f"    por debajo de 70:   {len(cortas)}")
print(f"    duplicadas:         {len(dup_desc)}")
if sin_desc:
    problemas.append(f"{len(sin_desc)} páginas sin meta descripción")
if dup_desc:
    problemas.append(f"{len(dup_desc)} meta descripciones duplicadas")
elif not sin_desc:
    logros.append("Todas las páginas tienen meta descripción única")

# --- canonical
sin_canonical = [r for r in registros if not r["canonical"]]
print(f"\n  canonical: {len(registros) - len(sin_canonical)}/{len(registros)}")
if sin_canonical:
    problemas.append(f"{len(sin_canonical)} páginas sin canonical")
else:
    logros.append("Todas las páginas declaran canonical")

# --- encabezados
multiples_h1 = [r for r in registros if r["n_h1"] != 1]
print(f"\n  jerarquía de encabezados")
print(f"    con exactamente un h1: {len(registros) - len(multiples_h1)}/{len(registros)}")
saltos = []
for r in registros:
    niveles = [int(n) for n, _ in r["encabezados"]]
    for a, b in zip(niveles, niveles[1:]):
        if b > a + 1:
            saltos.append(r["ruta"])
            break
print(f"    con saltos de nivel:   {len(saltos)}")
if multiples_h1:
    problemas.append(f"{len(multiples_h1)} páginas sin un único h1")
if saltos:
    problemas.append(f"{len(saltos)} páginas saltan niveles de encabezado")
else:
    logros.append("Jerarquía de encabezados sin saltos")

# --- imágenes
sin_alt = sum(
    1 for r in registros for t in r["imgs"] if not re.search(r"\balt=", t, re.I)
)
print(f"\n  imágenes: {sum(len(r['imgs']) for r in registros)} en total, {sin_alt} sin alt")
if sin_alt:
    problemas.append(f"{sin_alt} imágenes sin texto alternativo")
else:
    logros.append("Todas las imágenes llevan texto alternativo")

# --- enlazado interno
destinos: Counter = Counter()
for r in registros:
    for e in r["enlaces"]:
        if e.rstrip("/") == r["ruta"].rstrip("/"):
            continue
        destinos[e] += 1
rutas = {r["ruta"] for r in registros}
huerfanas = sorted(
    r for r in rutas if r not in ("/", "/_not-found/") and destinos.get(r, 0) == 0
)
print(f"\n  enlazado interno")
print(f"    páginas sin ningún enlace entrante: {len(huerfanas)}")
media = sum(len(r["enlaces"]) for r in registros) / len(registros)
print(f"    media de enlaces salientes por página: {media:.1f}")
for h in huerfanas[:10]:
    print(f"      {h}")
if huerfanas:
    problemas.append(f"{len(huerfanas)} páginas sin enlaces entrantes")
else:
    logros.append("Ninguna página queda huérfana de enlaces internos")

# ===========================================================================
print()
print("=" * 78)
print("AEO — QUE UN MOTOR DE RESPUESTAS PUEDA EXTRAER UNA RESPUESTA")
print("=" * 78)

preguntas = re.compile(
    r"^(¿|c[oó]mo |qu[eé] |cu[aá]l|cu[aá]nt|cu[aá]ndo|d[oó]nde|por qu[eé]|qui[eé]n)",
    re.I,
)
con_preguntas = [r for r in registros if any(preguntas.match(t) for _, t in r["encabezados"])]
total_preguntas = sum(
    1 for r in registros for _, t in r["encabezados"] if preguntas.match(t)
)
print(f"\n  encabezados en forma de pregunta: {total_preguntas}")
print(f"  páginas que usan al menos uno:    {len(con_preguntas)}/{len(registros)}")
if total_preguntas == 0:
    problemas.append("Ningún encabezado está formulado como pregunta")
else:
    logros.append(f"{total_preguntas} encabezados formulados como pregunta")

con_faq = [r for r in registros if any(d.get("@type") == "FAQPage" for d in r["esquemas"])]
preguntas_faq = 0
for r in con_faq:
    for d in r["esquemas"]:
        if d.get("@type") == "FAQPage":
            preguntas_faq += len(d.get("mainEntity", []))
print(f"  páginas con esquema FAQPage:      {len(con_faq)} ({preguntas_faq} preguntas)")

# Respuestas extraíbles: párrafo corto justo después de un encabezado.
def respuestas_cortas(html: str) -> int:
    n = 0
    for m in re.finditer(r"<h[23][^>]*>(.*?)</h[23]>\s*(<p[^>]*>(.*?)</p>)", html, re.S | re.I):
        encabezado = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        cuerpo = texto_visible(m.group(3))
        if preguntas.match(encabezado) and 20 <= len(cuerpo.split()) <= 80:
            n += 1
    return n


extractables = sum(respuestas_cortas(r["html"]) for r in registros)
print(f"  respuestas directas de 20-80 palabras tras una pregunta: {extractables}")
if extractables < 5:
    problemas.append("Muy pocas respuestas cortas y directas bajo un encabezado-pregunta")
else:
    logros.append(f"{extractables} respuestas extraíbles de forma directa")

# Definiciones: «X es ...» — lo que un sistema cita como definición.
definiciones = sum(
    len(re.findall(r"\b(?:es|son) (?:un|una|el|la|los|las) \w+", r["texto"], re.I))
    for r in registros
)
print(f"  frases con forma de definición («X es un…»): {definiciones}")

# ===========================================================================
print()
print("=" * 78)
print("GEO — QUE UN SISTEMA GENERATIVO IDENTIFIQUE LA ENTIDAD Y LA CITE")
print("=" * 78)

tipos: Counter = Counter()
for r in registros:
    for d in r["esquemas"]:
        t = d.get("@type")
        if t:
            tipos[t if isinstance(t, str) else str(t)] += 1
print("\n  tipos de datos estructurados:")
for t, c in tipos.most_common():
    print(f"    {t:22} {c}")

# El artículo tiene que declarar quién lo firma y cuándo.
articulos = [r for r in registros if any(d.get("@type") == "Article" for d in r["esquemas"])]
completos = 0
incompletos = []
for r in articulos:
    art = next(d for d in r["esquemas"] if d.get("@type") == "Article")
    campos = ["headline", "datePublished", "dateModified", "author", "publisher"]
    faltan = [c for c in campos if c not in art]
    if faltan:
        incompletos.append((r["ruta"], faltan))
    else:
        completos += 1
print(f"\n  artículos con autoría y fechas completas: {completos}/{len(articulos)}")
for ruta, faltan in incompletos[:5]:
    print(f"    {ruta}: faltan {faltan}")
if incompletos:
    problemas.append(f"{len(incompletos)} artículos con datos estructurados incompletos")
else:
    logros.append("Todos los artículos declaran autoría, editor y fechas")

# Entidad declarada con identificador estable.
con_organizacion = sum(
    1 for r in registros if any(d.get("@id", "").endswith("#organizacion") for d in r["esquemas"])
)
con_sitio = sum(1 for r in registros if any(d.get("@type") == "WebSite" for d in r["esquemas"]))
print(f"  páginas que declaran la organización: {con_organizacion}/{len(registros)}")
print(f"  páginas que declaran el sitio:        {con_sitio}/{len(registros)}")

# sameAs: enlaces a perfiles oficiales. Es lo que permite confirmar la identidad.
sameas = set()
for r in registros:
    for d in r["esquemas"]:
        for s in d.get("sameAs", []) or []:
            sameas.add(s)
print(f"  perfiles oficiales declarados (sameAs): {len(sameas)}")
if not sameas:
    problemas.append("La organización no declara ningún perfil oficial (sameAs)")

# llms.txt: convención para que un sistema de IA encuentre lo importante.
llms = ROOT / "public" / "llms.txt"
print(f"  llms.txt: {'presente' if llms.exists() else 'AUSENTE'}")

# Fechas: señal de frescura.
con_fecha = sum(
    1
    for r in registros
    if re.search(r'"dateModified"\s*:', r["html"])
)
print(f"  páginas con fecha de modificación declarada: {con_fecha}")

# ===========================================================================
print()
print("=" * 78)
print("POSICIONAMIENTO — COBERTURA DE LAS CONSULTAS OBJETIVO")
print("=" * 78)

# Consultas objetivo.
objetivo = {
    "calidad y potabilidad del agua en Panamá": ["calidad", "potable"],
    "cómo limpiar un dispensador de garrafón": ["mantenimiento", "dispensador"],
    "cada cuánto cambiar los filtros": ["cambiar-filtro", "cada-cuanto"],
    "ultrafiltración frente a ósmosis inversa": ["ultrafiltracion", "osmosis"],
    "cuántos dispensadores necesita una oficina": ["consumo", "oficina"],
    "purificador de agua Panamá": ["purificador", "panama"],
    "dispensador para oficina": ["dispensador", "oficina"],
    "garrafón frente a purificador": ["botellon", "purificador"],
    "cuánto cuesta un purificador": ["presupuesto", "purificador"],
    "purificador en Panamá Oeste": ["panama-oeste"],
}

rutas_txt = " ".join(
    (r["ruta"] + " " + r["titulo"] + " " + r["h1"]).lower() for r in registros
)
cubiertas = 0
for consulta, claves in objetivo.items():
    cubierta = all(c in rutas_txt for c in claves)
    cubiertas += 1 if cubierta else 0
    print(f"  {'ok  ' if cubierta else 'FALTA'} {consulta}")
print(f"\n  consultas objetivo con página: {cubiertas}/{len(objetivo)}")
if cubiertas == len(objetivo):
    logros.append(f"Las {len(objetivo)} consultas objetivo tienen página propia")

# ===========================================================================
print()
print("=" * 78)
print("RESUMEN")
print("=" * 78)
print(f"  páginas: {len(registros)}")
print(f"  tipos de datos estructurados: {len(tipos)}")
print(f"  enlaces internos distintos: {len(destinos)}")
print()
print(f"  logros confirmados: {len(logros)}")
for l in logros:
    print(f"    + {l}")
print()
print(f"  problemas: {len(problemas)}")
for p in problemas:
    print(f"    - {p}")

sys.exit(1 if problemas else 0)

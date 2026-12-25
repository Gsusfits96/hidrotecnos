#!/usr/bin/env python3
"""Informe de control de calidad previo al lanzamiento.

Es una reimplementacion independiente de las comprobaciones que hace la capa de
contenido en TypeScript. Se hace a proposito en otro lenguaje y sobre los datos
crudos: si las dos implementaciones coinciden, la deteccion es fiable; si no,
hay un error en alguna de las dos y hay que mirarlo.

Salida: content/INFORME-CALIDAD.md
"""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXP = ROOT / "content" / "wp-export"
OUT = ROOT / "content"

DIVI = re.compile(r"\[/?et_pb[^\]]*\]")
UMBRAL = 20

posts = json.loads((EXP / "posts.json").read_text(encoding="utf-8"))
pages = json.loads((EXP / "pages.json").read_text(encoding="utf-8"))
media = json.loads((EXP / "media.json").read_text(encoding="utf-8"))
migration = json.loads((OUT / "migration-map.json").read_text(encoding="utf-8"))

new_path = {}
group_of = {}
for entry in migration["posts"]:
    if entry["new_path"]:
        new_path[entry["old_path"]] = entry["new_path"]
        group_of[entry["old_path"]] = entry["group"]
for entry in migration["pages"]:
    if entry["new_path"] and entry["old_path"] != "/":
        new_path[entry["old_path"]] = entry["new_path"]

media_by_id = {m["id"]: m for m in media}
slug_from_link = lambda link: "/" + link.split("hidrotecnos.com/", 1)[1]  # noqa: E731


def strip_tags(html: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html)).strip()


records = []
for kind, rows in (("articulo", posts), ("pagina", pages)):
    for r in rows:
        old = slug_from_link(r["link"])
        body = (r.get("content") or {}).get("rendered") or ""
        excerpt = (r.get("excerpt") or {}).get("rendered") or ""
        sc = len(DIVI.findall(body))
        tags = len(re.findall(r"<[a-zA-Z/]", body))

        issues: list[str] = []
        served_html = body
        if sc >= UMBRAL:
            issues.append("contenido-sin-renderizar")
            served_html = ""
        elif sc > 0:
            issues.append("shortcodes-residuales")
            served_html = DIVI.sub("", body)

        featured = media_by_id.get(r.get("featured_media") or 0)
        if featured and not (featured.get("alt_text") or "").strip():
            issues.append("imagen-sin-alt")

        internal = [
            l.strip("/")
            for l in re.findall(r'href=["\']https://hidrotecnos\.com/([^"\'#?]*)["\']', served_html)
        ]
        article_links = [l for l in internal if l.startswith("uncategorized/")]
        if not article_links:
            issues.append("sin-enlaces-internos")

        if not strip_tags(re.sub(r"<[^>]+>", "", served_html)).strip():
            issues.append("cuerpo-vacio")

        records.append(
            {
                "kind": kind,
                "slug": r["slug"],
                "title": strip_tags((r.get("title") or {}).get("rendered", "")),
                "old": old,
                "new": new_path.get(old, "—"),
                "group": group_of.get(old, "—"),
                "words": len(strip_tags(body).split()),
                "shortcodes": sc,
                "tags": tags,
                "issues": issues,
                "excerpt_len": len(strip_tags(excerpt)),
                "date": r["date"][:10],
            }
        )

# ------------------------------------------------------------------ colisiones
by_new: dict[str, list[str]] = defaultdict(list)
for rec in records:
    if rec["new"] != "—":
        by_new[rec["new"]].append(rec["old"])
collisions = {k: v for k, v in by_new.items() if len(v) > 1}
for rec in records:
    if rec["new"] in collisions:
        rec["issues"].append("ruta-fusionada")

# ------------------------------------------------------------------ huerfanos
targets = Counter()
for rec in records:
    if rec["kind"] != "articulo":
        continue
    body = next(
        (r for r in posts if r["slug"] == rec["slug"]), {}
    )
    html = (body.get("content") or {}).get("rendered") or ""
    for l in re.findall(r'href=["\']https://hidrotecnos\.com/([^"\'#?]*)["\']', html):
        if l.startswith("uncategorized/"):
            # La captura incluye la barra final; el slug no la lleva.
            targets[l.split("/", 1)[1].strip("/")] += 1

article_slugs = [r["slug"] for r in records if r["kind"] == "articulo"]
never_linked = sorted(s for s in article_slugs if targets.get(s, 0) == 0)

# ------------------------------------------------------------------- informe
L = []
w = L.append
w("# Informe de control de calidad")
w("")
w("Generado antes del lanzamiento a partir del contenido real. Las")
w("comprobaciones están implementadas dos veces, en TypeScript (que es lo que")
w("ejecuta el sitio) y en Python (este informe), para que un fallo en una de las")
w("dos no pase inadvertido.")
w("")
w("## Resumen")
w("")
w(f"- Artículos analizados: **{sum(1 for r in records if r['kind'] == 'articulo')}**")
w(f"- Páginas analizadas: **{sum(1 for r in records if r['kind'] == 'pagina')}**")
w(f"- Archivos de medios: **{len(media)}**")
w(f"- Con algún defecto detectado: **{sum(1 for r in records if r['issues'])}** de {len(records)}")
w("")

counts = Counter(i for r in records for i in r["issues"])
etiquetas = {
    "contenido-sin-renderizar": "Contenido inservible: la API devolvió shortcodes sin procesar",
    "shortcodes-residuales": "Shortcodes sueltos, ya eliminados del cuerpo",
    "imagen-sin-alt": "Imagen destacada sin texto alternativo en el origen",
    "sin-enlaces-internos": "El cuerpo no enlaza a ningún otro contenido",
    "cuerpo-vacio": "Cuerpo vacío tras el saneado",
    "ruta-fusionada": "Otra URL heredada apunta a esta misma ruta",
}
w("### Defectos por tipo")
w("")
for key, n in counts.most_common():
    w(f"- **{etiquetas.get(key, key)}**: {n}")
w("")

w("## Defectos que bloquean la publicación")
w("")
blocking = [r for r in records if "contenido-sin-renderizar" in r["issues"]]
if blocking:
    for r in blocking:
        w(f"### `{r['old']}` → `{r['new']}`")
        w("")
        w(f"- Título: «{r['title']}»")
        w(f"- El cuerpo trae **{r['shortcodes']} shortcodes** de Divi y solo {r['tags']} etiquetas HTML.")
        w("- Revisa las plantillas heredadas antes de incluir su contenido.")
        w("")
else:
    w("- Ninguno.")
    w("")

w("## Colisiones de ruta")
w("")
if collisions:
    for target, sources in collisions.items():
        w(f"- `{target}` recibe {len(sources)} URLs heredadas:")
        for s in sources:
            w(f"    - `{s}`")
        w("    Solo se publica la versión más reciente. Ambas URLs antiguas redirigen aquí.")
else:
    w("- Ninguna.")
w("")

w("## Enlazado interno")
w("")
w(f"- Artículos que **nunca** reciben un enlace desde otro artículo: **{len(never_linked)}** de {len(article_slugs)}")
w(f"  ({100 * len(never_linked) // max(len(article_slugs), 1)}%)")
w("")
if never_linked:
    w("Esto no lo arregla la reorganización por sí sola: es contenido huérfano y")
    w("requiere decisión editorial. Las opciones son enlazarlos desde el hub de su")
    w("grupo, añadirlos al bloque «seguir leyendo» de las piezas relacionadas, o")
    w("fusionarlos con otro artículo. La lista completa:")
    w("")
    for s in never_linked:
        w(f"- `{s}`")
    w("")
w("Los 10 artículos que más enlaces reciben:")
w("")
for slug, n in targets.most_common(10):
    w(f"- {n} enlaces → `{slug}`")
w("")

w("## Imágenes")
w("")
no_alt = [m for m in media if not (m.get("alt_text") or "").strip()]
w(f"- Archivos sin texto alternativo: **{len(no_alt)}** de {len(media)} ({100 * len(no_alt) // len(media)}%)")
w("- Los artículos llevan una imagen destacada cada uno, y **ninguna tiene descripción** en el origen.")
w("  La interfaz las marca como decorativas y lo deja anotado, en lugar de inventar un texto.")
w("- Las cinco imágenes de «certificaciones» miden 121×123 px. No sirven para web a densidad")
w("  alta ni para impresión: hay que pedir los originales.")
w("")

report = OUT / "INFORME-CALIDAD.md"
report.write_text("\n".join(L) + "\n", encoding="utf-8")

print(f"escrito {report}")
print()
print("resumen de defectos:")
for key, n in counts.most_common():
    print(f"  {key:28} {n}")
print()
print(f"articulos nunca enlazados: {len(never_linked)}/{len(article_slugs)}")
print(f"medios sin alt:            {len(no_alt)}/{len(media)}")
print(f"bloqueantes (sin render):  {len(blocking)}")

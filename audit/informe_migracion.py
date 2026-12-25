#!/usr/bin/env python3
"""Genera el informe legible del mapa de migracion y el archivo de redirecciones.

Produce:
  content/MAPA-MIGRACION.md   informe auditable
  content/redirects.json      reglas 301 para next.config.ts

Verifica que ninguna redireccion forme cadena (destino que sea a su vez origen).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
C = ROOT / "content"
d = json.loads((C / "migration-map.json").read_text(encoding="utf-8"))

posts = d["posts"]
pages = d["pages"]
groups = d["grupos"]

ORDER = ["soluciones", "equipos", "planes", "tecnologia", "calidad", "casos",
         "servicio", "recursos", "cobertura"]

L = []
w = L.append

w("# Mapa de migración — hidrotecnos.com")
w("")
w("Generado automáticamente desde `https://hidrotecnos.com/wp-json/wp/v2`.")
w("Reproducible: `npm run sync:content` → `audit/mapa_migracion.py` → este informe.")
w("")
w("**Regla de oro:** toda redirección se emite en un solo salto. Ninguna URL antigua")
w("pasa por una URL intermedia. Hay una comprobación automática que lo verifica.")
w("")

w("## Resumen")
w("")
w(f"- Páginas actuales: **{len(pages)}**")
w(f"- Artículos actuales: **{len(posts)}**")
dropped = [p for p in posts if not p["new_path"]]
collisions = [p for p in posts if "fusionar" in p["decision"]]
w(f"- Artículos eliminados: **{len(dropped)}**")
w(f"- Colisiones de destino a resolver a mano: **{len(collisions)}**")
w(f"- Grupos temáticos de destino: **{len(groups)}**")
w("")
w("### Distribución por grupo")
w("")
w("| Grupo | Artículos | Ruta del hub |")
w("|---|---|---|")
for gid in ORDER:
    if gid not in groups:
        continue
    n = sum(1 for p in posts if p["group"] == gid)
    w(f"| {groups[gid]['label']} | {n} | `{groups[gid]['hub']}` |")
w("")

w("## Páginas actuales → nuevas rutas")
w("")
w("| Ruta actual | Ruta nueva | Destino |")
w("|---|---|---|")
for p in sorted(pages, key=lambda x: x["old_path"]):
    new = f"`{p['new_path']}`" if p["new_path"] else "—"
    w(f"| `{p['old_path']}` | {new} | {p['note']} |")
w("")

w("## Redirecciones 301, artículo por artículo")
w("")
for gid in ORDER:
    if gid not in groups:
        continue
    items = [p for p in posts if p["group"] == gid]
    if not items:
        continue
    w(f"### {groups[gid]['label']} — `{groups[gid]['hub']}` ({len(items)})")
    w("")
    w("| URL actual | URL nueva | Nota |")
    w("|---|---|---|")
    for p in sorted(items, key=lambda x: x["old_path"]):
        new = f"`{p['new_path']}`" if p["new_path"] else "—"
        note = "" if p["decision"] == "migrar" else p["decision"]
        w(f"| `{p['old_path']}` | {new} | {note} |")
    w("")

if dropped:
    w("## Sin destino")
    w("")
    for p in dropped:
        w(f"- `{p['old_path']}` — {p['decision']}")
    w("")

w("## Colisiones de destino")
w("")
seen: dict[str, list] = {}
for p in posts:
    if p["new_path"]:
        seen.setdefault(p["new_path"], []).append(p)
found = False
for target, items in seen.items():
    if len(items) > 1:
        found = True
        w(f"- `{target}` recibe {len(items)} artículos:")
        for p in items:
            w(f"    - `{p['old_path']}` — «{p['title']}»")
        w("")
        w("    **Acción:** fusionar en una sola pieza o diferenciar el slug. Ambas URLs")
        w("    antiguas redirigen al mismo destino, en un salto.")
w("")
if not found:
    w("- Ninguna.")
w("")

w("## Regla de reescritura")
w("")
w("El prefijo `/uncategorized/` desaparece por completo:")
w("")
w("```")
w("/uncategorized/{slug}/   →   {hub}/{slug}/")
w("```")
w("")
w("Hoy ese prefijo agrupa los 78 artículos bajo una única categoría llamada")
w("«Uncategorized». No aporta ninguna señal semántica y ensucia cada URL.")
w("")

out = C / "MAPA-MIGRACION.md"
out.write_text("\n".join(L) + "\n", encoding="utf-8")
print(f"escrito {out.name}  ({len(L)} lineas)")

# ---------- redirects.json ----------
redirects = []
for p in posts:
    if p["new_path"]:
        redirects.append({"source": p["old_path"], "destination": p["new_path"], "permanent": True})
for p in pages:
    if p["old_path"] != "/" and p["new_path"] and p["new_path"] != "/":
        redirects.append({"source": p["old_path"], "destination": p["new_path"], "permanent": True})

# limpieza: quitar duplicados de origen conservando el primero
seen_src = set()
clean = []
for r in redirects:
    if r["source"] in seen_src:
        continue
    seen_src.add(r["source"])
    clean.append(r)

(C / "redirects.json").write_text(json.dumps(clean, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"escrito redirects.json  ({len(clean)} reglas)")

# ---------- verificacion de cadenas ----------
srcs = {r["source"] for r in clean}
chains = [r for r in clean if r["destination"] in srcs]
print(f"verificacion de cadenas: {'FALLO' if chains else 'OK: ninguna cadena'}")
for c in chains:
    print("  !! cadena:", c)

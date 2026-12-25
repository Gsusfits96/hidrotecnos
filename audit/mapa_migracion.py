#!/usr/bin/env python3
"""Clasifica los 78 posts en los grupos tematicos y genera el mapa de migracion.

Reglas deterministas y revisables: cada slug cae en exactamente un grupo.
El resultado es la propuesta de arquitectura de informacion + redirecciones.
"""
from __future__ import annotations

import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXP = ROOT / "content" / "wp-export"
OUT = ROOT / "content"

posts = json.loads((EXP / "posts.json").read_text(encoding="utf-8"))
pages = json.loads((EXP / "pages.json").read_text(encoding="utf-8"))

# ---------------------------------------------------------------------------
# Grupos tematicos. Orden = prioridad de evaluacion (primera regla que coincide gana).
# ---------------------------------------------------------------------------
GROUPS = {
    "servicio": {
        "hub": "/servicio/",
        "label": "Servicio y mantenimiento",
        "keywords": [
            "mantenimiento", "servicio-tecnico", "reparacion", "cambiar-filtro",
            "reemplazar-botellones", "instalacion-de-dispensador", "fugas",
            "programar-mantenimiento", "reducir-botellones", "eliminar-botellones",
        ],
    },
    "calidad": {
        "hub": "/calidad/",
        "label": "Calidad y evidencia",
        "keywords": ["certificacion", "certificaciones", "laboratorio", "ficha-tecnica", "evaluacion-filtros-bacterianos"],
    },
    "tecnologia": {
        "hub": "/tecnologia/",
        "label": "Tecnologia",
        "keywords": [
            "ultrafiltracion", "osmosis", "4-etapas", "filtro-ultrafiltrante",
            "filtracion-industrial", "filtros-industriales", "como-funciona",
            "por-que-el-agua-sabe-mal",
        ],
    },
    "planes": {
        "hub": "/planes/",
        "label": "Planes",
        "keywords": [
            "suscripcion", "alquiler", "rent-to-own", "opcion-a-compra", "prueba-gratis",
            "versus-compra", "compra-o-renta", "planes-", "presupuesto-purificadores",
            "ahorro-mensual", "cuanto-cuesta",
        ],
    },
    "cobertura": {
        "hub": "/cobertura/",
        "label": "Cobertura",
        "keywords": ["panama-oeste"],
    },
    "casos": {
        "hub": "/casos/",
        "label": "Casos",
        "keywords": ["caso-"],
    },
    "equipos": {
        "hub": "/equipos/",
        "label": "Equipos",
        "keywords": [
            "dispensador", "fuente-de-agua", "fuentes-", "touchless", "llenadores",
            "llenar-botellas", "bebederos", "sin-botellon", "equipos", "tipos-de-purificadores",
            "resena", "resenas", "mejores-",
        ],
    },
    "soluciones": {
        "hub": "/soluciones/",
        "label": "Soluciones",
        "keywords": [
            "para-oficina", "para-oficinas", "para-escuelas", "escolar", "plantas-industriales",
            "para-casa", "para-hogares", "con-ninos", "corporativa", "empresarial",
            "industriales", "oficina", "hogar", "escuelas", "escuela",
        ],
    },
    "recursos": {
        "hub": "/recursos/",
        "label": "Recursos",
        "keywords": [],  # comodin: lo que no cae arriba
    },
}

# Excepciones explicitas por slug (se evaluan antes que las reglas de grupo).
OVERRIDES: dict[str, str] = {
    "purificador-vs-botellones-de-agua": "recursos",
    "botellones-o-dispensador-purificador": "recursos",
    "agua-filtrada-versus-agua-embotellada": "recursos",
    "guia-de-hidratacion-para-oficinas-eficaz": "soluciones",
    "hidratacion-para-plantas-industriales": "soluciones",
    "como-funciona-agua-purificada-empresarial": "tecnologia",
    "como-funciona-dispensador-sin-botellon": "tecnologia",
    "agua-purificada-calidad-cada-dia": "calidad",
    "certificaciones-de-purificadores-de-agua": "calidad",
    "purificador-de-agua-panama-que-elegir": "equipos",
    "cuanto-dura-un-filtro-purificador": "servicio",
    "hello-world": "DROP",
}

# Paginas actuales -> nuevas rutas
PAGE_MAP = {
    "home": ("/", "Inicio"),
    "hogar": ("/soluciones/hogar/", "Soluciones > Hogar"),
    "oficina": ("/soluciones/oficina/", "Soluciones > Oficina"),
    "fuentes-de-agua": ("/equipos/fuentes-touchless/", "Equipos > Fuentes Touchless"),
    "sobre-hidrotecnos": ("/hidrotecnos/", "Institucional"),
    "contacto": ("/hidrotecnos/contacto/", "Contacto"),
    "respuesta": ("/gracias/", "Confirmacion de formulario"),
}


def classify(slug: str) -> str:
    if slug in OVERRIDES:
        return OVERRIDES[slug]
    s = slug.lower()
    for gid, g in GROUPS.items():
        for kw in g["keywords"]:
            if kw in s:
                return gid
    return "recursos"


def base_slug(slug: str) -> str:
    return re.sub(r"-2$", "", slug)


rows = []
seen_targets: dict[str, list[str]] = {}
for p in posts:
    slug = p["slug"]
    group = classify(slug)
    if group == "DROP":
        new_path = None
        decision = "eliminar (post por defecto de WordPress, sin contenido)"
    else:
        bs = base_slug(slug)
        new_path = f"{GROUPS[group]['hub']}{bs}/"
        decision = "migrar"
    rows.append(
        {
            "id": p["id"],
            "old_url": p["link"],
            "old_path": "/" + p["link"].split("hidrotecnos.com/", 1)[1],
            "title": re.sub(r"<[^>]+>", "", (p.get("title") or {}).get("rendered", "")),
            "date": p["date"][:10],
            "group": group,
            "new_path": new_path,
            "decision": decision,
        }
    )
    if new_path:
        seen_targets.setdefault(new_path, []).append(slug)

# marcar colisiones de destino
for r in rows:
    if r["new_path"] and len(seen_targets[r["new_path"]]) > 1:
        r["decision"] = "migrar + fusionar (destino colisiona con " + ", ".join(
            s for s in seen_targets[r["new_path"]] if s != r["old_url"].rstrip("/").rsplit("/", 1)[-1]
        ) + ")"

page_rows = []
for p in pages:
    slug = p["slug"]
    tgt = PAGE_MAP.get(slug)
    page_rows.append(
        {
            "id": p["id"],
            "old_url": p["link"],
            "old_path": "/" + p["link"].split("hidrotecnos.com/", 1)[1],
            "title": re.sub(r"<[^>]+>", "", (p.get("title") or {}).get("rendered", "")),
            "new_path": tgt[0] if tgt else None,
            "note": tgt[1] if tgt else "sin destino asignado",
        }
    )

result = {
    "generado_desde": "https://hidrotecnos.com/wp-json/wp/v2",
    "grupos": {k: {"hub": v["hub"], "label": v["label"]} for k, v in GROUPS.items()},
    "posts": rows,
    "pages": page_rows,
}
(OUT / "migration-map.json").write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")

with (OUT / "migration-map.csv").open("w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["id", "old_path", "new_path", "group", "decision", "date", "title"])
    w.writeheader()
    for r in sorted(rows, key=lambda x: (x["group"], x["old_path"])):
        w.writerow({k: r[k] for k in w.fieldnames})

print("=== POSTS POR GRUPO ===")
counts: dict[str, int] = {}
for r in rows:
    counts[r["group"]] = counts.get(r["group"], 0) + 1
for gid, g in GROUPS.items():
    print(f"  {gid:15} {counts.get(gid, 0):3}   -> {g['hub']}")
print()
print("=== COLISIONES DE DESTINO (fusionar) ===")
any_col = False
for target, slugs in seen_targets.items():
    if len(slugs) > 1:
        any_col = True
        print(f"  {target}  <- {slugs}")
if not any_col:
    print("  ninguna")
print()
print("=== PAGINAS ===")
for r in page_rows:
    print(f"  {r['old_path']:25} -> {r['new_path']}")
print()
print("=== SLUGS SIN CLASIFICAR EN GRUPO ESPECIFICO (quedaron en 'recursos') ===")
for r in rows:
    if r["group"] == "recursos":
        print(f"  {r['old_path']}")

#!/usr/bin/env python3
"""Clasifica los 78 articulos por audiencia: hogar, oficina o ambos.

El sitio del cliente ya esta organizado asi —tiene /hogar/ y /oficina/ como
paginas principales—, pero los 78 articulos quedaron en un unico saco. Esto
recupera esa division.

Criterio: la audiencia NO es «quien podria leerlo» sino «para quien esta
escrito». Un articulo sobre cada cuanto cambiar el filtro sirve igual en una
casa y en una oficina, y forzarlo a un lado seria mentir. Un articulo sobre
cuantas personas caben en una fuente de agua solo tiene sentido en una empresa.

Salida: content/audiences.json
"""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXP = ROOT / "content" / "wp-export"
OUT = ROOT / "content"

posts = json.loads((EXP / "posts.json").read_text(encoding="utf-8"))

# ---------------------------------------------------------------------------
# Reglas. El orden importa: gana la primera que coincide.
# ---------------------------------------------------------------------------
REGLAS: list[tuple[str, list[str]]] = [
    (
        "oficina",
        [
            "oficina", "oficinas", "empresa", "empresas", "empresarial", "corporativ",
            "comercial", "comerciales", "escuela", "escuelas", "escolar",
            "planta", "plantas", "industrial", "industriales", "alto-trafico",
            "bebedero", "bebederos", "llenador", "llenadores", "llenar-botellas",
            "negocio", "negocios", "bodega", "gimnasio",
        ],
    ),
    (
        "hogar",
        [
            "hogar", "hogares", "casa", "casas", "ninos", "residencial",
            "apartamento", "familiar", "familia", "bebe",
        ],
    ),
]

# Articulos donde la regla por palabra clave se equivoca, revisados uno a uno.
# Se declaran aqui en vez de retorcer las reglas, para que se vean.
EXCEPCIONES: dict[str, str] = {
    # «fuente» y «dispensador» son palabras neutras: el titulo decide.
    "mejores-fuentes-touchless-comerciales-panama": "oficina",
    "fuente-de-agua-cual-elegir-y-por-que": "ambos",
    "tipos-de-purificadores-sin-botellon": "ambos",
    "resena-dispensador-conectado-a-tuberia": "ambos",
    "como-funciona-dispensador-sin-botellon": "ambos",
    "agua-fria-purificada-sin-botellon": "ambos",
    "purificador-de-agua-panama-que-elegir": "ambos",
    "mejores-sistemas-hidratacion-empresarial": "oficina",
    "guia-para-elegir-fuente-corporativa": "oficina",
    "guia-bebederos-plantas-industriales": "oficina",
    # Planes: la mayoria sirven a los dos perfiles.
    "alquiler-con-opcion-a-compra-agua": "ambos",
    "guia-presupuesto-purificadores-agua": "ambos",
    "planes-mensuales-versus-compra-directa": "ambos",
    "compra-o-renta-purificador": "ambos",
    "alquiler-versus-compra-de-purificadores": "ambos",
    "razones-eliminar-botellones-corporativos": "oficina",
    "guia-suscripcion-agua-purificada-oficina": "oficina",
    # Tecnologia: la explicacion del sistema sirve a los dos; lo domestico
    # explicito se queda en hogar.
    "osmosis-o-ultrafiltracion-domestica": "hogar",
    "filtros-industriales-para-agua-como-elegirlos": "oficina",
    "guia-filtracion-industrial-agua-segura": "oficina",
    "como-funciona-agua-purificada-empresarial": "oficina",
    # «planta» aparece en mantenimiento de interiores y en plantas industriales.
    "como-programar-mantenimiento-de-fuentes-de-agua": "ambos",
    "instalacion-de-dispensador-de-agua-sin-errores": "ambos",
    "guia-mantenimiento-fuentes-de-agua": "oficina",
    "cambiar-filtro-fuente-agua": "ambos",
    "cuanto-dura-un-filtro-purificador": "ambos",
    "reparacion-fuentes-murales": "oficina",
    "reparacion-fuente-agua-panama": "ambos",
    # El unico caso documentado es una planta industrial.
    "caso-planta-con-agua-filtrada": "oficina",
    "hidratacion-empresarial-panama-oeste": "oficina",
    "agua-purificada-panama-oeste": "ambos",
    # Calidad y evidencia: transversal.
    "agua-purificada-calidad-cada-dia": "ambos",
    "certificaciones-de-purificadores-de-agua": "ambos",
    "evaluacion-filtros-bacterianos": "ambos",
    # Comparativas generales.
    "purificador-vs-botellones-de-agua": "ambos",
    "botellones-o-dispensador-purificador": "ambos",
    "agua-filtrada-versus-agua-embotellada": "ambos",
    "por-que-el-agua-sabe-mal": "ambos",
    "que-elimina-un-filtro-ultrafiltrante": "ambos",
    "ultrafiltracion-vs-osmosis-inversa": "ambos",
    "que-es-ultrafiltracion-de-agua": "ambos",
    "sistema-de-purificacion-4-etapas-conviene": "ambos",
    "como-reemplazar-botellones-de-agua": "ambos",
    "como-detectar-fugas-en-dispensadores": "ambos",
    "mantenimiento-de-dispensadores-de-agua": "ambos",
    "cada-cuanto-cambiar-filtros-de-agua": "ambos",
}


def clasificar(slug: str) -> tuple[str, str]:
    if slug in EXCEPCIONES:
        return EXCEPCIONES[slug], "excepcion declarada"
    s = slug.lower()
    for audiencia, claves in REGLAS:
        for clave in claves:
            if re.search(rf"(^|-){re.escape(clave)}(-|$)", s):
                return audiencia, f"palabra clave «{clave}»"
    return "ambos", "sin marca de audiencia"


resultado: dict[str, dict] = {}
conteo: Counter = Counter()
motivos: Counter = Counter()

for p in posts:
    if p["slug"] == "hello-world":
        continue
    audiencia, motivo = clasificar(p["slug"])
    conteo[audiencia] += 1
    motivos[motivo.split(" «")[0]] += 1
    resultado[p["slug"]] = {
        "audiencia": audiencia,
        "motivo": motivo,
        "titulo": re.sub(r"<[^>]+>", "", (p.get("title") or {}).get("rendered", "")),
        "grupo": None,
    }

# Se enriquece con el grupo tematico, que ya esta calculado en el mapa.
mapa = json.loads((OUT / "migration-map.json").read_text(encoding="utf-8"))
grupo_por_slug = {}
for e in mapa["posts"]:
    if e["new_path"]:
        grupo_por_slug[e["old_url"].rstrip("/").rsplit("/", 1)[-1]] = e["group"]
for slug, datos in resultado.items():
    datos["grupo"] = grupo_por_slug.get(slug)

salida = {
    "generado_desde": "content/wp-export/posts.json",
    "criterio": (
        "Hogar y oficina no son «quien podria leerlo» sino «para quien esta "
        "escrito». Los articulos transversales —tecnologia, mantenimiento, "
        "calidad— quedan como «ambos» y aparecen en las dos ramas del blog."
    ),
    "conteo": dict(conteo),
    "posts": resultado,
}
(OUT / "audiences.json").write_text(
    json.dumps(salida, indent=2, ensure_ascii=False), encoding="utf-8"
)

print(f"articulos clasificados: {sum(conteo.values())}")
for k in ("hogar", "oficina", "ambos"):
    print(f"  {k:8} {conteo[k]:3}  ({100 * conteo[k] // max(sum(conteo.values()), 1)}%)")
print()
print("motivos:")
for k, v in motivos.most_common():
    print(f"  {v:3}  {k}")
print()
print("solo hogar:")
for slug, d in sorted(resultado.items()):
    if d["audiencia"] == "hogar":
        print(f"  {slug}")
print()
print("solo oficina (primeros 40):")
for i, (slug, d) in enumerate(sorted(resultado.items())):
    if d["audiencia"] == "oficina" and i < 40:
        print(f"  {slug}")
print()
print(f"escrito {OUT / 'audiences.json'}")

import { readFileSync } from "node:fs";
import { join } from "node:path";

export * from "@/lib/aprobadas-indice";

export function contenidoAprobado(slug: string): string {
  return readFileSync(join(process.cwd(), "content", "aprobadas", `${slug}.html`), "utf-8");
}

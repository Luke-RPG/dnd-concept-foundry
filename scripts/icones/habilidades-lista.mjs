// Lista de desenhos das habilidades de classe e de raça (um desenho por nome de habilidade) para gerar-lote.mjs.
// Uso: node habilidades-lista.mjs <world-items.json> <saida-familias.json>
// Origem: concessões "classe.<classe>.<habilidade>@nível" e "raca.<raça>.<habilidade>@nível" nas classes e raças do mundo.
// Saída: [{slug, nome, pasta:"habilidades", prompt, origem:"classe"|"raca"|"ambas", nivel?, itens:[{slug,nome}]}]; "nivel" só quando é o mesmo em todas as classes.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
export const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export function montar(mundo, pedidos) {
  const por = new Map();
  for (const i of mundo.filter((x) => x.c === "feature")) { const s = slug(i.n); if (!por.has(s)) por.set(s, { slug: s, nome: i.n, pasta: "habilidades", prompt: pedidos.get(s) ?? null, cls: new Set(), rac: false, itens: [{ slug: s, nome: i.n }] }); }
  for (const i of mundo.filter((x) => x.c === "class")) for (const g of (i.gr ?? "").split(/\s+/)) { const m = g.match(/^classe\.([^.]+)\.(.+)@(\d+)$/); if (m && por.has(m[2])) por.get(m[2]).cls.add(+m[3]); }
  for (const i of mundo.filter((x) => x.c === "race")) for (const g of (i.gr ?? "").split(/\s+/)) { const m = g.match(/^raca\.([^.]+)\.(.+)@(\d+)$/); if (m && por.has(m[2])) por.get(m[2]).rac = true; }
  return [...por.values()].sort((a, b) => a.slug.localeCompare(b.slug)).map(({ cls, rac, ...f }) => ({ ...f, origem: cls.size && rac ? "ambas" : rac ? "raca" : "classe", ...(cls.size === 1 ? { nivel: [...cls][0] } : {}) }));
}
if (process.argv[1]?.endsWith("habilidades-lista.mjs")) {
  const [, , entrada, saida] = process.argv;
  const pedidos = new Map(readFileSync(join(aqui, "habilidades-pedidos.txt"), "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#")).map((l) => { const i = l.indexOf("|"); return [l.slice(0, i), l.slice(i + 1)]; }));
  const lista = montar(JSON.parse(readFileSync(entrada, "utf8")), pedidos);
  const sem = lista.filter((f) => !f.prompt).map((f) => f.slug); if (sem.length) { console.error("sem pedido:", sem); process.exit(1); }
  writeFileSync(saida, JSON.stringify(lista, null, 1));
  const c = { classe: 0, raca: 0, ambas: 0 }; for (const f of lista) c[f.origem]++;
  console.log(lista.length, "desenhos;", Math.ceil(lista.length / 16), "folhas;", JSON.stringify(c));
}

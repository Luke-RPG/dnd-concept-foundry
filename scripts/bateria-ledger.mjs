#!/usr/bin/env node
/**
 * Livro-razão da Bateria de Testes (docs/BATERIA-DE-TESTES.md).
 *   node scripts/bateria-ledger.mjs            → cria/atualiza .local/bateria/ledger.json (git-ignorado) preservando o que já foi testado
 *   node scripts/bateria-ledger.mjs --report   → também escreve docs/bateria/RESUMO.md (só contagens, vai para o Git)
 *   node scripts/bateria-ledger.mjs --set "Categoria|Nome" ok|corrigido|pendencia|pulado [tentativas] [nota]
 *   node scripts/bateria-ledger.mjs --next Bloco [N]   → lista os próximos N itens pendentes do bloco (padrão 20)
 * Fontes: .local/bateria/live.json (catálogo VIVO exportado do Foundry com scripts/bateria-export-live.js: pastas reais e atores), .local/aut/world-items.json (atributos dos itens, fora do Git), src/data/item-table.ts (tabela de automação), docs/PENDENCIAS.md ([i]/[f] = fora do escopo).
 * Nenhum texto de livro é gravado: só nomes, categorias e contagens.
 */
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const P = p => ROOT + p, args = process.argv.slice(2);
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const snap = JSON.parse(fs.readFileSync(P(".local/aut/world-items.json"), "utf8"));
const LIVEF = P(".local/bateria/live.json"), live = fs.existsSync(LIVEF) ? JSON.parse(fs.readFileSync(LIVEF, "utf8")) : null;
// junta o catálogo vivo (nomes, pastas) com os atributos da exportação antiga; item novo no mundo fica sem atributos
const bySnap = {}; for (const x of snap) (bySnap[`${x.c}|${x.n}`] ??= []).push(x);
const usedSnap = {};
const world = live ? live.items.map(i => { const k = `${i.c}|${i.n}`; usedSnap[k] = (usedSnap[k] ?? 0) + 1; const a = (bySnap[k] ?? [])[usedSnap[k] - 1]; return { ...(a ?? { n: i.n, c: i.c, g: null, s: {}, f: null, r: null }), n: i.n, c: i.c, live: i.f, novo: !a }; }) : snap;
const actorsLive = live ? live.actors : [];
const LEDGER = P(".local/bateria/ledger.json");
const old = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : {};

if (args[0] === "--set") {
  const [, key, status, tries, ...note] = args; const e = old[key]; if (!e) { console.error("item não encontrado: " + key); process.exit(1); }
  if (!["ok", "corrigido", "pendencia", "pulado", "pendente"].includes(status)) { console.error("status inválido"); process.exit(1); }
  e.status = status; if (tries !== undefined && /^\d+$/.test(tries)) e.tentativas = Number(tries); if (note.length) e.nota = note.join(" ").slice(0, 300); e.quando = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(LEDGER, JSON.stringify(old, null, 1)); console.log(key, "→", status); process.exit(0);
}

// 1) tabela de automação: nome → tipo de mecânica
const tableText = fs.readFileSync(P("src/data/item-table.ts"), "utf8"), rows = new Map();
for (const l of tableText.split("\n")) { if (l.startsWith("#") || !l.includes(" :: ")) continue; const f = l.split(/\s::\s/); rows.set(f[0].trim(), f); }
const mech = name => {
  const f = rows.get(name); if (!f) return "sem-linha";
  const [, uses = "", fx = "", use = "", , rules = "", choices = ""] = f.map(x => x ?? "");
  const t = [];
  if (choices.trim()) t.push("escolha"); if (uses.trim()) t.push("usos"); if (use.trim().startsWith("{")) t.push("habilidade"); if (/\|/.test(fx)) t.push("condicional"); if (fx.trim() && !/\|/.test(fx)) t.push("passivo"); if (rules.trim()) t.push("arma");
  return t.length ? t.join("+") : "nota";
};
// 2) PENDENCIAS: [i]/[f] saem do escopo
const out = new Set(), pend = fs.readFileSync(P("docs/PENDENCIAS.md"), "utf8");
for (const m of pend.matchAll(/^\s*- \[([if])\] (.+?)(?: \[| \(| —|$)/gm)) out.add(m[2].trim());
// 3) pasta (aproximação da árvore de pastas do mundo)
const folder = x => {
  if (x.live) return x.live.split("/")[0];
  if (x.c === "class") return "Classes"; if (x.c === "race") return "Raças"; if (x.c === "feat") return "Talentos"; if (x.c === "feature") return "Habilidades"; if (x.c === "spell") return "Magias";
  if (x.c === "equipment") return x.g && (x.g.enhancement > 0 || x.g.rarity) ? "Itens mágicos" : "Equipamento";
  const k = x.r && x.r.kind; return k === "hazard" ? "Perigos" : k === "condition" || k === "property" ? "Regras" : "Personagem";
};
const sub = x => x.live ? x.live.split("/").slice(1).join("/") : x.c === "equipment" ? (x.g && x.g.kind) || "?" : x.c === "feat" ? (x.f && x.f.group) || "?" : x.c === "spell" ? `${x.s.tradition || "?"}-${x.s.circle}º` : x.c === "reference" ? (x.r && x.r.kind) || "?" : "";
const ledger = {}, seen = {};
for (const x of world) {
  const base = `${x.c}|${x.n}`; seen[base] = (seen[base] ?? 0) + 1; const key = seen[base] > 1 ? `${base}#${seen[base]}` : base, prev = old[key], excluded = out.has(x.n);
  ledger[key] = { nome: x.n, categoria: x.c, pasta: folder(x), grupo: sub(x), mecanica: ["feat", "feature", "equipment", "race", "class"].includes(x.c) ? mech(x.n) : x.c === "spell" ? (x.s.damage && x.s.damage.count > 0 ? "dano" : "outra") : "-",
    status: prev ? prev.status : excluded ? "pulado" : "pendente", ...(prev && prev.tentativas ? { tentativas: prev.tentativas } : {}), ...(prev && prev.nota ? { nota: prev.nota } : {}), ...(prev && prev.quando ? { quando: prev.quando } : {}), ...(excluded && !prev ? { nota: "fora do escopo: [i]/[f] em PENDENCIAS.md" } : {}), ...(x.novo ? { novo: true } : {}) };
}
const aseen = {};
for (const a of actorsLive) { const base = `invocacao|${a.n}`; aseen[base] = (aseen[base] ?? 0) + 1; const key = aseen[base] > 1 ? `${base}#${aseen[base]}` : base, prev = old[key];
  ledger[key] = { nome: a.n, categoria: "invocacao", pasta: a.f.split("/")[0] || "Atores", grupo: a.t, mecanica: "modelo-de-invocacao", status: prev ? prev.status : "pendente", ...(prev && prev.nota ? { nota: prev.nota } : {}), ...(prev && prev.quando ? { quando: prev.quando } : {}) }; }
fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 1));

if (args[0] === "--next") {
  const bloco = args[1], n = Number(args[2] ?? 20); const list = Object.entries(ledger).filter(([, e]) => e.pasta === bloco && e.status === "pendente").slice(0, n);
  for (const [k, e] of list) console.log(`${k}\t${e.grupo}\t${e.mecanica}`); process.exit(0);
}
const by = {}; for (const e of Object.values(ledger)) { const b = (by[e.pasta] ??= { total: 0, pendente: 0, ok: 0, corrigido: 0, pendencia: 0, pulado: 0 }); b.total++; b[e.status]++; }
const lines = ["# Resumo da Bateria de Testes", "", "Gerado por `node scripts/bateria-ledger.mjs --report` (só contagens). Detalhe por item: `.local/bateria/ledger.json` (fora do Git).", "", "| Pasta | Total | Pendente | OK | Corrigido | Pendência | Fora do escopo |", "|---|---:|---:|---:|---:|---:|---:|"];
let tot = { total: 0, pendente: 0, ok: 0, corrigido: 0, pendencia: 0, pulado: 0 };
for (const [p, b] of Object.entries(by).sort()) { lines.push(`| ${p} | ${b.total} | ${b.pendente} | ${b.ok} | ${b.corrigido} | ${b.pendencia} | ${b.pulado} |`); for (const k in tot) tot[k] += b[k]; }
lines.push(`| **Total** | ${tot.total} | ${tot.pendente} | ${tot.ok} | ${tot.corrigido} | ${tot.pendencia} | ${tot.pulado} |`, "");
const mm = {}; for (const e of Object.values(ledger)) if (e.status !== "pulado") { const k = `${e.pasta} / ${e.mecanica}`; mm[k] = (mm[k] ?? 0) + 1; }
lines.push("## Itens no escopo por tipo de mecânica", "", "| Pasta / mecânica | Itens |", "|---|---:|", ...Object.entries(mm).sort().map(([k, v]) => `| ${k} | ${v} |`), "");
console.log(lines.slice(0, 6 + Object.keys(by).length + 2).join("\n"));
if (args.includes("--report")) { fs.writeFileSync(P("docs/bateria/RESUMO.md"), lines.join("\n")); console.log("docs/bateria/RESUMO.md escrito"); }

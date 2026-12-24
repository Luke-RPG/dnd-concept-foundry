// Junta os desenhos refeitos dos talentos (lotes de 16, com possível troca de ordem) numa pasta final nomeada por família.
// Uso: node juntar-refeitos.mjs <pastaAntigos> <pastaLotes> <lista.txt> <saida> [troca.json]
// troca.json: {"2": {"4": 8, ...}} → no lote 2 a imagem da posição 4 pertence ao item de posição 8 da lista; null = descartar.
import { readFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { slug } from "./talentos-familias.mjs";
const [, , antigos, lotes, lista, saida, trocaArq] = process.argv;
mkdirSync(saida, { recursive: true });
for (const f of readdirSync(antigos)) if (f.endsWith(".png")) copyFileSync(join(antigos, f), join(saida, f));
const nomes = readFileSync(lista, "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("|")[0]);
const troca = trocaArq ? JSON.parse(readFileSync(trocaArq, "utf8")) : {};
for (let n = 1; existsSync(join(lotes, `lote-${n}`)); n++) {
  const t = troca[n] ?? {};
  for (let p = 1; p <= 16; p++) {
    const alvo = p in t ? t[p] : p; if (alvo === null) continue;
    const nome = nomes[(n - 1) * 16 + alvo - 1]; if (!nome) continue;
    const src = join(lotes, `lote-${n}`, `p-${String(p).padStart(2, "0")}.png`);
    if (existsSync(src)) copyFileSync(src, join(saida, `${slug(nome)}.png`));
  }
}
console.log("ok", readdirSync(saida).length);

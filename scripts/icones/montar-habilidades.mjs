// Copia os desenhos aprovados das habilidades de classe e raça para <saidaPNG>/habilidades/<slug>.png e grava a seção "habilidades" do mapa.json.
// Uso: node montar-habilidades.mjs <familias.json> <lotesDir> <correcoes.txt> <saidaPNG> <redoDir1> [redoDir2...]
// correcoes.txt: linhas "lote: slot=imagem slot=imagem" (0 = refeito; sem linha/slot = o próprio slot). O desenho refeito vem do último redoDir com a família.
// EXTRA: família -> "pasta/lote/arquivo" quando o gerador embaralhou o refeito (slug -> arquivo).
// mapa.json ganha: habilidades { slug-do-item: desenho } e habilidadesInfo { desenho: {o: "classe"|"raca"|"ambas", n?: nível único} }.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
const [, , famPath, dir, corrPath, saida, ...redoDirs] = process.argv;
const CORR = {};
for (const l of readFileSync(corrPath, "utf8").split(/\r?\n/)) { const m = l.match(/^(\d+):\s*(.*)$/); if (!m) continue; CORR[+m[1]] = Object.fromEntries(m[2].trim().split(/\s+/).filter(Boolean).map((p) => p.split("=").map(Number))); }
const pad = (n) => String(n).padStart(2, "0");
const REDO = {};
for (const rd of redoDirs) for (const lote of readdirSync(rd).filter((x) => x.startsWith("lote-"))) {
  const nomes = JSON.parse(readFileSync(join(rd, lote, "nomes.json"), "utf8"));
  nomes.forEach((nome, i) => { REDO[nome] = join(rd, lote, `p-${pad(i + 1)}.png`); });
}
const EXTRA = { "seguir-o-inimigo": join(redoDirs[0], "lote-2", "p-09.png") };
const fam = JSON.parse(readFileSync(famPath, "utf8"));
const mapa = {}, info = {}; let n = 0, refeitos = 0;
fam.forEach((f, i) => {
  const lote = Math.floor(i / 16) + 1, slot = (i % 16) + 1, img = CORR[lote]?.[slot] ?? slot; let origem;
  if (EXTRA[f.slug]) { origem = EXTRA[f.slug]; refeitos++; }
  else if (img === 0) { origem = REDO[f.slug]; if (!origem) throw new Error("sem refeito: " + f.slug); refeitos++; }
  else origem = join(dir, `lote-${pad(lote)}`, `lote-${pad(lote)}-${pad(img)}.png`);
  if (!existsSync(origem)) throw new Error("falta " + origem);
  mkdirSync(join(saida, f.pasta), { recursive: true }); copyFileSync(origem, join(saida, f.pasta, f.slug + ".png")); n++;
  for (const it of f.itens) mapa[it.slug] = f.slug;
  info[f.slug] = { o: f.origem, ...(f.nivel ? { n: f.nivel } : {}) };
});
const mp = "assets/icones/mapa.json"; const m = JSON.parse(readFileSync(mp, "utf8"));
m.habilidades = Object.fromEntries(Object.entries(mapa).sort()); m.habilidadesInfo = Object.fromEntries(Object.entries(info).sort());
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n");
console.log(n, "desenhos,", refeitos, "refeitos");

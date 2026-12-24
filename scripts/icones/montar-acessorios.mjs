// Copia os desenhos aprovados para assets/icones/acessorios/<familia>.png e grava a seção "acessorios" do mapa.json.
// Uso: node montar-acessorios.mjs <familias.json> <acessDir> <redoDir> <acessorios.json>
// CORRECOES: por lote, slot -> número da imagem na folha (0 = refeito na folha de correção, pelo slug da família).
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const [, , famPath, dir, redoDir, itensPath] = process.argv;
const CORRECOES = {
  1: { 2: 0 }, 11: { 2: 0 }, 14: { 1: 2, 2: 0 }, 15: { 5: 0, 11: 0, 12: 0 },
  16: { 12: 13, 13: 14, 14: 15, 15: 0 }, 17: { 11: 13, 13: 0, 14: 14 },
  20: { 7: 0, 8: 7, 9: 8, 10: 9, 12: 10 },
  22: { 4: 5, 5: 6, 6: 7, 7: 8, 8: 4, 9: 12, 10: 9, 11: 10, 12: 0 },
  24: { 5: 6, 6: 5 }, 25: { 13: 0, 14: 13, 15: 14 }, 26: { 3: 4, 4: 3, 7: 0 }, 29: { 4: 0 },
  30: { 8: 0, 9: 10, 10: 11, 11: 9, 13: 0 },
};
const REFEITOS = JSON.parse(readFileSync(join(redoDir, "..", "familias-redo.json"), "utf8")).map((x) => x.slug);
const fam = JSON.parse(readFileSync(famPath, "utf8"));
const saida = "assets/icones/acessorios"; mkdirSync(saida, { recursive: true });
const pad = (n) => String(n).padStart(2, "0");
const mapa = {}; let n = 0, refeitos = 0;
fam.forEach((f, i) => {
  const lote = Math.floor(i / 16) + 1, slot = (i % 16) + 1;
  let img = CORRECOES[lote]?.[slot] ?? slot, origem;
  if (img === 0) { const k = REFEITOS.indexOf(f.slug); if (k < 0) throw new Error("sem refeito: " + f.slug); origem = join(redoDir, "lote-01", `lote-01-${pad(k + 1)}.png`); refeitos++; }
  else origem = join(dir, `lote-${pad(lote)}`, `lote-${pad(lote)}-${pad(img)}.png`);
  if (!existsSync(origem)) throw new Error("falta " + origem);
  copyFileSync(origem, join(saida, f.slug + ".png")); n++;
  for (const it of f.itens) mapa[it.slug] = f.slug;
});
const mp = "assets/icones/mapa.json"; const m = JSON.parse(readFileSync(mp, "utf8"));
m.acessorios = Object.fromEntries(Object.entries(mapa).sort());
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n");
console.log(n, "desenhos,", refeitos, "da folha de correção,", Object.keys(mapa).length, "itens mapeados");

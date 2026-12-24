// Copia os desenhos aprovados de consumíveis/ferramentas/outros para <saidaPNG>/<pasta>/<familia>.png e grava as seções do mapa.json.
// Uso: node montar-equipamentos.mjs <familias.json> <lotesDir> <saidaPNG> <redoDir1> [redoDir2...]
// CORRECOES: por lote, slot -> número da imagem na folha (0 = refeito; o desenho vem do último redoDir que tiver a família).
// Os PNG vão para fora de assets/ (a conversão para WebP é feita depois, ver converter-webp.browser.js).
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
const [, , famPath, dir, saida, ...redoDirs] = process.argv;
const CORRECOES = {
  1: { 6: 0, 9: 10, 10: 9 }, 2: { 9: 11, 10: 9, 11: 10 },
  3: { 1: 2, 2: 3, 3: 4, 4: 0, 5: 1, 6: 6, 7: 10, 8: 7, 9: 5, 10: 8, 11: 9, 12: 0 },
  4: { 1: 0, 2: 3, 3: 4, 4: 6, 5: 1, 6: 7, 7: 2, 8: 8, 9: 0, 10: 10, 11: 9, 12: 11 },
  5: { 6: 0, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10, 12: 11 }, 6: { 9: 10, 10: 9 }, 7: { 12: 0 },
  8: { 5: 6, 6: 8, 7: 0, 8: 7, 9: 11, 10: 9, 11: 10, 12: 12, 13: 0, 14: 13 },
  9: { 8: 9, 9: 8, 10: 11, 11: 10, 13: 14, 14: 13 }, 11: { 9: 11, 10: 9, 11: 10 },
  12: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0 },
};
const pad = (n) => String(n).padStart(2, "0");
// desenhos refeitos: slug -> arquivo (pastas na ordem; a última vence). "-a" no fim do slug é a variante escolhida; "-b" é descartada.
const REDO = {};
for (const rd of redoDirs) for (const lote of readdirSync(rd).filter((x) => x.startsWith("lote-"))) {
  const nomes = JSON.parse(readFileSync(join(rd, lote, "nomes.json"), "utf8"));
  nomes.forEach((nome, i) => { if (/-b$/.test(nome)) return; REDO[nome.replace(/-a$/, "")] = join(rd, lote, `p-${pad(i + 1)}.png`); });
}
const fam = JSON.parse(readFileSync(famPath, "utf8"));
const mapa = { consumiveis: {}, ferramentas: {}, outros: {} }; let n = 0, refeitos = 0;
fam.forEach((f, i) => {
  const lote = Math.floor(i / 16) + 1, slot = (i % 16) + 1;
  const img = CORRECOES[lote]?.[slot] ?? slot; let origem;
  if (img === 0) { origem = REDO[f.slug]; if (!origem) throw new Error("sem refeito: " + f.slug); refeitos++; }
  else origem = join(dir, `lote-${pad(lote)}`, `lote-${pad(lote)}-${pad(img)}.png`);
  if (!existsSync(origem)) throw new Error("falta " + origem);
  mkdirSync(join(saida, f.pasta), { recursive: true }); copyFileSync(origem, join(saida, f.pasta, f.slug + ".png")); n++;
  for (const it of f.itens) mapa[f.pasta][it.slug] = f.slug;
});
const mp = "assets/icones/mapa.json"; const m = JSON.parse(readFileSync(mp, "utf8"));
for (const p of Object.keys(mapa)) m[p] = Object.fromEntries(Object.entries(mapa[p]).sort());
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n");
console.log(n, "desenhos,", refeitos, "refeitos,", Object.values(mapa).reduce((s, x) => s + Object.keys(x).length, 0), "itens mapeados");

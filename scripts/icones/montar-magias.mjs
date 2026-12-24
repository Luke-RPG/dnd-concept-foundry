// Copia os painéis aprovados para assets/icones/magias/<slug>.png e grava a seção "magias" do mapa.json.
// Uso: node montar-magias.mjs <pastaDasFolhas> <pastaDosRefeitos|-> 
// scripts/icones/magias-correcoes.json: { "arcana-03": { "5": 3, "7": 0 } }  (slot -> imagem da folha; 0 = vem da pasta de refeitos pelo nome)
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , dir, refeitos = "-"] = process.argv;
const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const corr = existsSync(join(aqui, "magias-correcoes.json")) ? JSON.parse(readFileSync(join(aqui, "magias-correcoes.json"), "utf8")) : {};
const pad = (n) => String(n).padStart(2, "0");
const saida = "assets/icones/magias"; mkdirSync(saida, { recursive: true });
const mapa = {}; let n = 0, ref = 0;
for (const pasta of readdirSync(dir).filter((d) => /^(arcana|divina|silvestre|sombria)-\d+$/.test(d)).sort()) {
  const nomes = JSON.parse(readFileSync(join(dir, pasta, "nomes.json"), "utf8"));
  nomes.forEach((nome, i) => {
    const slot = i + 1, img = corr[pasta]?.[slot] ?? slot; const s = slug(nome);
    const origem = img === 0 ? join(refeitos, `${s}.png`) : join(dir, pasta, `p-${pad(img)}.png`);
    if (!existsSync(origem)) throw new Error(`falta ${origem} (${nome})`);
    copyFileSync(origem, join(saida, `${s}.png`)); mapa[s] = s; n++; if (img === 0) ref++;
  });
}
const mp = "assets/icones/mapa.json"; const m = JSON.parse(readFileSync(mp, "utf8")); m.magias = Object.fromEntries(Object.entries(mapa).sort());
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n"); console.log(n, "painéis,", ref, "refeitos,", Object.keys(mapa).length, "magias no mapa");

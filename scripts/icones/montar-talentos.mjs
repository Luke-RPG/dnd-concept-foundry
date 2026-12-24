// Copia os painéis aprovados para assets/icones/talentos/<familia>.png e grava as seções "talentos" e "talentosEtiqueta" do mapa.json.
// Uso: node scripts/icones/montar-talentos.mjs <pastaDasFolhas> <pastaDosRefeitos|->
// scripts/icones/talentos-correcoes.json: { "lote-03": { "5": 3, "7": 0 } }  (slot -> imagem da folha; 0 = vem da pasta de refeitos pelo nome da família)
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { carregar, slug } from "./talentos-familias.mjs";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , dir, refeitos = "-"] = process.argv;
const corr = existsSync(join(aqui, "talentos-correcoes.json")) ? JSON.parse(readFileSync(join(aqui, "talentos-correcoes.json"), "utf8")) : {};
const pad = (n) => String(n).padStart(2, "0");
const saida = "assets/icones/talentos"; mkdirSync(saida, { recursive: true });
let n = 0, ref = 0; const feitos = new Set();
for (const pasta of readdirSync(dir).filter((d) => /^lote-\d+$/.test(d)).sort()) {
  const nomes = JSON.parse(readFileSync(join(dir, pasta, "nomes.json"), "utf8"));
  nomes.forEach((radical, i) => {
    const slot = i + 1, img = corr[pasta]?.[slot] ?? slot, s = slug(radical);
    const origem = img === 0 ? join(refeitos, `${s}.png`) : join(dir, pasta, `p-${pad(img)}.png`);
    if (!existsSync(origem)) throw new Error(`falta ${origem} (${radical})`);
    copyFileSync(origem, join(saida, `${s}.png`)); feitos.add(s); n++; if (img === 0) ref++;
  });
}
const { familias, porNome } = carregar();
const talentos = {}, etiqueta = {};
for (const [nome, { familia, etiqueta: e }] of Object.entries(porNome)) {
  if (!feitos.has(familia)) throw new Error(`família sem desenho: ${familia} (${nome})`);
  talentos[slug(nome)] = familia; if (e) etiqueta[slug(nome)] = e;
}
// nomes escritos de outro jeito nos dados do mundo (a lista de sujeitos usa a grafia do livro)
const APELIDOS = { "pessoa-desconfortante": "pessoa-desconfortavel", "quebrar-a-forma-aprimorada": "quebrar-a-forma-aprimorado" };
Object.assign(talentos, APELIDOS);
const mp = "assets/icones/mapa.json"; const m = JSON.parse(readFileSync(mp, "utf8"));
m.talentos = Object.fromEntries(Object.entries(talentos).sort()); m.talentosEtiqueta = Object.fromEntries(Object.entries(etiqueta).sort());
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n");
console.log(n, "painéis,", ref, "refeitos;", familias.length, "famílias;", Object.keys(talentos).length, "talentos no mapa;", Object.keys(etiqueta).length, "com etiqueta");

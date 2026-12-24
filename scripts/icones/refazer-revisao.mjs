// Refazer em lote da revisão final (uso do mantenedor). Cada folha leva no máximo 2 itens distintos, repetidos 8x cada (8 candidatos por item) para escolher OLHANDO a imagem.
// Uso: node refazer-revisao.mjs <saidaDir> <tipo> <lista.txt "slug|pedido em inglês">   [conc=3]
// tipo: equip | acess | habil | magia-arcana|magia-divina|magia-silvestre|magia-sombria | talento | ref-vitral | ref-condicao | ref-perigo | ref-runa
// Saída: <saida>/<slug>-a..h.png e <saida>/prancha-NN.png (rotulada) por folha. Chave do fal.ai só em FAL_KEY (nunca impressa).
import { execFile } from "node:child_process";
import { mkdirSync, copyFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, tipo, lista, conc = "3"] = process.argv; mkdirSync(saida, { recursive: true });
const refSrc = readFileSync(join(aqui, "refazer-referencias.mjs"), "utf8");
const pega = (nome) => refSrc.match(new RegExp(`^\\s*${nome}: "(.*)",?\\s*$`, "m"))?.[1];
const BASE0 = refSrc.match(/const BASE0 = "(.*)";/)?.[1];
const BASEP = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol, no letters, no words, no writing. The full panel with its thick dark grey outline must be completely visible with margin around it, nothing cut off.";
const COR = { arcana: "The background glass of every panel is predominantly deep blue and cyan.", divina: "The background glass of every panel is predominantly golden yellow, warm amber and white.", silvestre: "The background glass of every panel is predominantly emerald green with touches of brown.", sombria: "The background glass of every panel is predominantly deep purple and near black with crimson accents." };
const BASET = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol with generous empty margin around it. The background glass of every panel is a calm mix of muted teal, warm cream and soft amber glass pieces. No text, no letters. The complete panel border must be visible on all four sides, nothing cut off.";
const T = {
  equip: { est: "Fantasy adventuring gear, alchemy supplies and tools, realistic painterly dark fantasy, muted rich colors, worn materials, subtle rim light on edges. Each object is a single clear item, no text, no letters.", corte: "fatiar" },
  acess: { est: "Fantasy magic items, aged metal, gemstones and worn leather, muted rich colors, painterly dark fantasy, subtle rim light on edges. Each object is a single clear item, no text, no letters.", corte: "fatiar" },
  habil: { est: "Each icon is a single gold embossed relief emblem with enameled color details, painted fantasy game icon, rich saturated colors, bold readable silhouette. Each is one clear emblem object, no text, no letters, no numbers, no faces, no people.", corte: "fatiar" },
  talento: { est: BASET, corte: "paineis" },
  "ref-vitral": { est: BASE0, corte: "paineis" },
  "ref-condicao": { est: pega("condicao"), corte: "condicoes" },
  "ref-perigo": { est: pega("perigo"), corte: "paineis256" },
  "ref-runa": { est: pega("runa"), corte: "paineis256" },
};
for (const [k, v] of Object.entries(COR)) T["magia-" + k] = { est: `${BASEP} ${v}`, corte: "paineis" };
const cfg = T[tipo]; if (!cfg?.est) throw new Error("tipo desconhecido ou estilo não encontrado: " + tipo);
const itens = readFileSync(lista, "utf8").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map((l) => { const i = l.indexOf("|"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
const ex = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, o, se) => (e ? rej(new Error(se || o || e.message)) : res(o))));
const ps = (arq, args) => ex("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, arq), ...args]);
async function cortar(folha, dir) {
  if (cfg.corte === "fatiar") { const o = await ps("fatiar-folha.ps1", ["-SrcPath", folha, "-OutDir", dir, "-Prefix", "p", "-Lo", "9", "-Hi", "30"]); return +(o.match(/encontrados:\s*(\d+)/)?.[1] ?? 0); }
  const arq = cfg.corte === "condicoes" ? "cortar-condicoes.ps1" : "cortar-paineis.ps1";
  const o = await ps(arq, ["-Src", folha, "-OutDir", dir, "-Prefix", "p", ...(cfg.corte === "paineis256" ? ["-Saida", "256"] : [])]); return +(o.match(/paineis:\s*(\d+)/)?.[1] ?? 0);
}
const LET = "abcdefghijklmnop";
const folhas = []; for (let i = 0; i < itens.length; i += 2) folhas.push(itens.slice(i, i + 2));
const fila = folhas.map((f, n) => ({ f, n: n + 1 }));
async function uma({ f, n }) {
  const reps = Math.floor(16 / f.length); const subj = [], rot = [];
  for (let r = 0; r < reps; r++) for (const [slug, s] of f) { subj.push(s); rot.push(`${slug}-${LET[r]}`); }   // alterna os itens (a, a, b, b…) para o modelo não trocar blocos
  while (subj.length < 16) { subj.push("a plain simple wooden button"); rot.push("preenchimento"); }
  const dir = join(saida, `_folha-${n}`); mkdirSync(dir, { recursive: true });
  for (let t = 1; t <= 3; t++) {
    await ex("node", [join(aqui, "gerar-folha.mjs"), join(dir, "folha.png"), cfg.est, subj.join("|")]);
    const k = await cortar(join(dir, "folha.png"), dir);
    if (k === 16) { rot.forEach((r, i) => r !== "preenchimento" && copyFileSync(join(dir, `p-${String(i + 1).padStart(2, "0")}.png`), join(saida, `${r}.png`))); await ps("prancha-rotulada.ps1", ["-Dir", dir, "-Prefixo", "p", "-Nomes", rot.join("|"), "-Saida", join(saida, `prancha-${String(n).padStart(2, "0")}.png`)]); return `folha ${n} ok (${f.map((x) => x[0]).join(", ")})`; }
    console.log(`folha ${n}: ${k} objetos, tentativa ${t}`);
  }
  return `folha ${n} FALHOU (${f.map((x) => x[0]).join(", ")})`;
}
const res = []; const w = async () => { while (fila.length) { const x = fila.shift(); try { res.push(await uma(x)); } catch (e) { res.push(`folha ${x.n} ERRO ${(String(e.message).match(/HTTP \d+:.{0,200}/s)?.[0] ?? String(e.message).slice(0, 150))}`); } console.log(res.at(-1)); } };
await Promise.all(Array.from({ length: +conc }, w)); console.log("fim", tipo);

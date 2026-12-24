// Refaz painéis ruins de magias (sem texto/letras). Saída: <saida>/<slug>.png
// Uso: node refazer-magias.mjs <saidaDir>
import { execFile } from "node:child_process";
import { mkdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const saida = process.argv[2]; mkdirSync(saida, { recursive: true });
const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const BASE = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol, no letters, no words, no writing. The full panel with its thick dark grey outline must be completely visible with margin around it, nothing cut off.";
const COR = {
  arcana: "The background glass of every panel is predominantly deep blue and cyan.",
  divina: "The background glass of every panel is predominantly golden yellow, warm amber and white.",
  silvestre: "The background glass of every panel is predominantly emerald green with touches of brown.",
  sombria: "The background glass of every panel is predominantly deep purple and near black with crimson accents.",
};
const L = {
  arcana: [],
  divina: [['Detectar o Mal','a large eye with a golden iris and a black pupil, glowing white rays around it, golden yellow and white glass everywhere in the background'],['x','a plain simple round button']].slice(0,1),
  sombria: [],
};
const ex = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, o, se) => (e ? rej(new Error(se || o || e.message)) : res(o))));
for (const [t, itens] of Object.entries(L)) {
  const subj = itens.map((x) => x[1]); while (subj.length < 16) subj.push("a plain simple round button");
  for (let tent = 1; tent <= 3; tent++) {
    const dir = join(saida, `_${t}`); mkdirSync(dir, { recursive: true });
    const folha = join(dir, "folha.png");
    await ex("node", [join(aqui, "gerar-folha.mjs"), folha, `${BASE} ${COR[t]}`, subj.join("|")]);
    const out = await ex("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "cortar-paineis.ps1"), "-Src", folha, "-OutDir", dir, "-Prefix", "p"]);
    const m = out.match(/paineis:\s*(\d+)/);
    if (m && +m[1] === 16) { itens.forEach((x, i) => copyFileSync(join(dir, `p-${String(i + 1).padStart(2, "0")}.png`), join(saida, `${slug(x[0])}.png`))); console.log(t, "ok", tent); break; }
    console.log(t, "paineis", m?.[1], "tentativa", tent);
  }
}

// Refaz desenhos de talentos apontados na revisão. Uso: node refazer-talentos.mjs <saidaDir> <lista.txt>
// lista.txt: uma linha por família: "Radical" (usa o sujeito padrão) ou "Radical|novo sujeito em inglês". Saída: <saida>/<slug>.png + <saida>/lote-N/prancha.png
import { execFile } from "node:child_process";
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { carregar, slug } from "./talentos-familias.mjs";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, lista] = process.argv; mkdirSync(saida, { recursive: true });
const { familias } = carregar(); const porRad = new Map(familias.map((f) => [f.radical, f]));
const BASE = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol with generous empty margin around it. The background glass of every panel is a calm mix of muted teal, warm cream and soft amber glass pieces. No text, no letters. The complete panel border must be visible on all four sides, nothing cut off.";
const itens = readFileSync(lista, "utf8").split(/\r?\n/).filter(Boolean).map((l) => { const [r, s] = l.split("|"); const f = porRad.get(r); if (!f) throw new Error(`família desconhecida: ${r}`); return { radical: r, sujeito: s || f.sujeito }; });
const ex = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, o, se) => (e ? rej(new Error(se || o || e.message)) : res(o))));
for (let n = 0; n * 16 < itens.length; n++) {
  const lote = itens.slice(n * 16, n * 16 + 16), dir = join(saida, `lote-${n + 1}`); mkdirSync(dir, { recursive: true });
  const subj = lote.map((x) => x.sujeito); while (subj.length < 16) subj.push("a plain simple round button");
  for (let t = 1; t <= 3; t++) {
    const folha = join(dir, "folha.png");
    await ex("node", [join(aqui, "gerar-folha.mjs"), folha, BASE, subj.join("|")]);
    const out = await ex("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "cortar-paineis.ps1"), "-Src", folha, "-OutDir", dir, "-Prefix", "p"]);
    const m = out.match(/paineis:\s*(\d+)/);
    if (m && +m[1] === 16) {
      lote.forEach((x, i) => copyFileSync(join(dir, `p-${String(i + 1).padStart(2, "0")}.png`), join(saida, `${slug(x.radical)}.png`)));
      await ex("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", lote.map((x) => x.radical).join("|"), "-Saida", join(dir, "prancha.png")]);
      console.log(`lote ${n + 1} ok (tentativa ${t})`); break;
    }
    console.log(`lote ${n + 1}: ${m?.[1] ?? "?"} painéis, tentativa ${t}`);
  }
}

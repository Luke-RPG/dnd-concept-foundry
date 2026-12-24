// Gera painéis de vitral quadrados para os talentos (um por família), 16 por folha.
// Uso: node gerar-lote-talentos.mjs <saidaDir> <concorrencia> [de-ate]   ex.: ... out 4 1-5
// Saída: <saidaDir>/lote-NN/{p-01..16.png, nomes.json (radicais), prancha.png}
import { execFile } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { carregar } from "./talentos-familias.mjs";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, conc = "4", faixa = ""] = process.argv;
const { familias } = carregar();
const BASE = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol with generous empty margin around it. The background glass of every panel is a calm mix of muted teal, warm cream and soft amber glass pieces. No text, no letters.";
const [de, ate] = faixa ? faixa.split("-").map(Number) : [1, Math.ceil(familias.length / 16)];
const pExec = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, o, se) => (e ? rej(new Error(se || o || e.message)) : res(o))));
const fila = []; for (let n = de; n <= ate; n++) fila.push(n);
async function lote(n) {
  const nn = String(n).padStart(2, "0"), dir = join(saida, `lote-${nn}`); mkdirSync(dir, { recursive: true });
  const itens = familias.slice((n - 1) * 16, n * 16); if (!itens.length) return `lote ${nn}: vazio`;
  const subj = itens.map((x) => x.sujeito); while (subj.length < 16) subj.push("a plain simple round button");
  for (let t = 1; t <= 3; t++) {
    const folha = join(dir, "folha.png");
    await pExec("node", [join(aqui, "gerar-folha.mjs"), folha, BASE, subj.join("|")]);
    const out = await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "cortar-paineis.ps1"), "-Src", folha, "-OutDir", dir, "-Prefix", "p"]);
    const m = out.match(/paineis:\s*(\d+)/);
    if (m && +m[1] === 16) {
      writeFileSync(join(dir, "nomes.json"), JSON.stringify(itens.map((x) => x.radical)));
      await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", itens.map((x) => x.radical).join("|"), "-Saida", join(dir, "prancha.png")]);
      return `lote ${nn}: ok (tentativa ${t})`;
    }
    console.log(`lote ${nn}: ${m ? m[1] : "?"} painéis, tentativa ${t}`);
  }
  return `lote ${nn}: FALHOU`;
}
const w = async () => { while (fila.length) { const n = fila.shift(); try { console.log(await lote(n)); } catch (e) { console.log(`lote ${n}: ERRO`, String(e.message).slice(0, 100)); } } };
await Promise.all(Array.from({ length: +conc }, w)); console.log("fim");

// Gera painéis de vitral quadrados para as magias, 16 por folha, cor de fundo por tradição.
// Uso: node gerar-lote-magias.mjs <saidaDir> <concorrencia> [tradicao]   (tradicao: arcana|divina|silvestre|sombria; vazio = todas)
// Entrada: magias-sujeitos-N.txt (Nome|sujeito em inglês). Saída: <saidaDir>/<trad>-NN/{p-01..16.png, prancha.png, nomes.json}
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, conc = "4", so = ""] = process.argv;
const lerLista = (...n) => { const v = new Map(); for (const k of n) for (const l of readFileSync(join(aqui, `magias-sujeitos-${k}.txt`), "utf8").split(/\r?\n/)) { const [nome, suj] = l.split("|"); if (nome && suj && !v.has(nome)) v.set(nome, suj); } return [...v].map(([nome, sujeito]) => ({ nome, sujeito })); };
const BASE = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol.";
const TRAD = {
  arcana: { itens: lerLista(1, 2), cor: "The background glass of every panel is predominantly deep blue and cyan." },
  divina: { itens: lerLista(3), cor: "The background glass of every panel is predominantly golden yellow, warm amber and white." },
  silvestre: { itens: lerLista(4), cor: "The background glass of every panel is predominantly emerald green with touches of brown." },
  sombria: { itens: lerLista(5), cor: "The background glass of every panel is predominantly deep purple and near black with crimson accents." },
};
const pExec = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, so2, se) => (e ? rej(new Error(se || so2 || e.message)) : res(so2))));
const fila = [];
const ids = so.includes("-") ? so.split(",") : null;
for (const [t, { itens, cor }] of Object.entries(TRAD)) { if (!ids && so && so !== t) continue; for (let i = 0; i * 16 < itens.length; i++) { if (ids && !ids.includes(`${t}-${String(i + 1).padStart(2, "0")}`)) continue; fila.push({ t, n: i + 1, itens: itens.slice(i * 16, i * 16 + 16), estilo: `${BASE} ${cor}` }); } }
async function lote({ t, n, itens, estilo }) {
  const dir = join(saida, `${t}-${String(n).padStart(2, "0")}`); mkdirSync(dir, { recursive: true });
  const subj = itens.map((x) => x.sujeito); while (subj.length < 16) subj.push("a plain simple round button");
  for (let tent = 1; tent <= 3; tent++) {
    const folha = join(dir, "folha.png");
    await pExec("node", [join(aqui, "gerar-folha.mjs"), folha, estilo, subj.join("|")]);
    const out = await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "cortar-paineis.ps1"), "-Src", folha, "-OutDir", dir, "-Prefix", "p"]);
    const m = out.match(/paineis:\s*(\d+)/);
    if (m && +m[1] === 16) {
      writeFileSync(join(dir, "nomes.json"), JSON.stringify(itens.map((x) => x.nome)));
      await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", itens.map((x) => x.nome).join("|"), "-Saida", join(dir, "prancha.png")]);
      return `${t}-${n}: ok (tentativa ${tent})`;
    }
    console.log(`${t}-${n}: ${m ? m[1] : "?"} painéis na tentativa ${tent}`);
  }
  return `${t}-${n}: FALHOU`;
}
const r = []; const w = async () => { while (fila.length) { const x = fila.shift(); try { r.push(await lote(x)); } catch (e) { r.push(`${x.t}-${x.n}: ERRO ${String(e.message).slice(0, 100)}`); } console.log(r.at(-1)); } };
await Promise.all(Array.from({ length: +conc }, w)); console.log("fim", r.length, "folhas");

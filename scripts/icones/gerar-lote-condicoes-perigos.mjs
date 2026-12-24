// Folhas 4x4 de runas de propriedades (estilo A: glifo brilhante em tablete de pedra), de condições (estilo C: pintura sombria em fundo preto, objeto centrado) e perigos (estilo A: xilogravura em pergaminho).
// Uso: node gerar-lote-condicoes-perigos.mjs <saidaDir> [concorrencia] [condicao-NN,perigo-NN]   Entrada: condicoes-perigos-sujeitos.txt
// Saída: <saidaDir>/<tipo>-NN/{p-01..16.png, prancha.png, nomes.json}
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, conc = "3", so = ""] = process.argv;
const ESTILO = {
  condicao: "Each icon is a dark moody hand-painted fantasy illustration of a single object, dramatic rim light, deep shadows, rich painterly texture, muted dark palette with a glowing sickly green or blood red highlight, like a grimoire plate. Each object is perfectly centered in its own cell with a wide even empty black margin on all sides. No text, no letters.",
  perigo: "Each icon is a hand-carved medieval woodcut engraving in dark black ink on a complete square sheet of aged cream parchment, bold carved lines, with exactly one single accent color per icon (acid green), rough grim look, completely different from stained glass. The subject is centered with even margin inside its parchment square. No text, no letters.",
  medieval: "Each icon is an authentic medieval heraldic manuscript illumination: flat opaque gouache colors, thick dark ink outlines, hand-drawn naive 13th century style, gold leaf highlights, no 3D rendering, no gradients, no shiny realism, a single subject centered with even margin on a plain black background. No text, no letters.",
  runa: "Each icon is a single magical rune glyph carved deep into a dark grey stone tile, the carved grooves glowing from within with the described colored light, angular strokes, abstract invented glyph, mystical, centered with even margin. No text, no words.",
};
const CORTE = { condicao: "cortar-condicoes.ps1", perigo: "cortar-paineis.ps1", runa: "cortar-paineis.ps1", medieval: "cortar-condicoes.ps1" };
const itens = {};
for (const l of readFileSync(join(aqui, "condicoes-perigos-sujeitos.txt"), "utf8").split(/\r?\n/)) { if (!l || l.startsWith("#")) continue; const [t, nome, suj] = l.split("|"); (itens[t] ??= []).push({ nome, sujeito: suj }); }
const ids = so ? so.split(",") : null, fila = [];
for (const [t, lista] of Object.entries(itens)) for (let i = 0; i * 16 < lista.length; i++) { const id = `${t}-${String(i + 1).padStart(2, "0")}`; if (!ids || ids.includes(id)) fila.push({ t, n: i + 1, itens: lista.slice(i * 16, i * 16 + 16) }); }
const pExec = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, o, se) => (e ? rej(new Error(se || o || e.message)) : res(o))));
async function lote({ t, n, itens: it }) {
  const dir = join(saida, `${t}-${String(n).padStart(2, "0")}`); mkdirSync(dir, { recursive: true });
  const subj = it.map((x) => x.sujeito); while (subj.length < 16) subj.push("a plain simple round button");
  for (let tent = 1; tent <= 3; tent++) {
    const folha = join(dir, "folha.png");
    await pExec("node", [join(aqui, "gerar-folha.mjs"), folha, ESTILO[t], subj.join("|")]);
    const out = await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, CORTE[t]), "-Src", folha, "-OutDir", dir, "-Prefix", "p", ...(t === "perigo" || t === "runa" ? ["-Saida", "256"] : [])]);
    const m = out.match(/paineis:\s*(\d+)/);
    if (m && +m[1] >= it.length && (t === "condicao" || +m[1] >= it.length)) {
      writeFileSync(join(dir, "nomes.json"), JSON.stringify(it.map((x) => x.nome)));
      await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", it.map((x) => x.nome).join("|"), "-Saida", join(dir, "prancha.png")]);
      return `${t}-${n}: ok (tentativa ${tent}, ${m[1]} peças)`;
    }
    console.log(`${t}-${n}: ${m ? m[1] : "?"} peças na tentativa ${tent}`);
  }
  return `${t}-${n}: FALHOU`;
}
const r = []; const w = async () => { while (fila.length) { const x = fila.shift(); try { r.push(await lote(x)); } catch (e) { r.push(`${x.t}-${x.n}: ERRO ${String(e.message).slice(0, 120)}`); } console.log(r.at(-1)); } };
await Promise.all(Array.from({ length: +conc }, w)); console.log("fim", r.length, "folhas");

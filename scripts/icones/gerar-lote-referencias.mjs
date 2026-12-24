// Painéis de vitral quadrados para referências (domínios, benefícios de equipe, habilidades incomuns), 16 por folha. O fundo de cada vitral segue o tema do desenho; a cor do tipo é só da moldura (CSS).
// Uso: node gerar-lote-referencias.mjs <saidaDir> [concorrencia] [tipo-NN,tipo-NN]   (tipo: dominio|equipe|incomum; vazio = todas as folhas)
// Entrada: referencias-sujeitos.txt (tipo|Nome|sujeito em inglês). Saída: <saidaDir>/<tipo>-NN/{p-01..16.png, prancha.png, nomes.json}
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, conc = "4", so = ""] = process.argv;
const BASE = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol. No text, no letters.";
// Cor do tipo = só da moldura (CSS). O fundo do vitral segue o tema de cada desenho.
const COR = { dominio: "The background glass of each panel uses whatever natural colors suit its own subject (earthy, green, blue, grey, red, etc.); different panels have different background colors.", equipe: "The background glass of each panel uses whatever natural colors suit its own subject (earthy, green, blue, grey, red, etc.); different panels have different background colors.", incomum: "The background glass of each panel uses whatever natural colors suit its own subject (earthy, green, blue, grey, red, etc.); different panels have different background colors." };
const itens = {};
for (const l of readFileSync(join(aqui, "referencias-sujeitos.txt"), "utf8").split(/\r?\n/)) { if (!l || l.startsWith("#")) continue; const [t, nome, suj] = l.split("|"); (itens[t] ??= []).push({ nome, sujeito: suj }); }
const ids = so ? so.split(",") : null, fila = [];
for (const [t, lista] of Object.entries(itens)) for (let i = 0; i * 16 < lista.length; i++) { const id = `${t}-${String(i + 1).padStart(2, "0")}`; if (!ids || ids.includes(id)) fila.push({ t, n: i + 1, itens: lista.slice(i * 16, i * 16 + 16), estilo: `${BASE} ${COR[t]}` }); }
const pExec = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, so2, se) => (e ? rej(new Error(se || so2 || e.message)) : res(so2))));
async function lote({ t, n, itens: it, estilo }) {
  const dir = join(saida, `${t}-${String(n).padStart(2, "0")}`); mkdirSync(dir, { recursive: true });
  const subj = it.map((x) => x.sujeito); while (subj.length < 16) subj.push("a plain simple round button");
  for (let tent = 1; tent <= 3; tent++) {
    const folha = join(dir, "folha.png");
    await pExec("node", [join(aqui, "gerar-folha.mjs"), folha, estilo, subj.join("|")]);
    const out = await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "cortar-paineis.ps1"), "-Src", folha, "-OutDir", dir, "-Prefix", "p"]);
    const m = out.match(/paineis:\s*(\d+)/);
    if (m && +m[1] === 16) {
      writeFileSync(join(dir, "nomes.json"), JSON.stringify(it.map((x) => x.nome)));
      await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", it.map((x) => x.nome).join("|"), "-Saida", join(dir, "prancha.png")]);
      return `${t}-${n}: ok (tentativa ${tent})`;
    }
    console.log(`${t}-${n}: ${m ? m[1] : "?"} painéis na tentativa ${tent}`);
  }
  return `${t}-${n}: FALHOU`;
}
const r = []; const w = async () => { while (fila.length) { const x = fila.shift(); try { r.push(await lote(x)); } catch (e) { r.push(`${x.t}-${x.n}: ERRO ${String(e.message).slice(0, 100)}`); } console.log(r.at(-1)); } };
await Promise.all(Array.from({ length: +conc }, w)); console.log("fim", r.length, "folhas");

// Refaz desenhos de equipamentos apontados na revisão. Uso: node refazer-equipamentos.mjs <lista.txt> <saidaDir> [conc]
// lista.txt: uma linha por desenho, "slug-da-familia|pedido em inglês". Saída: <saida>/lote-N/{p-01..16.png, nomes.json, prancha.png}.
// O estilo vem da variável ESTILO_ICONES (a mesma de gerar-lote.mjs).
import { execFile } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , lista, saida, conc = "4"] = process.argv;
const ESTILO = process.env.ESTILO_ICONES ?? "Fantasy adventuring gear, alchemy supplies and tools, realistic painterly dark fantasy, muted rich colors, worn materials, subtle rim light on edges. Each object is a single clear item, no text, no letters.";
const L = readFileSync(lista, "utf8").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map((l) => { const i = l.indexOf("|"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
const pExec = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, so, se) => (e ? rej(new Error(se || so || e.message)) : res(so))));
const fila = []; for (let i = 0; i * 16 < L.length; i++) fila.push({ n: i + 1, it: L.slice(i * 16, i * 16 + 16) });
async function lote({ n, it }) {
  const dir = join(saida, `lote-${n}`); mkdirSync(dir, { recursive: true });
  const prompts = it.map((x) => x[1]); while (prompts.length < 16) prompts.push("a plain simple wooden button");
  for (let t = 1; t <= 3; t++) {
    const folha = join(dir, "folha.png");
    await pExec("node", [join(aqui, "gerar-folha.mjs"), folha, ESTILO, prompts.join("|")]);
    const out = await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "fatiar-folha.ps1"), "-SrcPath", folha, "-OutDir", dir, "-Prefix", "p", "-Lo", "9", "-Hi", "30"]);
    const m = out.match(/encontrados:\s*(\d+)/);
    if (m && +m[1] === 16) {
      writeFileSync(join(dir, "nomes.json"), JSON.stringify(it.map((x) => x[0])));
      await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", it.map((x) => x[0]).join("|"), "-Saida", join(dir, "prancha.png")]);
      return `lote ${n} ok (tentativa ${t})`;
    }
    console.log(`lote ${n}: ${m ? m[1] : "?"} objetos, tentativa ${t}`);
  }
  return `lote ${n} FALHOU`;
}
const res = []; const w = async () => { while (fila.length) { const x = fila.shift(); try { res.push(await lote(x)); } catch (e) { res.push(`lote ${x.n} ERRO ${String(e.message).slice(0, 120)}`); } console.log(res.at(-1)); } };
await Promise.all(Array.from({ length: +conc }, w)); console.log("fim");

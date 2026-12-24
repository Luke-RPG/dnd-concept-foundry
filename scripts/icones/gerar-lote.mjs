// Gera folhas de 16 acessórios, fatia e monta pranchas rotuladas para conferência.
// Uso: node gerar-lote.mjs <familias.json> <saidaDir> <de> <ate> [simultaneos=4]
// Cada lote N usa os itens [16*(N-1), 16*N) da lista; saída: <saidaDir>/lote-NN/{lote-NN-01..16.png, prancha.png, nomes.json}
import { execFileSync, execFile } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , lista, saida, de, ate, conc = "4"] = process.argv;
const fam = JSON.parse(readFileSync(lista, "utf8"));
const ESTILO = process.env.ESTILO_ICONES ?? "Fantasy magic items, aged metal, gemstones and worn leather, muted rich colors, painterly dark fantasy, subtle rim light on edges.";
const pExec = (cmd, args) => new Promise((res, rej) => execFile(cmd, args, { maxBuffer: 1 << 24 }, (e, so, se) => (e ? rej(new Error(se || so || e.message)) : res(so))));

async function lote(n) {
  const nn = String(n).padStart(2, "0"), dir = join(saida, `lote-${nn}`); mkdirSync(dir, { recursive: true });
  const itens = fam.slice((n - 1) * 16, n * 16); if (!itens.length) return `lote ${nn}: vazio`;
  const prompts = itens.map((x) => x.prompt); while (prompts.length < 16) prompts.push("a plain simple wooden button");
  for (let t = 1; t <= 3; t++) {
    const folha = join(dir, "folha.png");
    await pExec("node", [join(aqui, "gerar-folha.mjs"), folha, ESTILO, prompts.join("|")]);
    const out = await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "fatiar-folha.ps1"), "-SrcPath", folha, "-OutDir", dir, "-Prefix", `lote-${nn}`, "-Lo", "9", "-Hi", "30"]);
    const m = out.match(/encontrados:\s*(\d+)/);
    if (m && +m[1] === 16) {
      writeFileSync(join(dir, "nomes.json"), JSON.stringify(itens.map((x) => x.slug)));
      await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", `lote-${nn}`, "-Nomes", itens.map((x) => x.nome).join("|"), "-Saida", join(dir, "prancha.png")]);
      return `lote ${nn}: ok (tentativa ${t})`;
    }
    console.log(`lote ${nn}: ${m ? m[1] : "?"} objetos na tentativa ${t}, repetindo`);
  }
  return `lote ${nn}: FALHOU (contagem)`;
}
const fila = []; for (let n = +de; n <= +ate; n++) fila.push(n);
const resultados = []; const worker = async () => { while (fila.length) { const n = fila.shift(); try { resultados.push(await lote(n)); } catch (e) { resultados.push(`lote ${n}: ERRO ${String(e.message).slice(0, 120)}`); } console.log(resultados.at(-1)); } };
await Promise.all(Array.from({ length: +conc }, worker));
console.log("fim", resultados.length);

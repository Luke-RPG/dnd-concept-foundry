// Junta os painéis aprovados de domínios/benefícios de equipe/habilidades incomuns em PNGs (fora do Git) e ACRESCENTA a seção "referencias" do mapa.json (não apaga as entradas de condições e perigos).
// Uso: node montar-referencias.mjs <pastaDosLotes> <pastaBaseDosRefeitos> <saidaPNG>
// referencias-correcoes.json: { slots: { "equipe-02": { "4": 5 } }  (slot -> imagem da folha), extras: { slug: "caminho relativo à pasta base dos refeitos" } }
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , lotes, base, saida] = process.argv;
const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const corr = JSON.parse(readFileSync(join(aqui, "referencias-correcoes.json"), "utf8"));
const pad = (n) => String(n).padStart(2, "0");
mkdirSync(saida, { recursive: true });
const mapa = {};
for (const pasta of readdirSync(lotes).filter((d) => /^(dominio|equipe|incomum)-\d+$/.test(d)).sort()) {
  const nomes = JSON.parse(readFileSync(join(lotes, pasta, "nomes.json"), "utf8"));
  nomes.forEach((nome, i) => {
    const s = slug(nome), img = corr.slots?.[pasta]?.[i + 1] ?? i + 1;
    const origem = corr.extras?.[s] ? join(base, corr.extras[s]) : join(lotes, pasta, `p-${pad(img)}.png`);
    if (!existsSync(origem)) throw new Error(`falta ${origem} (${nome})`);
    copyFileSync(origem, join(saida, `${s}.png`)); mapa[s] = s;
  });
}
const mp = "assets/icones/mapa.json"; const m = JSON.parse(readFileSync(mp, "utf8"));
m.referencias = Object.fromEntries(Object.entries({ ...m.referencias, ...mapa }).sort());   // junta, não apaga: condições e perigos (montar-condicoes-perigos.mjs) ficam
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n"); console.log(Object.keys(mapa).length, "referências no mapa");

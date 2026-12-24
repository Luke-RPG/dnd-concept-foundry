// Gera 1 folha 4x4 de ícones sem moldura pelo fal.ai (Flux 3 Klein) e salva em disco.
// Uso: node gerar-folha.mjs <saida.png> "<estilo>" "item1|item2|...|item16"
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

function chave() {
  if (process.env.FAL_KEY) return process.env.FAL_KEY;
  // o app pode ter sido aberto antes da variável existir: lê direto do perfil do usuário (Windows)
  const out = execSync('reg query HKCU\\Environment /v FAL_KEY', { encoding: "utf8" });
  const m = out.match(/FAL_KEY\s+REG_\w+\s+(\S+)/);
  if (!m) throw new Error("FAL_KEY não encontrada");
  return m[1];
}
const [, , saida, estilo, lista] = process.argv;
const itens = lista.split("|");
if (itens.length !== 16) throw new Error(`esperava 16 itens, recebi ${itens.length}`);
const nomes = itens.map((t, i) => `${i + 1}. ${t}`).join("; ");
const prompt = `Sheet of 16 game inventory icons in a strict 4x4 grid on a plain flat solid pure black background, no frames, no borders, no boxes, no grid lines. Row by row, left to right: ${nomes}. Each object isolated, centered, fully inside its cell with generous black margin, bold readable silhouette. ${estilo} Consistent style across all 16, no text, no numbers, no letters.`;
const body = { prompt, image_size: { width: 1024, height: 1024 }, num_images: 1, enable_prompt_expansion: false };
const r = await fetch("https://fal.run/blackforestlabs/flux-3/klein/text-to-image", {
  method: "POST", headers: { Authorization: `Key ${chave()}`, "Content-Type": "application/json" }, body: JSON.stringify(body),
});
if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
const j = await r.json();
const img = await fetch(j.images[0].url);
writeFileSync(saida, Buffer.from(await img.arrayBuffer()));
console.log("ok", saida, "seed", j.seed, "prompt usado:", (j.prompt ?? "").slice(0, 120));

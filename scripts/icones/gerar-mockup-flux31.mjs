// Gera UM mockup de ficha com Flux 3.1 (fal.ai). Uso: node gerar-mockup-flux31.mjs <saida.png> <arquivo-prompt.txt> [aspect=3:2] [resolucao=2k] [n=1]
// A chave vem só da variável de ambiente FAL_KEY (ou do registro do usuário); nunca é impressa.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
function chave() {
  if (process.env.FAL_KEY) return process.env.FAL_KEY;
  const out = execSync("reg query HKCU\\Environment /v FAL_KEY", { encoding: "utf8" });
  const m = out.match(/FAL_KEY\s+REG_\w+\s+(\S+)/);
  if (!m) throw new Error("FAL_KEY não encontrada");
  return m[1];
}
const [, , saida, arqPrompt, aspect = "3:2", resolution = "2k", n = "1"] = process.argv;
const prompt = readFileSync(arqPrompt, "utf8").trim();
const r = await fetch("https://fal.run/blackforestlabs/flux-3.1/text-to-image", {
  method: "POST", headers: { Authorization: `Key ${chave()}`, "Content-Type": "application/json" },
  body: JSON.stringify({ prompt, aspect_ratio: aspect, resolution, output_format: "png", enable_prompt_expansion: false, num_images: Number(n) }),
});
if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 400)}`);
const j = await r.json();
for (let i = 0; i < j.images.length; i++) {
  const img = await fetch(j.images[i].url);
  const f = j.images.length === 1 ? saida : saida.replace(/\.png$/, `-${i + 1}.png`);
  writeFileSync(f, Buffer.from(await img.arrayBuffer()));
  console.log("gravado", f, j.images[i].width + "x" + j.images[i].height);
}

// Gera N imagens grandes (1024) de UM desenho pelo fal.ai (Flux 3 Klein). Uso: node gerar-unica.mjs <prefixo> <n> "<prompt>"
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
function chave() {
  if (process.env.FAL_KEY) return process.env.FAL_KEY;
  const out = execSync("reg query HKCU\\Environment /v FAL_KEY", { encoding: "utf8" });
  const m = out.match(/FAL_KEY\s+REG_\w+\s+(\S+)/);
  if (!m) throw new Error("FAL_KEY não encontrada");
  return m[1];
}
const [, , prefixo, n, prompt] = process.argv;
const r = await fetch("https://fal.run/blackforestlabs/flux-3/klein/text-to-image", {
  method: "POST", headers: { Authorization: `Key ${chave()}`, "Content-Type": "application/json" },
  body: JSON.stringify({ prompt, image_size: { width: 1024, height: 1024 }, num_images: Number(n), enable_prompt_expansion: false }),
});
if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
const j = await r.json();
for (let i = 0; i < j.images.length; i++) {
  const img = await fetch(j.images[i].url);
  writeFileSync(`${prefixo}-${i + 1}.png`, Buffer.from(await img.arrayBuffer()));
}
console.log("ok", j.images.length);

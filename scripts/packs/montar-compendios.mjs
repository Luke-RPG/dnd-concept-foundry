// Monta os compêndios do sistema (packs/catalogo e packs/invocacoes) a partir da exportação ENXUTA do mundo de laboratório.
//   node scripts/packs/montar-compendios.mjs [pastaDaExportacao]     (padrão: .local/packs-src)
// A exportação (folders.json, items.json, actors.json) vem do Foundry aberto (ver docs/COMPENDIOS.md) e fica fora do Git (.local/): ela traz o texto dos livros.
// Cada documento já vem sem os campos iguais ao padrão do modelo; o Foundry preenche o que falta ao abrir (provado com os 4.280 itens e as 46 invocações).
// Ferramenta oficial do Foundry (só para montar, não vai no pacote): npm install --prefix .local/ferramentas @foundryvtt/foundryvtt-cli@3.0.5
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const origem = path.resolve(process.argv[2] ?? path.join(raiz, ".local/packs-src"));
const temp = path.join(raiz, ".local/packs-tmp");
const destino = path.join(raiz, "packs");
const requerer = createRequire(path.join(raiz, ".local/ferramentas/package.json"));
let compilePack;
try { ({ compilePack } = await import(pathToFileURL(requerer.resolve("@foundryvtt/foundryvtt-cli")).href)); }
catch { console.error("Falta a ferramenta: npm install --prefix .local/ferramentas @foundryvtt/foundryvtt-cli@3.0.5"); process.exit(1); }

const ler = (n) => JSON.parse(fs.readFileSync(path.join(origem, n), "utf8"));
const pastas = ler("folders.json"), itens = ler("items.json"), atores = ler("actors.json");
const idsPasta = new Set(pastas.map(p => p._id));
const falta = [...itens, ...atores].filter(d => d.folder && !idsPasta.has(d.folder));
if (falta.length) { console.error(`${falta.length} documento(s) apontam para pasta que não existe: ${falta.slice(0, 3).map(d => d.name).join(", ")}`); process.exit(1); }
const comEfeitos = itens.filter(i => (i.effects ?? []).length).length;
if (comEfeitos) { console.error(`${comEfeitos} item(ns) com efeitos ativos: o montador ainda não grava efeitos embutidos.`); process.exit(1); }

fs.rmSync(temp, { recursive: true, force: true });
const grupos = {
  catalogo: { tipoPasta: "Item", docs: itens.map(d => ({ ...d, _key: `!items!${d._id}` })) },
  invocacoes: { tipoPasta: "Actor", docs: atores.map(a => ({ ...a, _key: `!actors!${a._id}`, items: (a.items ?? []).map(i => ({ ...i, _key: `!actors.items!${a._id}.${i._id}` })) })) }
};
fs.rmSync(destino, { recursive: true, force: true });
for (const [nome, g] of Object.entries(grupos)) {
  const dir = path.join(temp, nome); fs.mkdirSync(dir, { recursive: true });
  const minhasPastas = pastas.filter(p => p.type === g.tipoPasta).map(p => ({ ...p, _key: `!folders!${p._id}` }));
  for (const d of [...minhasPastas, ...g.docs]) fs.writeFileSync(path.join(dir, d._key.replace(/[^a-zA-Z0-9]+/g, "_") + ".json"), JSON.stringify(d));
  fs.mkdirSync(destino, { recursive: true });
  await compilePack(dir, path.join(destino, nome), {});
  console.log(`${nome}: ${g.docs.length} documentos, ${minhasPastas.length} pastas`);
}
fs.rmSync(temp, { recursive: true, force: true });
const tamanho = (d) => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).reduce((s, e) => s + fs.statSync(path.join(e.parentPath, e.name)).size, 0);
console.log(`packs/: ${(tamanho(destino) / 1048576).toFixed(2)} MB`);

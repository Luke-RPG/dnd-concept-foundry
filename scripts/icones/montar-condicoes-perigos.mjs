// Junta os desenhos aprovados de condições, perigos e runas (propriedades) em PNGs (fora do Git) e ACRESCENTA ao mapa.json (seções "referencias" e "referenciasEtiqueta").
// Uso: node montar-condicoes-perigos.mjs <pastaDosLotes> <pastaBaseDosRefeitos> <saidaPNG>
// condicoes-perigos-correcoes.json: { genericos: {"background": "caminho"} (uma imagem para todos do tipo), slots: {"condicao-02": {"11": 10}}, extras: {slug: "caminho relativo à base"}, apelidos: {"nome do desenho": "nome do item no mundo"} }
// condicoes-perigos-series.json: séries que dividem 1 desenho e levam o numeral na plaquinha (Exausto I–VI, Medo I–IV, Trauma I–III).
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , lotes, base, saida] = process.argv;
const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const corr = JSON.parse(readFileSync(join(aqui, "condicoes-perigos-correcoes.json"), "utf8"));
const series = JSON.parse(readFileSync(join(aqui, "condicoes-perigos-series.json"), "utf8")).series;
const pad = (n) => String(n).padStart(2, "0");
mkdirSync(saida, { recursive: true });
const desenhos = {};
for (const pasta of readdirSync(lotes).filter((d) => /^(condicao|perigo|runa)-\d+$/.test(d)).sort()) {
  const nomes = JSON.parse(readFileSync(join(lotes, pasta, "nomes.json"), "utf8"));
  nomes.forEach((nome, i) => {
    const s = slug(nome), img = corr.slots?.[pasta]?.[i + 1] ?? i + 1;
    const origem = corr.extras?.[s] ? join(base, corr.extras[s]) : join(lotes, pasta, `p-${pad(img)}.png`);
    if (!existsSync(origem)) throw new Error(`falta ${origem} (${nome})`);
    copyFileSync(origem, join(saida, `${s}.png`)); desenhos[s] = s;
    const apelido = corr.apelidos?.[nome.toLowerCase()]; if (apelido) desenhos[slug(apelido)] = s;
  });
}
const genericos = {};
for (const [tipo, rel] of Object.entries(corr.genericos ?? {})) { const nome = slug(rel.split("/").pop().replace(/\.png$/, "").replace(/-livro$/, "")); const origem = join(base, rel); if (!existsSync(origem)) throw new Error("falta " + origem); copyFileSync(origem, join(saida, nome + ".png")); desenhos[nome] = nome; genericos[tipo] = nome; }
const mp = "assets/icones/mapa.json"; const m = JSON.parse(readFileSync(mp, "utf8"));
const etiquetas = {};
for (const [nome, [desenho, num]] of Object.entries(series)) { if (!desenhos[slug(desenho)]) throw new Error("série sem desenho: " + desenho); desenhos[slug(nome)] = slug(desenho); etiquetas[slug(nome)] = num; }
m.referencias = Object.fromEntries(Object.entries({ ...m.referencias, ...desenhos }).sort());
const livres = Object.fromEntries(Object.keys(m.referenciasLivres ?? {}).map((s) => [s, m.referenciasEtiqueta?.[s]]).filter(([, v]) => v));   // rótulos de tendências/posições (montar-referencias-livres.mjs) sobrevivem
m.referenciasEtiqueta = Object.fromEntries(Object.entries({ ...etiquetas, ...livres }).sort());
if (Object.keys(genericos).length) m.referenciasGenericas = { ...(m.referenciasGenericas ?? {}), ...genericos };   // um desenho para todos os itens do tipo (ex.: antecedente)
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n"); console.log(Object.keys(desenhos).length, "entradas novas,", Object.keys(m.referencias).length, "no total,", Object.keys(etiquetas).length, "com numeral");

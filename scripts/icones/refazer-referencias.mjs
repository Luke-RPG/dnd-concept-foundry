// Refaz painéis ruins de referências. Uso: node refazer-referencias.mjs <saidaDir> <lista.txt "slug|sujeito"> (cada item entra 16/nº-de-itens vezes: a, b, c… para escolher; use 2 a 4 itens)
// Saída: <saidaDir>/<slug>-a.png, <slug>-b.png…
import { execFile } from "node:child_process";
import { mkdirSync, copyFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, lista, tipo = "vitral"] = process.argv;   // tipo: vitral (padrão) | condicao (estilo C, fundo preto) | perigo (xilogravura) | runa (glifo em tablete de pedra) | livro (miniatura de manuscrito, fundo preto) mkdirSync(saida, { recursive: true });
const ESTILOS = {
  medieval: "Each icon is an authentic medieval heraldic manuscript illumination: flat opaque gouache colors, thick dark ink outlines, hand-drawn naive 13th century style, gold leaf highlights, no 3D rendering, no gradients, no shiny realism, a single subject centered with even margin on a plain black background. No text, no letters.",
  livro: "Each icon is a medieval illuminated manuscript miniature with gold leaf accents, rich flat colors and fine ink outlines, a single subject centered with even margin on a plain dark background. No text, no letters.",
  runa: "Each icon is a single magical rune glyph carved deep into a dark grey stone tile, the carved grooves glowing from within with the described colored light, angular strokes, abstract invented glyph, mystical, centered with even margin. No text, no words.",
  condicao: "Each icon is a dark moody hand-painted fantasy illustration of a single object, dramatic rim light, deep shadows, rich painterly texture, muted dark palette with a glowing sickly green or blood red highlight, like a grimoire plate. Each object is perfectly centered in its own cell with a wide even empty black margin on all sides. No text, no letters.",
  perigo: "Each icon is a hand-carved medieval woodcut engraving in dark black ink on a complete square sheet of aged cream parchment, bold carved lines, with exactly one single accent color per icon (acid green), rough grim look, completely different from stained glass. The subject is centered with even margin inside its parchment square. No text, no letters.",
};
const CORTE = { vitral: "cortar-paineis.ps1", condicao: "cortar-condicoes.ps1", perigo: "cortar-paineis.ps1", livro: "cortar-condicoes.ps1", medieval: "cortar-condicoes.ps1", runa: "cortar-paineis.ps1" };
const BASE0 = "Each icon is a complete square stained glass panel with rounded corners, whole panel filled with many small colored glass pieces, thick black lead lines, flat vector style, vivid saturated jewel colors, thick dark grey outline, one clear centered symbol, no letters, no words, no writing. The full panel with its thick dark grey outline must be completely visible with margin around it, nothing cut off. Each background uses natural colors that suit its own subject, and every panel is clearly made of stained glass pieces.";
const ex = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, o, se) => (e ? rej(new Error(se || o || e.message)) : res(o))));
const itens = readFileSync(lista, "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("|"));
const subj = []; const rot = [];
const REPS = Math.floor(16 / Math.max(itens.length, 1)), LET = "abcdefgh";   // cada item entra várias vezes (16 / nº de itens) para escolher
for (const [slug, s] of itens) for (let r = 0; r < REPS; r++) { subj.push(s); rot.push(`${slug}-${LET[r]}`); }
while (subj.length < 16) subj.push("a plain simple round button");
const dir = join(saida, "_folha"); mkdirSync(dir, { recursive: true });
for (let tent = 1; tent <= 3; tent++) {
  await ex("node", [join(aqui, "gerar-folha.mjs"), join(dir, "folha.png"), ESTILOS[tipo] ?? BASE0, subj.join("|")]);
  const out = await ex("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, CORTE[tipo]), "-Src", join(dir, "folha.png"), "-OutDir", dir, "-Prefix", "p", ...(tipo === "perigo" || tipo === "runa" ? ["-Saida", "256"] : [])]);
  const m = out.match(/paineis:\s*(\d+)/);
  if (m && +m[1] === 16) { rot.forEach((r, i) => copyFileSync(join(dir, `p-${String(i + 1).padStart(2, "0")}.png`), join(saida, `${r}.png`))); await ex("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", rot.join("|"), "-Saida", join(saida, "prancha.png")]); console.log("ok", tent); break; }
  console.log("painéis", m?.[1], "tentativa", tent);
}

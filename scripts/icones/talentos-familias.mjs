// Agrupa os talentos em famílias (mesmo desenho; a etiqueta do degrau — Aprimorado, Maior, II... — é desenhada pelo código).
// Exporta: slug, degrau(nome) -> {radical, etiqueta}, carregar() -> {familias:[{radical,sujeito,membros:[nome]}], porNome}
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
export const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const PALAVRAS = /\s+(Aprimorad[oa]|Maior|Menor|Superior|Suprem[oa]|Melhorad[oa])$/;
const ROMANO = /\s+(I{1,3}|IV|V|VI{0,3}|IX|X)$/;
const CIRCULO = /\s*\((\d+)° círculo\)$/;
export function degrau(nome) {
  let m;
  if ((m = nome.match(CIRCULO))) return { radical: nome.replace(CIRCULO, ""), etiqueta: m[1] };
  if ((m = nome.match(ROMANO))) return { radical: nome.replace(ROMANO, ""), etiqueta: m[1] };
  if ((m = nome.match(PALAVRAS))) return { radical: nome.replace(PALAVRAS, ""), etiqueta: m[1] };
  return { radical: nome, etiqueta: "" };
}
export function carregar() {
  const suj = new Map();
  for (let k = 1; k <= 6; k++) for (const l of readFileSync(join(aqui, `talentos-sujeitos-${k}.txt`), "utf8").split(/\r?\n/)) { const i = l.indexOf("|"); if (i > 0) suj.set(l.slice(0, i), l.slice(i + 1)); }
  const nomes = [...suj.keys()];
  const porRadical = new Map();
  for (const n of nomes) { const { radical } = degrau(n); (porRadical.get(radical) ?? porRadical.set(radical, []).get(radical)).push(n); }
  const familias = []; const porNome = {};
  for (const [radical, membros] of porRadical) {
    const agrupa = membros.length > 1 || membros.some((n) => degrau(n).etiqueta === "") ;
    if (membros.length === 1 && degrau(membros[0]).etiqueta !== "") {   // sufixo sem família (ex.: "Dádiva Maior" sozinho): tratar como talento comum
      familias.push({ radical: membros[0], sujeito: suj.get(membros[0]), membros }); porNome[membros[0]] = { familia: slug(membros[0]), etiqueta: "" }; continue;
    }
    const base = membros.find((n) => degrau(n).etiqueta === "") ?? membros[0];
    familias.push({ radical, sujeito: suj.get(base), membros });
    for (const n of membros) porNome[n] = { familia: slug(radical), etiqueta: degrau(n).etiqueta };
  }
  return { familias, porNome, total: nomes.length };
}
if (process.argv[1]?.endsWith("talentos-familias.mjs")) {
  const { familias, total } = carregar();
  console.log(total, "talentos ->", familias.length, "desenhos;", familias.filter((f) => f.membros.length > 1).length, "famílias com degraus");
  for (const f of familias.filter((f) => f.membros.length > 1).slice(0, 25)) console.log(f.radical, "<-", f.membros.join(" / "));
  const sl = new Map(); for (const f of familias) { const s = slug(f.radical); sl.set(s, (sl.get(s) ?? 0) + 1); } console.log("colisões de slug:", [...sl].filter(([, c]) => c > 1));
}

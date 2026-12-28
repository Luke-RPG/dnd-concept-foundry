/**
 * ADR-086 — Aprimoramentos de armas, armaduras e escudos (puro, sem Foundry): nome composto, valor, raridade e a automação das propriedades.
 * Livro dos Itens Mágicos: «Refinação +1 á +5» soma ao ataque e ao dano da arma (e à CA de armadura/escudo); propriedades somam-se umas às outras;
 * minérios não tornam o item mágico; raridade pelo valor: incomum 101–5.000 PO, raro 5.001–20.000, muito raro 20.001–60.000, lendário 60.001+.
 */
import { PROP_BY_ID, TIER_WORD, type PropDef, type UpgradeTarget } from "../../data/upgrade-catalog.js";
import { PROP_PRICE_PO, REFINEMENT_PRICE_PO } from "../../data/upgrade-prices.js";

export type Rarity = "" | "uncommon" | "rare" | "veryRare" | "legendary";
/** Entrada gravada no item: «id» ou «id:parâmetro». */
export const splitEntry = (entry: string): { id: string; param: string } => { const i = entry.indexOf(":"); return i < 0 ? { id: entry, param: "" } : { id: entry.slice(0, i), param: entry.slice(i + 1) }; };
export const slug = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** «15.000 PO» → 15000; só aceita PO (outras moedas: null = valor não calculável). */
export function parsePo(text: string): number | null {
  const m = /^\s*(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d{1,2}))?\s*PO\s*$/i.exec(text ?? ""); if (!m) return null;
  return Number(m[1]!.replace(/\./g, "")) + (m[2] ? Number("0." + m[2]) : 0);
}
export function formatPo(n: number): string { const r = Math.round(n * 100) / 100; const [i, d] = String(r).split("."); return `${i!.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}${d ? "," + d : ""} PO`; }
export function rarityFor(totalPo: number | null, magic: boolean): Rarity {
  if (!magic) return ""; if (totalPo === null) return "uncommon";
  return totalPo > 60000 ? "legendary" : totalPo > 20000 ? "veryRare" : totalPo > 5000 ? "rare" : "uncommon";
}
export const refinementPrice = (target: UpgradeTarget, n: number): number | null => n >= 1 && n <= 5 ? REFINEMENT_PRICE_PO[target][n - 1] ?? null : n === 0 ? 0 : null;

export interface UpgradeInput {
  readonly target: UpgradeTarget; readonly baseName: string; readonly enhancement: number; readonly material: string; /** 1.1.0: obra-prima separada do minério */ readonly masterwork?: boolean;
  readonly properties: readonly string[];
  /** nomes dos itens do mundo (pastas de propriedades), por id normalizado; sem item = usa o id */
  readonly propNames: ReadonlyMap<string, string>;
}
const MAT_PLAIN = /^obra-prima/i;
/** 1.1.0: obra-prima é um campo próprio (pode vir junto com um minério). Itens antigos guardavam «Obra-prima» no campo do minério: aqui os dois são separados. */
export function splitMaterial(material: string, masterwork: boolean): { masterwork: boolean; mineral: string } {
  const m = material.trim(); return MAT_PLAIN.test(m) ? { masterwork: true, mineral: "" } : { masterwork, mineral: m };
}
/** «Espada Longa Obra-prima Flamejante Afiada +2» (padrão do livro: «Arco Longo Flamejante +5»). Apelido vence tudo. */
export function composeName(i: UpgradeInput): string {
  const parts: string[] = [i.baseName.trim()];
  const sm = splitMaterial(i.material, i.masterwork ?? false), mat = sm.mineral.replace(/\s*\((armas|armaduras e escudos)\)\s*$/i, "").trim();
  if (sm.masterwork) parts.push("Obra-prima");
  if (mat) parts.push(`de ${mat}`);
  const chosen = new Map<string, string>();   // por grupo de degraus, fica o mais alto
  const seen: string[] = [];
  for (const e of i.properties) {
    const { id, param } = splitEntry(e), def = PROP_BY_ID.get(id);
    if (def?.tier) { const cur = chosen.get(def.tier.group), curRank = cur ? PROP_BY_ID.get(splitEntry(cur).id)?.tier?.rank ?? 0 : 0; if (def.tier.rank > curRank) chosen.set(def.tier.group, e); continue; }
    seen.push(e); void param;
  }
  const ordered = [...seen, ...chosen.values()];
  for (const e of ordered) parts.push(propLabel(e, i.propNames));
  if (i.enhancement > 0) parts.push(`+${i.enhancement}`);
  return parts.join(" ");
}
/** Nome de uma propriedade com o parâmetro («Resistência a Energia Maior (Fogo)», «Ruína (morto-vivo)»). */
export function propLabel(entry: string, names: ReadonlyMap<string, string>): string {
  const { id, param } = splitEntry(entry), def = PROP_BY_ID.get(id), base = names.get(id) ?? id.replace(/-/g, " ").replace(/^\w/, c => c.toUpperCase());
  if (!def?.param || !param) return base;
  if (id === "resistencia-a-energia") { const [el, n] = param.split(":"); const o = def.param.options?.find(x => x.id === param); return `${base} ${TIER_WORD[n ?? ""] ?? ""} (${o?.label.replace(/\s\d+$/, "") ?? el})`.replace("  ", " "); }
  if (id === "ruina") return `${base} (${names.get("subtipo:" + param) ?? param})`;
  if (id === "fortificacao") return `${base} ${{ "25": "Leve", "75": "Moderada", "90": "Pesada" }[param] ?? param}`;   // a porcentagem fica só na lista de escolha
  if (id === "resistencia-a-magia") return `${base} (${def.param.options?.find(x => x.id === param)?.label ?? param})`;
  return `${base} (${param})`;
}

/** Preço (PO) de uma propriedade pelas tabelas do livro; null = fora da tabela (usa o preço do item do mundo, se houver). */
export function propPricePo(target: UpgradeTarget, entry: string): number | null {
  const { id, param } = splitEntry(entry), t = PROP_PRICE_PO[target];
  const keys = [param ? `${id}:${param}` : "", id === "resistencia-a-energia" ? `${id}:${param.split(":")[1] ?? ""}` : "", id];
  for (const k of keys) if (k && k in t) return t[k]!;
  return null;
}
/** Propriedades que cobram preço: de cada família de degraus (Impactante Menor/Maior/Superior) só o degrau mais alto (cada degrau da tabela é o preço do produto inteiro). */
export function billable(entries: readonly string[]): string[] {
  const top = new Map<string, number>();
  for (const e of entries) { const t = PROP_BY_ID.get(splitEntry(e).id)?.tier; if (t) top.set(t.group, Math.max(top.get(t.group) ?? 0, t.rank)); }
  return entries.filter(e => { const t = PROP_BY_ID.get(splitEntry(e).id)?.tier; return !t || top.get(t.group) === t.rank; });
}
export interface PriceParts { readonly label: string; readonly po: number | null }
export interface PriceInput {
  readonly basePo: number | null;
  /** o que o item já tinha ao ser aprimorado pela primeira vez (já incluso no valor base) */
  readonly baseEnhancement: number; readonly baseMaterial: string; readonly baseMasterwork?: boolean; readonly masterwork?: boolean;
  readonly target: UpgradeTarget; readonly enhancement: number; readonly material: string; readonly mineralPo: ((name: string) => number | null);
  readonly properties: readonly { readonly entry: string; readonly po: number | null }[];
}
export interface PriceResult { readonly totalPo: number | null; readonly pending: readonly string[]; readonly parts: readonly PriceParts[] }
export function priceOf(p: PriceInput): PriceResult {
  const pending: string[] = [], parts: PriceParts[] = [{ label: "Item base", po: p.basePo }]; let total = p.basePo ?? 0;
  if (p.basePo === null) pending.push("Item base");
  if (p.enhancement !== p.baseEnhancement) {
    const now = refinementPrice(p.target, p.enhancement), was = refinementPrice(p.target, p.baseEnhancement), label = `Refinação +${p.enhancement}`;
    if (now === null || was === null) { pending.push(label); parts.push({ label, po: null }); } else { parts.push({ label, po: now - was }); total += now - was; }
  }
  const cur = splitMaterial(p.material, p.masterwork ?? false), was = splitMaterial(p.baseMaterial, p.baseMasterwork ?? false);
  if (cur.masterwork !== was.masterwork) {   // obra-prima: preço próprio, independente do minério
    const v = p.mineralPo("Obra-prima");
    if (v === null) { pending.push("Obra-prima"); parts.push({ label: "Obra-prima", po: null }); } else if (cur.masterwork) { parts.push({ label: "Obra-prima", po: v }); total += v; } else { parts.push({ label: "sem Obra-prima", po: -v }); total -= v; }
  }
  if (cur.mineral !== was.mineral) {
    if (was.mineral) { const old = p.mineralPo(was.mineral); if (old !== null) { parts.push({ label: `sem ${was.mineral}`, po: -old }); total -= old; } }
    if (cur.mineral) { const v = p.mineralPo(cur.mineral); if (v === null) { pending.push(cur.mineral); parts.push({ label: cur.mineral, po: null }); } else { parts.push({ label: cur.mineral, po: v }); total += v; } }
  }
  for (const pr of p.properties) { if (pr.po === null) { pending.push(pr.entry); parts.push({ label: pr.entry, po: null }); } else { parts.push({ label: pr.entry, po: pr.po }); total += pr.po; } }
  return { totalPo: total, pending, parts };
}

/** Automação das propriedades que o sistema sabe aplicar. */
export interface UpgradeAuto { readonly rules: readonly string[]; readonly effects: readonly string[]; readonly extraDice: number; readonly manual: readonly string[]; readonly notes: readonly string[] }
const ELEM_DMG: Readonly<Record<string, string>> = { congelante: "frio", flamejante: "fogo", trovejante: "eletrico", malevola: "necrotico" };
/** `weaponType`: tipo de dano da arma (a Ruína causa o dano do tipo da arma). */
export function autoOf(i: { target: UpgradeTarget; enhancement: number; properties: readonly string[]; weaponType?: string }): UpgradeAuto {
  const rules: string[] = [], effects: string[] = [], manual: string[] = [], notes: string[] = []; let extraDice = 0;
  if (i.target === "weapon" && i.enhancement > 0) rules.push(`ataque +${i.enhancement}`, `dano +${i.enhancement}`);
  for (const e of i.properties) {
    const { id, param } = splitEntry(e), def: PropDef | undefined = PROP_BY_ID.get(id);
    if (!def) { manual.push(e); continue; }
    switch (id) {
      case "afiada": rules.push("margem 1"); break;
      case "comandante": if (i.enhancement > 0) rules.push(`dados ${i.enhancement}d4`); break;
      case "congelante": case "flamejante": case "trovejante": case "malevola": rules.push(`dados 1d6 ${ELEM_DMG[id]}`); break;
      case "sagrada": rules.push("dados 1d6 radiante", "ataque +2 alvo=mal", "dano +2 alvo=mal"); break;
      case "explosao-congelante": case "explosao-flamejante": case "explosao-trovejante": { const t = id === "explosao-congelante" ? "frio" : id === "explosao-flamejante" ? "fogo" : "eletrico"; rules.push(`dados 1d6 ${t}`, `dados 1d10 ${t} critico*`); notes.push("Explosão: +1d10 por multiplicador de crítico (×2 = 2d10, ×3 = 3d10)."); break; }
      case "impactante-menor": case "impactante-maior": case "impactante-superior": extraDice++; break;
      case "ruina": { const t = slug(param); if (t) rules.push(`ataque +2 alvo=${t}`, `dano +2 alvo=${t}`, `dados 2d6 ${(i.weaponType ?? "").split("/")[0]!.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "")} alvo=${t}`.replace("  ", " ")); else manual.push(e); break; }
      case "celere": effects.push("reflexo +3 sorte", "ca +1 sorte"); break;
      case "translucida": effects.push("pericia:furtividade +6 circunstancia", "ca +1 sorte"); break;
      case "brisas": effects.push("ca +4 moral | contra ataques de oportunidade"); break;
      case "resistencia-a-energia": { const [el, n] = param.split(":"); if (el && n) effects.push(`resistencia-dano ${el} ${n}`); else manual.push(e); break; }
      case "resistencia-a-magia": if (param) effects.push(`rm +${param}`); else manual.push(e); break;
      default: manual.push(e);
    }
  }
  return { rules: coalesceRules(rules), effects, extraDice, manual, notes: [...new Set(notes)] };
}

/** Soma regras iguais para caber nos 4 espaços da arma: «ataque +a»/«dano +b» sem condição e «dados NdS tipo» iguais. */
export function coalesceRules(parts: readonly string[]): string[] {
  const out: string[] = [], flat = new Map<string, number>(), dice = new Map<string, number>(), order: string[] = [];
  for (const p of parts) {
    const t = p.trim().split(/\s+/), plain = /^(ataque|dano)$/.test(t[0]!) && t.length === 2 && /^[+-]?\d+$/.test(t[1]!);
    const d = t[0] === "dados" ? /^(\d+)d(\d+)$/.exec(t[1] ?? "") : null;
    if (plain) { const k = t[0]!; if (!flat.has(k)) order.push("f:" + k); flat.set(k, (flat.get(k) ?? 0) + Number(t[1])); }
    else if (d) { const k = `${d[2]}|${t.slice(2).join(" ")}`; if (!dice.has(k)) order.push("d:" + k); dice.set(k, (dice.get(k) ?? 0) + Number(d[1])); }
    else out.push(p);
  }
  const head: string[] = [];
  for (const o of order) { if (o.startsWith("f:")) { const v = flat.get(o.slice(2))!; if (v !== 0) head.push(`${o.slice(2)} ${v > 0 ? "+" : ""}${v}`); } else { const k = o.slice(2), [sides, ...rest] = k.split("|"); head.push(`dados ${dice.get(k)}d${sides}${rest[0] ? " " + rest[0] : ""}`); } }
  return [...head, ...out];
}
/** Fica com o que cabe (máx. 4 espaços) e diz quantas não couberam. */
export function fitRules(parts: readonly string[], slots = 4): { fit: string[]; dropped: number } { return { fit: parts.slice(0, slots), dropped: Math.max(0, parts.length - slots) }; }

const TYPE_NAME: Readonly<Record<string, string>> = { fogo: "fogo", frio: "frio", eletrico: "elétrico", acido: "ácido", sonico: "sônico", necrotico: "necrótico", radiante: "radiante", veneno: "veneno", psiquico: "psíquico", energia: "energia", forca: "força", concussivo: "concussivo", cortante: "cortante", perfurante: "perfurante" };
/** Regra de arma em português claro («dados 1d6 fogo» → «+1d6 de dano de fogo»). Texto que não reconhece volta como está. */
export function describeRule(line: string): string {
  const t = line.trim().split(/\s+/), tag = t.find(x => x.startsWith("alvo="))?.slice(5), crit = t.includes("critico"), rest = t.filter(x => !x.startsWith("alvo=") && x !== "critico");
  const who = tag ? ` contra ${tag.replace(/-/g, " ")}` : "", when = crit ? " no acerto crítico" : "";
  if (rest[0] === "dados" && rest[1]) return `+${rest[1]} de dano${rest[2] ? " (" + (TYPE_NAME[rest[2]] ?? rest[2]) + ")" : ""}${when}${who}`;
  if (rest[0] === "ataque" && rest[1]) return `${rest[1]} no ataque${who}`;
  if (rest[0] === "dano" && rest[1]) return `${rest[1]} no dano${rest[2] ? " (" + (TYPE_NAME[rest[2]] ?? rest[2]) + ")" : ""}${who}`;
  if (rest[0] === "margem" && rest[1]) return `margem de crítico reduzida em ${rest[1]} categoria`;
  return line;
}

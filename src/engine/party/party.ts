/**
 * Ficha do Grupo (pedido de Lucas, 21/12/2026; modelo: ficha «The Party» do PF2e). Motor puro.
 * - Melhor em cada perícia: maior valor do grupo; empate mostra todos.
 * - Suprimentos: procura ração e cantil (e parecidos) nos inventários e calcula dias/horas para o grupo.
 * - Benefícios de equipe (Livro do Jogador pp.348–352): líder de tarefa com graduações mínimas e o resto do grupo com 1 graduação.
 */
export interface MemberSkills { readonly id: string; readonly name: string; readonly values: Readonly<Record<string, number | null>> }
export interface Best { readonly skillId: string; readonly value: number | null; readonly names: readonly string[] }
export function bestHolders(members: readonly MemberSkills[], skillIds: readonly string[]): Best[] {
  return skillIds.map(skillId => {
    let value: number | null = null, names: string[] = [];
    for (const m of members) { const v = m.values[skillId]; if (typeof v !== "number") continue; if (value === null || v > value) { value = v; names = [m.name]; } else if (v === value) names.push(m.name); }
    return { skillId, value, names };
  });
}
export type Supply = "food" | "water";
const flat = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Ração/comida ou cantil/água pelo nome do item (ou null). */
export function supplyKind(name: string): Supply | null {
  const n = flat(name);
  if (/\b(racao|racoes|rac\.|comida|refeicao|provisao|provisoes|mantimento|pao|queijo|carne seca)\b/.test(n)) return "food";
  if (/\b(cantil|odre|garrafa d.?agua|agua|poco|barril de agua)\b/.test(n)) return "water";
  return null;
}
/** Horas que UMA unidade dura para uma pessoa, lidas da descrição («por 12 horas», «por 2 dias»); null se o texto não diz. */
export function hoursPerUnit(description: string): number | null {
  const m = /por\s+(?:at[eé]\s+)?(\d+(?:[.,]\d+)?)\s*(horas?|h|dias?)\b/i.exec(description ?? ""); if (!m) return null;
  const n = Number(m[1]!.replace(",", ".")); return /^d/i.test(m[2]!) ? n * 24 : n;
}
export interface SupplyItem { readonly owner: string; readonly name: string; readonly quantity: number; readonly description: string; readonly itemId: string; readonly ownerId: string }
export interface SupplyTotals { readonly kind: Supply; readonly units: number; /** horas para uma pessoa */ readonly personHours: number; /** horas para o grupo todo */ readonly groupHours: number; readonly estimated: boolean }
/** Regra de Lucas (23/12/2026): UMA ração alimenta uma pessoa por 4 h (o livro, p.374, manda comer e beber de 4 em 4 h) e UM cantil de água dura 9 h. Vale para todo item de comida/água; o texto da descrição não muda isso. */
export const UNIT_HOURS: Readonly<Record<Supply, number>> = Object.freeze({ food: 4, water: 9 });
export function supplyTotals(items: readonly SupplyItem[], members: number): SupplyTotals[] {
  return (["food", "water"] as Supply[]).map(kind => {
    const units = items.filter(i => supplyKind(i.name) === kind).reduce((n, i) => n + i.quantity, 0), person = units * UNIT_HOURS[kind];
    return { kind, units, personHours: person, groupHours: members > 0 ? person / members : 0, estimated: false };
  });
}
export const durationText = (hours: number): string => { const d = Math.floor(hours / 24), h = Math.floor(hours % 24); return d ? `${d} d ${h} h` : `${h} h`; };
// ───── Benefícios de equipe ─────
/** Átomos de um pré-requisito. O texto do livro é lido por partes; o que não dá para conferir vira «unknown» (nunca bloqueia nem libera sozinho). */
export type Atom =
  | { readonly kind: "ranks"; readonly skills: readonly string[]; readonly n: number }
  | { readonly kind: "anyKnowledge"; readonly n: number }
  | { readonly kind: "knowledgeCount"; readonly n: number; readonly count: number }
  | { readonly kind: "ability"; readonly ability: string; readonly min: number }
  | { readonly kind: "who"; readonly name: string }
  | { readonly kind: "size"; readonly size: string }
  | { readonly kind: "owned"; readonly name: string }
  | { readonly kind: "groupAlign"; readonly needle: string }
  | { readonly kind: "unknown"; readonly text: string };
/** E de OUs: cada grupo é uma lista de alternativas; todos os grupos precisam ser cumpridos. */
export interface Prereq { readonly none: boolean; readonly groups: readonly (readonly Atom[])[]; readonly text: string }
const squash = (t: string): string => flat(t).replace(/[^a-z0-9]/g, "");
const NUMS: Readonly<Record<string, number>> = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7 };
const num = (s: string): number => /^\d+$/.test(s) ? Number(s) : (NUMS[s] ?? 0);
const ABIL: Readonly<Record<string, string>> = { forca: "str", destreza: "dex", constituicao: "con", inteligencia: "int", sabedoria: "wis", carisma: "cha" };
const SIZES: Readonly<Record<string, string>> = { miudo: "tiny", pequeno: "small", pequena: "small", medio: "medium", media: "medium", grande: "large" };
function atomOf(piece: string, prev: Atom | undefined): Atom {
  const p = piece.trim().replace(/[“”"']/g, ""); let m: RegExpExecArray | null;
  if ((m = /^(\d+|um|uma|dois|duas|tres|quatro|cinco|seis)\s+gradua\w*\s+em\s+(.+)$/.exec(p))) {
    const n = num(m[1]!), rest = m[2]!.trim(), k = /^(\w+)\s+conhecimentos?\s+diferentes?$/.exec(rest);
    if (k) return { kind: "knowledgeCount", n, count: num(k[1]!) };
    if (/^qualquer\s+conhecimento$/.test(rest)) return { kind: "anyKnowledge", n };
    return { kind: "ranks", skills: [squash(rest)], n };
  }
  if (prev?.kind === "ranks" && !/\d|\b(ser|ter|poder|possuir|membro)/.test(p) && p.length < 40) return { kind: "ranks", skills: [squash(p)], n: prev.n };   // «blefar ou intimidar»: herda o número
  if ((m = /^(forca|destreza|constituicao|inteligencia|sabedoria|carisma)\s+(\d+)(?:\s*§\w*)?$/.exec(p))) return { kind: "ability", ability: ABIL[m[1]!]!, min: Number(m[2]) };
  if ((m = /^(\d+)\s*§\w*(?:\s+(?:de|em))?\s+(forca|destreza|constituicao|inteligencia|sabedoria|carisma)$/.exec(p))) return { kind: "ability", ability: ABIL[m[2]!]!, min: Number(m[1]) };
  if ((m = /^ser\s+de\s+categoria\s+de\s+tamanho\s+(\w+)$/.exec(p))) return SIZES[m[1]!] ? { kind: "size", size: SIZES[m[1]!]! } : { kind: "unknown", text: piece.trim() };
  if ((m = /^(?:ter|possuir)\s+(?:o|a)?\s*(?:talento|habilidade)\s+(.+)$/.exec(p)) || (m = /^o\s+talento\s+(.+)$/.exec(p))) return { kind: "owned", name: squash(m[1]!) };
  if ((m = /^um\s+dos\s+membros\s+ter\s+pelo\s+menos\s+uma\s+das\s+tendencias\s+(.+)$/.exec(p))) return { kind: "groupAlign", needle: squash(m[1]!) };
  if ((m = /^ser\s+(?:um\s+|uma\s+)?(.+)$/.exec(p))) return { kind: "who", name: squash(m[1]!) };
  return { kind: "unknown", text: piece.trim() };
}
/** «8 graduações em sobrevivência ou o talento “autossuficiente”» → [[ranks, owned]]; «e» separa grupos, «ou» separa alternativas. */
export function parsePrereq(text: string): Prereq {
  const raw = (text ?? "").trim(); if (!raw || /^[-–—]$/.test(raw)) return { none: true, groups: [], text: raw };
  const t = flat(raw).replace(/\.\s*$/, "").replace(/ou\s+(?:mais|maior)/g, "§mais");
  const groups = t.split(/\s+e\s+/).map(part => { const atoms: Atom[] = []; for (const piece of part.split(/\s+ou\s+/)) atoms.push(atomOf(piece, atoms[atoms.length - 1])); return atoms; });
  return { none: false, groups, text: raw };
}
export interface BenefitMember {
  readonly name: string; readonly ranks: Readonly<Record<string, number>>;
  /** valor do atributo (não o modificador) por id (str…cha); null/ausente = desconhecido */
  readonly abilities?: Readonly<Record<string, number | null>>;
  /** raça, sub-raça/subtipo e classes (nomes), para «ser elfo», «ser ladino» */
  readonly identity?: readonly string[];
  readonly size?: string; readonly owned?: readonly string[]; readonly alignment?: string;
}
export type Tri = "yes" | "no" | "maybe";
function evalAtom(a: Atom, m: BenefitMember, all: readonly BenefitMember[]): Tri {
  switch (a.kind) {
    case "ranks": { if (!Object.keys(m.ranks).length) return "maybe"; return a.skills.some(s => (m.ranks[s] ?? 0) >= a.n) ? "yes" : "no"; }   // perícia que a ficha não lista = 0 graduações
    case "anyKnowledge": return Object.entries(m.ranks).some(([k, v]) => k.startsWith("conhecimento") && v >= a.n) ? "yes" : "no";
    case "knowledgeCount": return Object.entries(m.ranks).filter(([k, v]) => k.startsWith("conhecimento") && v >= a.n).length >= a.count ? "yes" : "no";
    case "ability": { const v = m.abilities?.[a.ability]; return v === null || v === undefined ? "maybe" : v >= a.min ? "yes" : "no"; }
    case "who": { const ids = (m.identity ?? []).map(squash).filter(Boolean); if (!ids.length) return "maybe"; return ids.some(i => i === a.name || i.includes(a.name) || a.name.includes(i)) ? "yes" : "no"; }
    case "size": return !m.size ? "maybe" : m.size === a.size ? "yes" : "no";
    case "owned": { const own = (m.owned ?? []).map(squash); return own.some(o => o === a.name || o.includes(a.name)) ? "yes" : "no"; }
    case "groupAlign": { const al = all.map(x => squash(x.alignment ?? "")).filter(Boolean); if (!al.length) return "maybe"; return al.some(x => x.includes(a.needle)) ? "yes" : "no"; }
    default: return "maybe";
  }
}
export function evalPrereq(p: Prereq, m: BenefitMember, all: readonly BenefitMember[]): Tri {
  if (p.none) return "yes";
  let out: Tri = "yes";
  for (const g of p.groups) {
    const r = g.map(a => evalAtom(a, m, all)), gr: Tri = r.includes("yes") ? "yes" : r.includes("maybe") ? "maybe" : "no";
    if (gr === "no") return "no"; if (gr === "maybe") out = "maybe";
  }
  return out;
}
export interface BenefitStatus { readonly leaders: string[]; readonly missing: string[]; readonly available: boolean; /** texto do requisito que não deu para conferir (null = tudo conferido) */ readonly manual: string | null }
/** Líder = quem cumpre o requisito do líder; todos os outros precisam cumprir o do restante. Algo que não dá para conferir deixa o benefício «talvez» (manual = o texto). */
export function benefitStatus(leader: Prereq, rest: Prereq, members: readonly BenefitMember[]): BenefitStatus {
  if (!members.length) return { leaders: [], missing: [], available: false, manual: null };
  const lv = members.map(m => ({ m, l: evalPrereq(leader, m, members), r: evalPrereq(rest, m, members) }));
  const failing = lv.filter(x => x.r === "no").map(x => x.m.name);
  const feasible = lv.filter(x => x.l !== "no" && (leader.none ? failing.length === 0 : failing.every(n => n === x.m.name)));   // o líder não precisa cumprir o requisito do restante; sem requisito de líder, qualquer um pode liderar e então todos precisam cumprir
  if (!feasible.length) return { leaders: [], missing: failing, available: false, manual: null };
  const maybeOf = (x: (typeof lv)[number]): boolean => x.l === "maybe" || lv.some(o => o.m !== x.m && o.r === "maybe");
  const sure = feasible.filter(x => !maybeOf(x)), pick = sure.length ? sure : feasible;
  return { leaders: pick.map(x => x.m.name), missing: [], available: true, manual: sure.length ? null : [leader.text, rest.text].filter(s => s && !/^[-–—]$/.test(s)).join(" | ") || null };
}
/** Escolhas de benefício que o grupo já ganhou: níveis 3, 5, 7… 19 até o nível do grupo. */
export const BENEFIT_LEVELS: readonly number[] = Object.freeze([3, 5, 7, 9, 11, 13, 15, 17, 19]);
export const benefitPicks = (groupLevel: number): number => BENEFIT_LEVELS.filter(l => l <= groupLevel).length;

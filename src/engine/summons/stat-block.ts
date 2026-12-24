/**
 * AUT-8 (ADR-064) — ficha de "Criatura Invocada" lida do texto da magia por um parser ESTRITO.
 * Regra de ouro: campo que não bate com o formato do livro vira `problems` (nunca é adivinhado); o Mestre revisa o relatório.
 * Motor puro (sem Foundry): recebe texto, devolve dados.
 */
export const SUMMON_SIZES: Readonly<Record<string, string>> = { pequeno: "small", pequena: "small", médio: "medium", medio: "medium", média: "medium", grande: "large", enorme: "huge", imenso: "gargantuan", imensa: "gargantuan", colossal: "colossal" };
const ABIL = ["str", "dex", "con", "int", "wis", "cha"] as const;
const ABIL_PT: Readonly<Record<string, typeof ABIL[number]>> = { for: "str", des: "dex", con: "con", int: "int", sab: "wis", car: "cha" };
export interface SummonAttack { readonly count: number; readonly name: string; readonly bonuses: readonly number[]; readonly dice: { count: number; sides: number } | null; readonly flat: number; readonly critMin: number; readonly critMult: number; readonly note: string; readonly text: string }
export interface SummonStatBlock {
  readonly name: string; readonly kind: string; readonly size: string | null; readonly alignment: string; readonly level: number;
  readonly hpDice: string; readonly hp: number; readonly speed: number | null; readonly speedText: string;
  readonly ac: number; readonly acParts: string; readonly touchAc: number | null; readonly bba: number | null; readonly grapple: number | null;
  readonly attacks: readonly SummonAttack[]; readonly attackText: string;
  readonly specialAttacks: string; readonly qualities: string; readonly defects: string;
  readonly rdAmount: number; readonly rdExcept: string; readonly extraAttacks: number;
  readonly saves: { readonly fort: number; readonly ref: number; readonly will: number };
  readonly abilities: Readonly<Record<typeof ABIL[number], { score: number; mod: number }>>;
  readonly feats: string;
  /** Tudo que o parser não conseguiu ler ou achou estranho. Vazio = ficha completa. */
  readonly problems: readonly string[];
}
import { SIZE_RULES } from "../rules.js";
export const abilityMod = (score: number): number => Math.floor((score - 10) / 2);
const norm = (s: string): string => s.replace(/\s+/g, " ").trim();
/** Uniformiza as variações de formato dos livros («2 d 8 +4», «Dados de Vida», «Fortitude:», «FOR: 14 (+2),», «Força 1(-5)») para o formato padrão, sem adivinhar nenhum número. */
const prep = (s: string): string => norm(s)
  .replace(/(\d)\s+d\s+(\d)/g, "$1d$2").replace(/(\d+d\d+)((?:\s*[+-]\s*\d+(?!\d*\s*d))*)/g, (_m, d: string, rest: string) => d + rest.replace(/\s+/g, ""))
  .replace(/(\d)\s+m\b/g, "$1m").replace(/\bx\s+(\d)/g, "x$1").replace(/(\d)\s*º/g, "$1º").replace(/\s*\/\s*/g, "/")
  .replace(/Dados? de Vida:/gi, "Pontos de vida:").replace(/Ataque Especial:/g, "Ataques Especiais:")
  .replace(/Fortitude:/g, "Fort:").replace(/Reflexos:/g, "Ref:").replace(/Vontade:/g, "Von:")
  .replace(/\bFOR:/g, "For:").replace(/\bDES:/g, "Des:").replace(/\bCON:/g, "Con:").replace(/\bINT:/g, "Int:").replace(/\bSAB:/g, "Sab:").replace(/\bCAR:/g, "Car:")
  .replace(/Força\s*(\d+)\s*\(/g, "For: $1 (").replace(/Destreza\s*(\d+)\s*\(/g, "Des: $1 (").replace(/Constituição\s*(\d+)\s*\(/g, "Con: $1 (")
  .replace(/Inteligência\s*(\d+)\s*\(/g, "Int: $1 (").replace(/Sabedoria\s*(\d+)\s*\(/g, "Sab: $1 (").replace(/Carisma\s*(\d+)\s*\(/g, "Car: $1 (")
  .replace(/(?:[-–]\s*)?\btoque\s+(\d)/g, " toque: $1").replace(/\s+/g, " ");
const num = (s: string | undefined): number | null => { if (s === undefined) return null; const n = Number(s.replace("−", "-")); return Number.isFinite(n) ? n : null; };
const HEADER = /([A-ZÀ-Ú][^()\[\]:.]{1,60}?) \(([^()]{3,90})\)\s*(?:[–-]\s*)?(\d+)º(?:\s*nível)?(?:\s+([A-Z]\/[A-Z]))?\s+Pontos de vida:/g;
/** Fronteiras dos campos, na ordem do livro. */
const KEYS = ["Pontos de vida:", "Deslocamento:", "CA:", "toque:", "BBA:", "Agarrar:", "Ataque:", "Ataques Especiais:", "Qualidades Especiais:", "Defeitos:", "Fort:", "Ref:", "Von:", "For:", "Des:", "Con:", "Int:", "Sab:", "Car:", "Talentos:"] as const;

/** Quantos blocos de criatura o texto tem (uma magia pode ter vários: variantes). */
const HP = "Pontos de vida:";
/** Cabeçalhos alternativos dos livros (companheiros, golems, elementais, guias): cada um devolve nome, tipo/tamanho, nível (0 = pelo dado de vida) e tendência. */
const HEADERS: { re: RegExp; read: (m: RegExpMatchArray) => { name: string; kindText: string; level: number; align: string } }[] = [
  { re: HEADER, read: m => ({ name: norm(m[1]!), kindText: norm(m[2]!), level: Number(m[3]), align: m[4] ?? "" }) },
  { re: /([A-ZÀ-Ú][^()\[\]:.–]{1,50}?) [–-] (\d+)º nível ([a-zà-ú -]{3,30}?) \(([^()]{3,30})\) Pontos de vida:/g, read: m => ({ name: norm(m[1]!).replace(/^.*\bConstituição /, ""), kindText: norm(`${m[3]} ${m[4]}`), level: Number(m[2]), align: "" }) },
  { re: /([A-ZÀ-Ú][^()\[\]:.]{1,60}?) \[([^\[\]]{3,60}?(?: \([^()]*\))?)\] [-–] ([A-Za-zÀ-ú\/]{1,20}(?: [a-z]{3,12})?) Pontos de vida:/g, read: m => ({ name: norm(m[1]!), kindText: norm(m[2]!), level: 0, align: norm(m[3]!) }) },
  { re: /(?:\[[A-Za-zÀ-ú ]+ do nível (\d+) ao nível (\d+)\] )?([A-ZÀ-Ú][^()\[\]:.]{1,60}?) \(([^()]{3,30})\) Pontos de vida:/g, read: m => ({ name: norm(m[3]!).replace(/ Extra Planar$/, "") + (m[1] ? ` (nível ${m[1]}-${m[2]})` : ""), kindText: norm(/ Extra Planar$/.test(norm(m[3]!)) ? `Extra Planar ${m[4]}` : m[4]!), level: 0, align: "" }) }
];
export function findBlocks(text: string): { start: number; end: number; name: string; kindText: string; level: number; align: string }[] {
  const t = prep(text), hits: { start: number; key: number; name: string; kindText: string; level: number; align: string }[] = [];
  for (const h of HEADERS) for (const m of t.matchAll(h.re)) { const key = m.index! + m[0].length - HP.length; if (hits.some(x => x.key === key)) continue; hits.push({ start: m.index!, key, ...h.read(m) }); }
  hits.sort((a, b) => a.start - b.start);
  return hits.map((h, i) => ({ start: h.start, end: hits[i + 1]?.start ?? t.length, name: h.name, kindText: h.kindText, level: h.level || Number(/(\d+)d\d+/.exec(t.slice(h.key + HP.length, h.key + HP.length + 20))?.[1] ?? 0), align: h.align }));
}
/** Valor de um campo = texto entre a chave e a próxima chave conhecida. */
function field(block: string, key: typeof KEYS[number], from = 0): { value: string; next: number } | null {
  const i = block.indexOf(key, from); if (i < 0) return null;
  const vStart = i + key.length; let end = block.length;
  for (const k of KEYS) { if (k === key) continue; const j = block.indexOf(k, vStart); if (j >= 0 && j < end) end = j; }
  return { value: block.slice(vStart, end).trim(), next: end };
}
export function parseAttacks(text: string): { attacks: SummonAttack[]; ok: boolean } {
  const t = norm(text).replace(/\.$/, ""); if (!t) return { attacks: [], ok: true };
  const attacks: SummonAttack[] = [];
  const re = /(?:x(\d+)\s+)?([A-Za-zÀ-ú][A-Za-zÀ-ú ]*?)(?:\s*\([^()]*\))?(?:\s*\[[^\]]*\])?\s+((?:[+-]\d+)(?:\/[+-]\d+)*)\s*\(([^)]*)\)([^]*?)(?=(?:\s+(?:e|ou)\s+|,\s*)(?:x\d+\s+)?[A-Za-zÀ-ú][A-Za-zÀ-ú ]*?(?:\s*\([^()]*\))?(?:\s*\[[^\]]*\])?\s+[+-]\d+|$)/gi;
  for (const m of t.matchAll(re)) {
    const dm = /^(\d+)d(\d+)((?:[+-]\d+(?!\d*d))*)(.*)$/.exec(m[4]!.trim());
    const flat = dm ? [...dm[3]!.matchAll(/[+-]\d+/g)].reduce((a, x) => a + Number(x[0]), 0) : 0;
    const bonuses = m[3]!.split("/").map(Number);
    const crit = /(?:[–-]\s*|\s)(?:(\d+)-20|20)\/x(\d+)/.exec(m[5] ?? "");
    attacks.push({ count: m[1] ? Number(m[1]) : 1, name: norm(m[2]!), bonuses, dice: dm ? { count: Number(dm[1]), sides: Number(dm[2]) } : null, flat, critMin: crit ? Number(crit[1] ?? 20) : 20, critMult: crit ? Number(crit[2]) : 2, note: norm([dm?.[4] ?? "", m[5] ?? ""].join(" ")), text: norm(m[0]) });
  }
  return { attacks, ok: attacks.length > 0 };
}
function parseRd(qualities: string): { amount: number; except: string } {
  const m = /RD:?\s*(\d+)\s*\/\s*([A-Za-zÀ-ú ]+?)(?=,|;|\.|$)/.exec(qualities); return m ? { amount: Number(m[1]), except: norm(m[2]!) } : { amount: 0, except: "" };
}
/** Lê UM bloco (do cabeçalho ao seguinte). `null` só se nem o cabeçalho existir. */
export function parseBlock(text: string, index = 0): SummonStatBlock | null {
  const blocks = findBlocks(text), b = blocks[index]; if (!b) return null;
  const body = prep(text).slice(b.start, b.end), problems: string[] = [];
  const sizeWord = Object.keys(SUMMON_SIZES).find(w => new RegExp(`\\b${w}\\b`, "i").test(b.kindText)) ?? null;
  const acSize = /(-?\d+)\s*tamanho/.exec(body.slice(body.indexOf("CA:"), body.indexOf("CA:") + 120))?.[1];   // sem palavra de tamanho: deduz do ajuste de tamanho da própria CA do livro
  const sizeByAc = acSize === undefined ? null : ({ "1": "small", "0": "medium", "-1": "large", "-2": "huge" } as Record<string, string>)[acSize] ?? null;
  const size = sizeWord ? SUMMON_SIZES[sizeWord]! : sizeByAc; if (!size) problems.push(`tamanho não reconhecido em "(${b.kindText})"`);
  const align = b.align || (/\b([A-Z])\/([A-Z])\b/.exec(b.kindText)?.[0] ?? "");
  const kind = norm(b.kindText.replace(/\b[A-Z]\/[A-Z]\b/, "").replace(new RegExp(sizeWord ?? "\u0000", "i"), "").replace(/\s*[–-]\s*/g, " ").replace(/\s+/g, " "));
  const get = (k: typeof KEYS[number]) => field(body, k)?.value ?? null;
  const hpRaw = get("Pontos de vida:"); const hm = hpRaw ? /^(\d+d\d+(?:[+-]\d+)*)\s*\(([\d.]+)\)/.exec(hpRaw) : null;
  if (!hm) problems.push("Pontos de vida não lidos");
  const spRaw = get("Deslocamento:"), sp = spRaw ? /(\d+(?:[.,]\d+)?)\s*m/.exec(spRaw) : null; if (!sp) problems.push("Deslocamento não lido");
  const caRaw = get("CA:"), caM = caRaw ? /^(\d+)\s*(?:\(([^)]*)\))?/.exec(caRaw) : null; if (!caM) problems.push("CA não lida");
  const touchRaw = get("toque:"); const touch = touchRaw ? num(/^-?\d+/.exec(touchRaw)?.[0]) : null; if (touchRaw && touch === null) problems.push("CA de toque ilegível");
  const bbaRaw = get("BBA:"), bba = bbaRaw ? num(/^[+-]?\d+/.exec(bbaRaw)?.[0]) : null; if (bba === null) problems.push("BBA não lido");
  const grRaw = get("Agarrar:"), grapple = grRaw ? num(/^[+-]?\d+/.exec(grRaw)?.[0]) : null;
  const atkRaw = get("Ataque:") ?? ""; const atk = parseAttacks(atkRaw);
  if (!atk.ok && atkRaw) problems.push(`Ataque não lido: "${atkRaw.slice(0, 60)}"`);
  if (!atkRaw) problems.push("Ataque ausente");
  const qualities = get("Qualidades Especiais:") ?? ""; const rd = parseRd(qualities);
  const sv = { fort: num(/^[+-]?\d+/.exec(get("Fort:") ?? "")?.[0]), ref: num(/^[+-]?\d+/.exec(get("Ref:") ?? "")?.[0]), will: num(/^[+-]?\d+/.exec(get("Von:") ?? "")?.[0]) };
  if (sv.fort === null || sv.ref === null || sv.will === null) problems.push("resistências (Fort/Ref/Von) incompletas");
  const abilities = {} as Record<typeof ABIL[number], { score: number; mod: number }>;
  for (const [pt, id] of Object.entries(ABIL_PT)) {
    const key = ({ for: "For:", des: "Des:", con: "Con:", int: "Int:", sab: "Sab:", car: "Car:" } as const)[pt as "for"];
    const m = /^(\d+)\s*\(([+-]?\d+)\)/.exec(get(key) ?? "");
    if (!m) { problems.push(`atributo ${pt} não lido`); abilities[id] = { score: 10, mod: 0 }; continue; }
    const score = Number(m[1]), mod = Number(m[2]); if (mod !== abilityMod(score)) problems.push(`atributo ${pt}: modificador ${mod} não bate com ${score}`);
    abilities[id] = { score, mod };
  }
  return {
    name: b.name, kind, size, alignment: align, level: b.level,
    hpDice: hm?.[1] ?? "", hp: hm ? Number(hm[2]!.replace(/\./g, "")) : 0, speed: sp ? Number(sp[1]!.replace(",", ".")) : null, speedText: spRaw ?? "",
    ac: caM ? Number(caM[1]) : 0, acParts: caM?.[2] ?? "", touchAc: touch, bba, grapple,
    attacks: atk.attacks, attackText: atkRaw, specialAttacks: get("Ataques Especiais:") ?? "", qualities, defects: get("Defeitos:") ?? "",
    rdAmount: rd.amount, rdExcept: rd.except, extraAttacks: Number(/ata(?:que|\.)\s*extra\s*\((\d+)\)/i.exec(get("Ataques Especiais:") ?? "")?.[1] ?? 0),
    saves: { fort: sv.fort ?? 0, ref: sv.ref ?? 0, will: sv.will ?? 0 }, abilities, feats: get("Talentos:") ?? "",
    problems
  };
}
export const parseAll = (text: string): SummonStatBlock[] => findBlocks(text).map((_, i) => parseBlock(text, i)!).filter(Boolean);

/** Valores para o ator "creature" (cálculo puro; o adaptador só grava). A CA do livro é a verdade: a diferença para 10+Des+deflexão vai em armadura natural. */
export interface CreatureData {
  readonly size: string; readonly level: number; readonly abilities: Record<string, number>;
  readonly bases: { bba: number; fortitude: number; reflex: number; will: number; naturalArmor: number; deflection: number; hp: number; speed: number | null };
  readonly rd: { amount: number; except: string }; readonly extraAttacks: number; readonly notes: readonly string[];
}
export function creatureData(b: SummonStatBlock): CreatureData {
  // Os números do livro são TOTAIS. O motor da ficha soma sozinho o ajuste de tamanho nos atributos, BBA e resistências e o maior atributo
  // (Fort: For/Con; Ref: Des/Int; Von: Sab/Car) e Con × nível nos PV; aqui desfazemos isso para o resultado derivado bater com o livro.
  const size = b.size ?? "medium", rule = SIZE_RULES[size as keyof typeof SIZE_RULES], adj = (a: "str" | "dex" | "con") => rule?.adjustments[a] ?? 0;
  const m = (a: typeof ABIL[number]) => b.abilities[a].mod, level = Math.min(20, Math.max(1, b.level));
  const defl = Number(/\+(\d+)\s*deflex/i.exec(b.acParts)?.[1] ?? 0), notes: string[] = [], dex = m("dex");
  const sizeAc = rule?.ac ?? 0, natural = b.ac - 10 - dex - defl - sizeAc;
  const dexText = /([+-]\d+)\s*(?:des\b|destreza)/i.exec(b.acParts)?.[1]; if (dexText !== undefined && Number(dexText) !== dex) notes.push(`A CA do livro cita ${dexText} de Destreza, mas o atributo dá ${dex >= 0 ? "+" : ""}${dex}: a CA total do livro (${b.ac}) foi mantida e a diferença foi para a armadura natural; confira.`);
  if (natural < 0) notes.push(`CA do livro (${b.ac}) menor que 10+Des+deflexão; armadura natural ajustada para ${natural}`);
  if (b.touchAc !== null && b.touchAc !== 10 + dex + defl + sizeAc) notes.push(`CA de toque do livro (${b.touchAc}) difere de 10+Des+deflexão+tamanho (${10 + dex + defl + sizeAc})`);
  return {
    size, level, abilities: Object.fromEntries(ABIL.map(a => [a, b.abilities[a].score - (a === "str" || a === "dex" || a === "con" ? adj(a) : 0)])),
    bases: { bba: b.bba ?? 0, fortitude: b.saves.fort - Math.max(m("str"), m("con")) - (rule?.fortitude ?? 0), reflex: b.saves.ref - Math.max(dex, m("int")) - (rule?.reflex ?? 0), will: b.saves.will - Math.max(m("wis"), m("cha")),
      naturalArmor: natural, deflection: defl, hp: b.hp - level * m("con"), speed: b.speed },
    rd: { amount: b.rdAmount, except: b.rdExcept }, extraAttacks: b.extraAttacks, notes
  };
}
/** Arma da criatura: bônus de ataque = BBA + Força + `attackBonus` (o que sobra do número do livro, p.ex. Foco em Arma). */
export function weaponFor(a: SummonAttack, b: SummonStatBlock): { name: string; count: number; sides: number; flat: number; attackBonus: number; copies: number; critMin: number; critMult: number } | null {
  if (!a.dice) return null; const str = b.abilities.str.mod, bba = b.bba ?? 0;
  return { name: a.name, count: a.dice.count, sides: a.dice.sides, flat: a.flat - str, attackBonus: (a.bonuses[0] ?? 0) - bba - str, copies: a.count, critMin: a.critMin, critMult: a.critMult };
}

/**
 * ADR-070 — efeitos que mexem em magia: `dano-magia`, `cura`, `cd`, `nc`. A condição (`| quando`) é avaliada sozinha quando usa só os termos
 * conhecidos — `tradicao:arcana|divina|silvestre|sombria`, `escola:<escola>`, `descritor:<x>`, `circulo:N|<=N|>=N` (E com «+», OU com «,») —
 * e vira caixa de marcar quando tem qualquer outro texto (ex.: `alvo-unico`).
 */
import type { SourcedEffect } from "../effects/item-effects.js";
import type { SpellData } from "../spells/spell-data.js";

const norm = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const TRAD: Readonly<Record<string, string>> = { arcana: "arcane", divina: "divine", sombria: "dark", silvestre: "wild" };
const SCHOOL: Readonly<Record<string, string>> = { abjuracao: "abjuration", adivinhacao: "divination", encantamento: "enchantment", evocacao: "evocation", ilusao: "illusion", necromancia: "necromancy", transmutacao: "transmutation" };
const ELEM: Readonly<Record<string, string>> = { eletricidade: "eletrico", eletrico: "eletrico", acido: "acido", fogo: "fogo", frio: "frio", sonico: "sonico" };
function token(t: string, s: SpellData): boolean | null {
  const [k = "", v = ""] = norm(t).split(":");
  if (k === "tradicao") return TRAD[v] ? s.tradition === TRAD[v] : null;
  if (k === "escola") return SCHOOL[v] ? s.school === SCHOOL[v] : s.school === v;
  if (k === "descritor") {
    if (v === "dano") return s.damage.count > 0 || s.damage.flat > 0;
    const ds = norm(s.descriptors), dt = norm(s.damage.type);
    return ds.includes(v) || (ELEM[v] !== undefined && dt === ELEM[v]);
  }
  if (k === "circulo") { const m = /^(<=|>=)?(\d{1,2})$/.exec(v); if (!m) return null; const n = Number(m[2]); return m[1] === "<=" ? s.circle <= n : m[1] === ">=" ? s.circle >= n : s.circle === n; }
  return null;
}
/** true/false se a condição se resolve sozinha; null se precisa de decisão do jogador. */
export function whenMatches(when: string, s: SpellData): boolean | null {
  let unknown = false, any = false;
  for (const group of when.split(",")) {
    let all = true;
    for (const t of group.split("+")) { const r = token(t, s); if (r === null) { unknown = true; all = false; } else if (!r) all = false; }
    if (all) any = true;
  }
  return any ? true : unknown ? null : false;
}
export interface SpellFxChoice { readonly key: string; readonly label: string; readonly e: SourcedEffect }
const KIND: Readonly<Record<string, "damage" | "heal" | "dc" | "level" | "pen">> = { spellDamage: "damage", heal: "heal", spellDc: "dc", casterLevel: "level", srPen: "pen" };
export function spellFxFor(effects: readonly SourcedEffect[], s: SpellData): { auto: SourcedEffect[]; choices: SpellFxChoice[] } {
  const auto: SourcedEffect[] = [], choices: SpellFxChoice[] = [];
  effects.forEach((e, n) => {
    if (e.target.kind !== "other" || !KIND[e.target.other]) return;
    const m = e.when === "" ? true : whenMatches(e.when, s);
    if (m === true) auto.push(e); else if (m === null) choices.push({ key: "s" + n, label: `${e.source} · ${e.when} (${e.line.split("|")[0]!.trim()})`, e });
  });
  return { auto, choices };
}
/** Dados «NdM por círculo»: N × círculo (teto em dados); dado fixo passa direto. */
function perCircle(e: SourcedEffect, circle: number): string {
  if (e.scale !== "circle" || !e.dice) return e.dice!;
  const m = /^(\d{1,2})d(\d{1,3})$/.exec(e.dice)!, n = Math.max(1, Math.min(e.cap ?? 99, Number(m[1]) * circle));
  return `${n}d${m[2]}`;
}
/** Soma o que foi aplicado: bônus de CD, de nível, de dano fixo, de cura fixa e dados extras. */
export function sumSpellFx(list: readonly SourcedEffect[], circle = 0): { dc: number; pen: number; level: number; damageFlat: number; damageDice: string[]; healFlat: number; healDice: string[] } {
  const o = { dc: 0, pen: 0, level: 0, damageFlat: 0, damageDice: [] as string[], healFlat: 0, healDice: [] as string[] };
  for (const e of list) {
    if (e.target.kind !== "other") continue;
    const k = KIND[e.target.other], v = e.scale === "circle" ? e.value * circle : e.value;
    if (k === "pen") o.pen += e.value; else if (k === "dc") o.dc += v; else if (k === "level") o.level += v;
    else if (k === "damage") { if (e.dice) o.damageDice.push(perCircle(e, circle)); else o.damageFlat += v; }
    else if (k === "heal") { if (e.dice) o.healDice.push(perCircle(e, circle)); else o.healFlat += v; }
  }
  return o;
}

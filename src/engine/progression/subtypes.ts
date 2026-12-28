/**
 * Subtipos (R95 p.16, ADR-076): cada subtipo é um ITEM com os ganhos e perdas da tabela (campos de `raceData`); o personagem pode ter vários e os
 * bônus SOMAM. A raça só aponta para o seu subtipo (`profile.subtype`). Os números abaixo são a tabela do livro, conferida célula a célula. Puro.
 */
import { emptyRace, type RaceData } from "./class-table.js";
import { normalizeTag } from "../combat/item-rules.js";

export interface SubtypeRow extends RaceData { readonly name: string }
const row = (name: string, o: Partial<RaceData> = {}): SubtypeRow => ({ ...emptyRace(), ...o, name });

/** Tabela da p.16 do Livro do Jogador (R95). "Concstructo" no livro é erro de digitação: aqui "Constructo". */
export const SUBTYPE_TABLE: readonly SubtypeRow[] = [
  row("Aberração", { dvBonus: 3, str: 4, dex: 2, con: 4, int: -4, cha: -8, talentBonus: 1, bbaBonus: 2, fortitude: 2, reflex: 0, will: -1 }),
  row("Animal", { dvBonus: 1, int: -8, wis: 2, bbaBonus: 1, fortitude: 1, reflex: 1, will: 2 }),
  row("Besta Mágica", { dvBonus: 4, str: 2, dex: 2, con: 2, int: 4, wis: 4, cha: 4, talentBonus: 2, bbaBonus: 4, fortitude: 2, reflex: 1, will: 4 }),
  row("Constructo", { dvBonus: 3, str: 2, dex: -2, con: 2, int: -6, bbaBonus: 1, fortitude: 4, will: -4 }),
  row("Corruptor Demônio", { dvBonus: 3, str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: -1, talentBonus: 1, bbaBonus: 1, will: 1 }),
  row("Corruptor Morto-Vivo (incorpóreo)", { dvBonus: 2, dex: 2, cha: 3, bbaBonus: 1, reflex: 3, will: 1 }),
  row("Corruptor Morto-Vivo", { dvBonus: 3, str: 2, dex: -2, con: -2, int: -2, wis: -2, cha: -5, bbaBonus: 1, fortitude: 6, reflex: -2, will: -2 }),
  row("Dragão", { dvBonus: 6, str: 6, dex: 2, con: 8, int: 6, wis: 6, cha: 8, talentBonus: 4, bbaBonus: 5, fortitude: 4, reflex: 4, will: 4 }),
  row("Elemental", { dvBonus: 4, str: 4, dex: 4, con: 2, int: -4, wis: -1, cha: -1, talentBonus: 1, bbaBonus: 3, fortitude: 2, reflex: 2, will: -4 }),
  row("Extra-Planar", { dvBonus: 1, str: 2, dex: 2, con: 2, int: 2, wis: 2, cha: 2, talentBonus: 1, bbaBonus: 1, fortitude: 1, reflex: 1, will: 1 }),
  row("Fada", { str: -2, dex: 2, wis: 4, cha: 4, talentBonus: 1, fortitude: -1, reflex: 2, will: 4 }),
  row("Gigante", { dvBonus: 3, str: 4, dex: -2, con: 2, int: -2, cha: -2, bbaBonus: 2, fortitude: 2, reflex: -2, will: -2 }),
  row("Humanoide (alto elfo)", { con: -2, int: 2 }),
  row("Humanoide (anão)", { con: 2, cha: -2 }),
  row("Humanoide (autômato)", { con: 3, int: 1, cha: -4 }),
  row("Humanoide (camazotz)", { dex: 3, con: 1, int: -1, cha: -3 }),
  row("Humanoide (celeste)", { wis: 2, cha: 1 }),
  row("Centauros", { str: 3, con: 3, int: -2, wis: -2, cha: -2 }),
  row("Humanoide (cybrius)", { int: 4, wis: -1, cha: -2 }),
  row("Humanoide (desalmado)", { con: 3, int: -1, cha: -2 }),
  row("Humanoide (draconato)", { str: 2, cha: 1 }),   // o +1 de Fortitude da tabela é o bônus RACIAL do Parentesco Dracônico (entra tipado pela habilidade); somar aqui contava duas vezes (28/12/2026)
  row("Humanoide (drow)", { dex: 1, cha: 2 }),
  row("Humanoide (elfo)", { dex: 2, con: -2 }),
  row("Humanoide (eterno)", { con: -2, wis: 2 }),
  row("Humanoide (etergênito)", { str: -2, con: -3, int: 5 }),
  row("Humanoide (fauno)", { dex: 1, int: -1, wis: -2, cha: 2 }),
  row("Humanoide (feral)", { dex: 2, cha: -2 }),
  row("Humanoide (githyanki)", { dex: 1, con: -2, wis: 2, cha: -1 }),
  row("Humanoide (gnomo)", { str: -2, int: 2 }),
  row("Humanoide (golias)", { str: 2, con: 2, int: -2, wis: -1, cha: -1 }),
  row("Humanoide (halfling)", { str: -2, dex: 2 }),
  row("Humanoide (humano)", { talentBonus: 1 }),
  row("Humanoide (kitsune)", { str: -2, dex: 2, con: -2, wis: 1, cha: 1 }),
  row("Humanoide (kenku)", { str: -2, dex: 2, int: 2, cha: -2 }),
  row("Humanoide (kor)", { dex: 2, int: -1, wis: 1, cha: -1 }),
  row("Humanoide (leonino)", { str: 1, int: -1, wis: -3, cha: 3 }),
  row("Humanoide (loxodonte)", { str: 2, dex: -4, con: 3, wis: 1, cha: -2 }),
  row("Humanoide (makuko)", { str: 1, dex: -5, con: 5, wis: 2, cha: -3 }),
  row("Humanoide (meio-elfo)", { con: -2, cha: 2 }),
  row("Humanoide (meio-gigante)", { str: 4, dex: -2, con: 2, int: -2, wis: -2, cha: -2, bbaBonus: 1, fortitude: 1 }),
  row("Humanoide (meio-orc)", { str: 2, int: -2 }),
  row("Humanoide (mokolé)", { str: 2, con: 2, int: -2, cha: -2 }),
  row("Humanoide (nezumi)", { dex: 2, con: 1, wis: -1, cha: -2 }),
  row("Humanoide (nukuri)", { str: -2, dex: 1, wis: 2, cha: -1 }),
  row("Humanoide (orochi)", { dex: 3, con: 1, int: -2, cha: -2 }),
  row("Humanoide (pandarem)", { str: 1, dex: -3, con: 1, int: -2, wis: 2, cha: 1 }),
  row("Humanoide (pixie)", { str: -5, dex: 3, con: -3, cha: 5 }),
  row("Humanoide (rinokh)", { str: 2, dex: -3, con: 3, cha: -2 }),
  row("Humanoide (sélvio)", { con: 2, int: -2, wis: 2, cha: -2 }),
  row("Humanoide (tauren)", { str: 2, con: 4, int: -2, cha: -4 }),
  row("Humanoide (thrall)", { dex: 2, int: -2, reflex: 1 }),
  row("Humanoide (tiefling)", { wis: -2, cha: 2 }),
  row("Humanoide (tritão)", { str: 1, dex: 1, con: 1, int: -1, cha: -2 }),
  row("Humanoide (vedalkeano)", { str: -2, con: -1, int: 4, cha: -1 }),
  row("Humanoide (wukong)", { dex: 2, con: -2, int: -1, wis: 1 }),
  row("Humanoide Monstruoso", { dvBonus: 1, talentBonus: 1, bbaBonus: 1, fortitude: 1 }),
  row("Inseto", { int: -10, wis: -8, bbaBonus: 1, fortitude: 1, reflex: 1, will: -6 }),
  row("Limo", { dvBonus: 2, dex: 8, con: 4, int: -10, wis: -6, cha: -8, bbaBonus: 3, fortitude: 2, reflex: 4, will: -8 }),
  row("Planta", { int: -8, wis: -8, cha: -8, bbaBonus: 1, reflex: 1, will: -8 }),
  row("Celestial", { dvBonus: 3, str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1, talentBonus: 1, bbaBonus: 1, will: 1 })
];

export const subtypeKey = (name: string): string => normalizeTag(name);
const ZERO = emptyRace();
export const isZeroBonus = (d: RaceData | undefined): boolean => !d || (Object.keys(ZERO) as (keyof RaceData)[]).every(k => !d[k]);
export function addBonuses(list: readonly (RaceData | undefined)[]): RaceData {
  const out: Record<string, number> = { ...ZERO };
  for (const d of list) if (d) for (const k of Object.keys(ZERO) as (keyof RaceData)[]) out[k] = (out[k] ?? 0) + (Number(d[k]) || 0);
  return out as unknown as RaceData;
}

/** Campos do subtipo que a habilidade da raça já entrega como bônus tipado: não entram na base (evita contar duas vezes). Vale também para subtipos já copiados nas fichas. */
const COVERED_BY_FEATURE: Readonly<Record<string, readonly (keyof RaceData)[]>> = { "humanoide-draconato": ["fortitude"] };
export function subtypeBonusesOf(name: string, data: RaceData | undefined): RaceData | undefined {
  const covered = COVERED_BY_FEATURE[subtypeKey(name)]; if (!data || !covered) return data;
  const out = { ...data } as Record<string, number>; for (const k of covered) out[k] = 0; return out as unknown as RaceData;
}
interface OwnedItem { readonly name: string; readonly system: { readonly category?: string; readonly raceData?: RaceData; readonly profile?: { readonly subtype?: string } } }
/**
 * Soma dos bônus de raça + subtipos de um personagem. Regra de compatibilidade (sem migrar fichas antigas): a raça guardava, ela mesma, os números do
 * próprio subtipo. Se a raça ainda tem números e o subtipo igual ao dela está na ficha, esse subtipo NÃO soma de novo. Subtipos extras sempre somam.
 */
export function effectiveBonuses(items: readonly OwnedItem[]): { total: RaceData; race: RaceData; subtypes: readonly OwnedItem[]; counted: readonly OwnedItem[] } {
  const race = items.find(i => i.system.category === "race"), subs = items.filter(i => i.system.category === "subtype");
  const raceData = race?.system.raceData ?? ZERO, own = subtypeKey(race?.system.profile?.subtype ?? "");
  const counted = subs.filter(s => !(own && subtypeKey(s.name) === own && !isZeroBonus(raceData)));
  return { total: addBonuses([raceData, ...counted.map(s => subtypeBonusesOf(s.name, s.system.raceData))]), race: raceData, subtypes: subs, counted };
}

const sgn = (n: number): string => (n > 0 ? "+" : "") + n;
/** Resumo curto dos ganhos/perdas ("+3 DV · For +4 · +1 talento · BBA +2 · Fort +2"). */
export function benefitsText(d: RaceData | undefined): string {
  if (!d) return "—";
  const parts: string[] = [];
  if (d.dvBonus) parts.push(`${sgn(d.dvBonus)} dado${Math.abs(d.dvBonus) > 1 ? "s" : ""} de vida`);
  for (const [k, l] of [["str", "For"], ["dex", "Des"], ["con", "Con"], ["int", "Int"], ["wis", "Sab"], ["cha", "Car"]] as const) if (d[k]) parts.push(`${l} ${sgn(d[k])}`);
  if (d.talentBonus) parts.push(`${sgn(d.talentBonus)} talento${Math.abs(d.talentBonus) > 1 ? "s" : ""}`);
  if (d.bbaBonus) parts.push(`BBA ${sgn(d.bbaBonus)}`);
  for (const [k, l] of [["fortitude", "Fort"], ["reflex", "Ref"], ["will", "Vont"]] as const) if (d[k]) parts.push(`${l} ${sgn(d[k])}`);
  return parts.length ? parts.join(" · ") : "sem ganhos ou perdas numéricos";
}

/** Etiquetas de alvo que um subtipo dá à criatura: o nome completo, a palavra-base e «morto-vivo» (usadas por magias e habilidades: `alvo=morto-vivo`). */
export function subtypeTags(names: readonly string[]): string[] {
  const out = new Set<string>();
  for (const n of names) {
    const full = normalizeTag(n); if (!full) continue; out.add(full);
    out.add(normalizeTag(n.replace(/\(.*\)/, "").trim().split(/\s+/)[0] ?? ""));
    if (/morto-vivo/.test(full)) out.add("morto-vivo");
    const inner = /\(([^)]+)\)/.exec(n)?.[1]; if (inner && /^humanoide/i.test(n)) out.add(normalizeTag(inner));
  }
  out.delete(""); return [...out];
}
export const isUndead = (names: readonly string[]): boolean => subtypeTags(names).includes("morto-vivo");

/** Dados de vida por nível = 1 + soma dos «dx» (raça e subtipos; o «x» é o dado da raça). */
export const diceCountOf = (total: RaceData): number => Math.max(1, 1 + total.dvBonus);

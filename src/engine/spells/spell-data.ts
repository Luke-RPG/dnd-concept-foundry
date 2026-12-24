/**
 * F6-01 — Magia como DADO (ADR-046). Puro: sem Foundry, sem RNG. Campos conforme o formato de entrada de magia do R23 e o cap. IX do R95 (p.380–386).
 * Nada aqui contém texto de livro: só números, escolhas e rótulos curtos. O texto da magia fica na descrição do item (conteúdo de Lucas).
 */
import { normalizeTag } from "../combat/item-rules.js";

export const SCHOOLS = ["abjuration", "divination", "enchantment", "evocation", "illusion", "necromancy", "transmutation"] as const;
export const TRADITIONS = ["arcane", "divine", "dark", "wild"] as const;
export const CAST_TIMES = ["standard", "quick", "full", "round", "minutes", "other"] as const;
export const RANGES = ["personal", "touch", "meters", "other"] as const;
export const AREA_SHAPES = ["none", "burst", "emanation", "spread", "cone", "line", "scatter", "other"] as const;
export const DURATION_KINDS = ["instant", "concentration", "rounds", "minutes", "hours", "permanent", "other"] as const;
export const ATTACK_KINDS = ["none", "touch", "rangedTouch"] as const;
export const SAVES = ["none", "fortitude", "reflex", "will"] as const;
export const SAVE_EFFECTS = ["negates", "half", "special"] as const;
export const DAMAGE_CATEGORIES = ["physical", "elemental", "other"] as const;
export type School = typeof SCHOOLS[number];
export type SaveKind = typeof SAVES[number];

export interface SpellDamage {
  /** 0 dados = a magia não causa dano por este bloco. */
  readonly count: number; readonly sides: number;
  /** Dados somados por nível de conjurador ACIMA de `fromLevel`, até `cap` dados no total (0 = sem teto). */
  readonly perLevel: number; readonly fromLevel: number; readonly cap: number;
  readonly flat: number; readonly type: string; readonly category: typeof DAMAGE_CATEGORIES[number];
  /** Dano fixo somado por nível de conjurador (ex.: «+1 por nível»), até `flatCap` no total (0 = sem teto). Opcional: ausente = 0. */
  readonly flatPerLevel?: number; readonly flatCap?: number;
  /** Atributo cujo valor TOTAL (nao o modificador) e somado ao dano fixo (ex.: dano igual a Sabedoria total). Vazio = nenhum. */
  /** Só entra se o ALVO tiver esta etiqueta (ex.: armadura-metal) e NÃO é reduzido à metade pelo teste de resistência («sem testes»). */
  readonly requireTag?: string;
  readonly flatAttr?: "" | "str" | "dex" | "con" | "int" | "wis" | "cha";
}
export interface SpellData {
  readonly circle: number; readonly school: "" | School; readonly tradition: "" | typeof TRADITIONS[number]; readonly descriptors: string;
  readonly castTime: typeof CAST_TIMES[number];
  readonly verbal: boolean; readonly semantic: boolean; readonly material: boolean;
  readonly range: typeof RANGES[number]; readonly rangeMeters: number;
  readonly areaShape: typeof AREA_SHAPES[number]; readonly areaMeters: number;
  /** Área «espalhada» (shape scatter): quantos quadrados o conjurador escolhe dentro do raio areaMeters (ex.: Labirinto de Espinhos = 16). */
  readonly areaPicks?: number;
  readonly durationKind: typeof DURATION_KINDS[number]; readonly durationValue: number; readonly durationPerLevel: boolean; readonly durationSecret: boolean;
  readonly attack: typeof ATTACK_KINDS[number];
  readonly save: SaveKind; readonly saveEffect: typeof SAVE_EFFECTS[number]; readonly spellResistance: boolean;
  /** Magia de área que dura: quem COMEÇA o turno dentro da área sofre o teste e o dano de novo (o cartão da magia é reaberto para essa criatura). */
  readonly areaTurn?: boolean;
  /** Segundo teste de resistência da magia (efeito secundário: surdez, queda, petrificação, atordoamento…): quem falha recebe a condição. «A|B» sorteia uma. */
  readonly secondSave?: SaveKind; readonly secondCondition?: string; readonly secondRounds?: number; readonly secondNeedsFail?: boolean;
  readonly damage: SpellDamage;
  /** Outros tipos de dano da mesma magia (cada um com seus dados, dano fixo e tipo); o modificador do atributo-chave entra só no bloco principal. Máx. 4. */
  readonly damageExtra?: readonly SpellDamage[];
  /** Efeito de especialista na escola da magia (texto do livro vira número aqui): + à CD do teste de resistência e + ao dano. */
  readonly specialistDc: number; readonly specialistDamage: number;
}
export const emptySpellDamage = (): SpellDamage => ({ count: 0, sides: 6, perLevel: 0, fromLevel: 0, cap: 0, flat: 0, type: "", category: "other", flatPerLevel: 0, flatCap: 0, flatAttr: "", requireTag: "" });
export const emptySpell = (): SpellData => ({ circle: 0, school: "", tradition: "", descriptors: "", castTime: "standard", verbal: true, semantic: true, material: false, range: "personal", rangeMeters: 0,
  areaShape: "none", areaMeters: 0, areaPicks: 0, durationKind: "instant", durationValue: 0, durationPerLevel: false, durationSecret: false, attack: "none", save: "none", saveEffect: "negates", spellResistance: false, areaTurn: false, secondSave: "none", secondCondition: "", secondRounds: 0, secondNeedsFail: false, damage: emptySpellDamage(), damageExtra: [], specialistDc: 0, specialistDamage: 0 });

const isInt = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v);
const inList = (list: readonly string[], v: unknown) => typeof v === "string" && list.includes(v);
/** Erros em PT-BR que dizem o que corrigir (impedem salvar). */
export function validateSpell(s: SpellData | undefined): string[] {
  const out: string[] = []; if (!s) return out;
  if (!isInt(s.circle) || s.circle < 0 || s.circle > 9) out.push("Magia: o círculo precisa ser um inteiro de 0 a 9.");
  if (s.school !== "" && !inList(SCHOOLS, s.school)) out.push("Magia: escola desconhecida.");
  if (s.tradition !== "" && !inList(TRADITIONS, s.tradition)) out.push("Magia: tradição desconhecida.");
  if (typeof s.descriptors !== "string" || s.descriptors.length > 200) out.push("Magia: os descritores precisam ter até 200 caracteres.");
  for (const [list, v, label] of [[CAST_TIMES, s.castTime, "o tempo de execução"], [RANGES, s.range, "o alcance"], [AREA_SHAPES, s.areaShape, "a forma da área"], [DURATION_KINDS, s.durationKind, "a duração"], [ATTACK_KINDS, s.attack, "o ataque"], [SAVES, s.save, "o teste de resistência"], [SAVE_EFFECTS, s.saveEffect, "o efeito do teste"]] as const)
    if (!inList(list, v)) out.push(`Magia: escolha ${label}.`);
  for (const [v, label, max] of [[s.rangeMeters, "o alcance em metros", 10000], [s.durationValue, "o valor da duração", 100000], [s.specialistDc, "o bônus de especialista na CD", 20], [s.specialistDamage, "o bônus de especialista no dano", 100]] as const)
    if (!isInt(v) || v < 0 || v > max) out.push(`Magia: ${label} precisa ser um inteiro de 0 a ${max}.`);
  if (typeof s.areaMeters !== "number" || !Number.isFinite(s.areaMeters) || !Number.isInteger(s.areaMeters * 2) || s.areaMeters < 0 || s.areaMeters > 10000) out.push("Magia: o tamanho da área em metros precisa ser um número de 0 a 10000 (meios metros valem, como 4,5).");
  if (s.save === "none" && s.saveEffect !== "negates") out.push("Magia: sem teste de resistência, deixe o efeito do teste em “anula”.");
  for (const [i, x] of (s.damageExtra ?? []).slice(0, 4).entries()) { if (!x || !isInt(x.count) || x.count < 0 || x.count > 20 || !isInt(x.sides) || x.sides < 2 || x.sides > 100 || !isInt(x.flat) || x.flat < 0 || x.flat > 1000) out.push(`Magia: o dano extra ${i + 1} está inválido.`); else if ((x.count > 0 || x.flat > 0 || (x.flatPerLevel ?? 0) > 0) && (typeof x.type !== "string" || normalizeTag(x.type) === "")) out.push(`Magia: informe o tipo do dano extra ${i + 1}.`); }
  if ((s.damageExtra ?? []).length > 4) out.push("Magia: no máximo 4 danos extras.");
  const d = s.damage;
  if (d?.flatAttr !== undefined && !["", "str", "dex", "con", "int", "wis", "cha"].includes(d.flatAttr)) out.push("Magia: o atributo do dano fixo precisa ser vazio ou um atributo valido.");
  for (const [v, label] of [[d?.flatPerLevel, "o dano fixo por nível"], [d?.flatCap, "o teto do dano fixo por nível"]] as const) if (v !== undefined && (!isInt(v) || v < 0 || v > 1000)) out.push(`Magia: ${label} precisa ser um inteiro de 0 a 1000.`);
  if (!d || !isInt(d.count) || d.count < 0 || d.count > 20) out.push("Magia: a quantidade de dados de dano precisa ser de 0 a 20.");
  else {
    if (!isInt(d.sides) || d.sides < 2 || d.sides > 100) out.push("Magia: o dado de dano precisa ter de 2 a 100 faces.");
    for (const [v, label, max] of [[d.perLevel, "os dados por nível", 5], [d.fromLevel, "o nível de partida dos dados por nível", 40], [d.cap, "o teto de dados", 20], [d.flat, "o dano fixo", 1000]] as const)
      if (!isInt(v) || v < 0 || v > max) out.push(`Magia: ${label} precisa ser um inteiro de 0 a ${max}.`);
    if (isInt(d.cap) && d.cap > 0 && isInt(d.count) && d.cap < d.count) out.push("Magia: o teto de dados não pode ser menor que os dados base.");
    if (d.count > 0 || d.flat > 0) {
      if (typeof d.type !== "string" || normalizeTag(d.type) === "") out.push("Magia: informe o tipo de dano (ex.: fogo).");
      if (!inList(DAMAGE_CATEGORIES, d.category)) out.push("Magia: escolha a categoria do dano (físico, elemental ou outro).");
    }
  }
  if (s.attack !== "none" && s.damage?.count === 0 && s.damage?.flat === 0) { /* ataque sem dano é válido (efeito) */ }
  return out;
}

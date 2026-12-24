/**
 * F6-03 — Conjuração: contas puras (CD, nível de conjurador, dados por nível, concentração, RM). Sem Foundry, sem RNG.
 * Fontes: R95 p.381–386 (conjuração, concentração, componentes, dano, resistência, RM) e p.~365 (Conjurar na Defensiva).
 * O que o livro deixa ambíguo está marcado `pendente` no ADR-046 e em docs/RULES-AUDIT-F6.md; nada é adivinhado em silêncio.
 */
import type { ClassData, LevelKey } from "../progression/class-table.js";
import type { SpellDamage, SaveKind } from "./spell-data.js";

/** "4/3/2" → [4,3,2] (círculos 0º, 1º, 2º…). Vazio = não conjura neste nível. Devolve null se o texto for inválido. */
export function parseSlots(text: string): number[] | null {
  const t = (text ?? "").trim(); if (t === "") return [];
  const parts = t.split("/").map(p => p.trim()); if (parts.length > 10) return null;
  const out: number[] = []; for (const p of parts) { if (!/^\d{1,3}$/.test(p)) return null; out.push(Number(p)); } return out;
}
export const slotsAt = (c: ClassData | undefined, level: number): number[] => (c && Number.isSafeInteger(level) && level >= 1 && level <= 20 ? parseSlots(c.levels[`l${level}` as LevelKey]?.slots ?? "") ?? [] : []);
/** Menor nível de classe em que a classe tem pelo menos 1 espaço do círculo (= nível mínimo de conjurador para a magia). null = a classe nunca alcança. */
export function minCasterLevel(c: ClassData | undefined, circle: number): number | null {
  if (!c) return null; for (let n = 1; n <= 20; n++) if ((slotsAt(c, n)[circle] ?? 0) >= 1) return n; return null;
}
/** CD do teste de resistência da magia: 10 + círculo + modificador do atributo-chave (+ bônus de especialista etc.). R95 p.179 (Mago) e demais classes. */
export const spellDc = (circle: number, abilityMod: number, bonus = 0): number => 10 + circle + abilityMod + bonus;
/** Nível de conjurador escolhido: entre o mínimo da magia e o nível atual (R95 p.383); não dá para conjurar abaixo do mínimo. */
export function casterLevelRange(minLevel: number | null, current: number): { min: number; max: number } | null {
  if (minLevel === null || !Number.isSafeInteger(current) || current < minLevel) return null; return { min: minLevel, max: current };
}
/**
 * Dados da magia no nível de conjurador `cl`: base + `perLevel` por nível ACIMA do nível em que a magia é adquirida, até o teto (0 = sem teto).
 * Decisão de Lucas (18/12/2026): o nível de partida é o mínimo da magia para a classe (`minLevel`; ex. Bola de Fogo do Mago = 5º: no 6º +1d6, no 7º +2d6…).
 * `fromLevel` > 0 na magia sobrepõe esse mínimo; sem nenhum dos dois, conta desde o nível 0.
 */
export function damageDiceAt(d: SpellDamage, cl: number, minLevel: number | null = null): { count: number; sides: number; flat: number } {
  const flatLv = (d.flatPerLevel ?? 0) > 0 ? ((d.flatCap ?? 0) > 0 ? Math.min(d.flatCap!, d.flatPerLevel! * cl) : d.flatPerLevel! * cl) : 0;
  if (d.count <= 0) return { count: 0, sides: d.sides, flat: d.flat + flatLv };
  const from = d.fromLevel > 0 ? d.fromLevel : minLevel ?? 0;
  const extra = d.perLevel * Math.max(0, cl - from), raw = d.count + extra;
  return { count: d.cap > 0 ? Math.min(d.cap, raw) : raw, sides: d.sides, flat: d.flat + flatLv };
}
export type SaveOutcome = "negated" | "half" | "full" | "special";
/** Resultado do teste de resistência do alvo: sucesso → anula/metade/especial; falha → efeito completo. */
export function saveOutcome(save: SaveKind, effect: "negates" | "half" | "special", success: boolean): SaveOutcome {
  if (save === "none" || !success) return "full"; return effect === "negates" ? "negated" : effect === "half" ? "half" : "special";
}
/** Evasão (Ladino, Monge…): em dano em área com Reflexo «metade», sucesso = nenhum dano; Evasão Aprimorada também reduz a falha a metade. Só vale com carga leve e armadura leve/nenhuma (confira à mão). */
export function evasionOutcome(base: SaveOutcome, save: SaveKind, effect: "negates" | "half" | "special", success: boolean, area: boolean, level: 0 | 1 | 2, resolute = false): SaveOutcome {
  // Resoluto (Inquisidor): sucesso em Fortitude ou Vontade anula também o dano «metade»
  if (resolute && success && (save === "fortitude" || save === "will") && effect === "half") return "negated";
  if (!level || !area || save !== "reflex" || effect !== "half") return base;
  return success ? "negated" : level === 2 ? "half" : base;
}
/** Teste de resistência: 1 natural falha e 20 natural passa sempre (R95 p.15). */
export function saveSucceeds(natural: number, total: number, dc: number): boolean { return natural === 20 ? true : natural === 1 ? false : total >= dc; }
/** CD do teste de Concentração (R95 p.382 e p.365). `circle` é o círculo da magia. */
export type ConcentrationCase = "injury" | "weather" | "violent" | "defensive";
export function concentrationDc(kind: ConcentrationCase, circle: number, damage = 0): number {
  switch (kind) {
    case "injury": return 10 + Math.floor(Math.max(0, damage) / 2) + circle;
    case "weather": return 9 + circle;
    case "violent": return 13 + circle;
    case "defensive": return 15 + circle;
  }
}
/** Manter magia de concentração ao sofrer dano: "CD 15 ou metade do dano recebido" (p.382/386). Adotado o MAIOR dos dois (leitura a confirmar com Lucas). */
export const maintainConcentrationDc = (damage: number): number => Math.max(15, Math.floor(Math.max(0, damage) / 2));
/** Resistência à Magia (p.386): 1d20 + nível de conjurador precisa igualar ou superar a RM; só vale para magia de alvo único. */
export const beatsSpellResistance = (d20: number, casterLevel: number, rm: number): boolean => d20 + casterLevel >= rm;
/** Chance de falha em % (condições: surdo 40%, submerso 30%…): falha se o d100 ≤ chance. Chance 0 nunca falha. */
export const spellFails = (d100: number, chancePercent: number): boolean => chancePercent > 0 && d100 <= Math.min(100, chancePercent);

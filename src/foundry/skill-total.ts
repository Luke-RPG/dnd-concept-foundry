/**
 * Bônus total de uma perícia da ficha (mesma conta da aba Perícias: atributo + graduações + ajustes + efeitos de itens/magias + inaptidão).
 * Usado pela HUD; a ficha continua sendo a referência.
 */
import { skillCalculation } from "../engine/checks.js";
import { effectsFor } from "../engine/effects/item-effects.js";
import { stackModifiers } from "../engine/rolls/modifiers.js";
import { catalogSkill, ineptPenaltyFor, skillGroupOf } from "../engine/progression/skills.js";
import { classSkillKeys, skillKey, type ClassData } from "../engine/progression/class-table.js";

interface SActor {
  items: { contents: { system: { category: string; classData?: ClassData } }[] };
  system: { skills?: { id: string; name: string; ability: string; ranks: number | null; trained?: boolean }[]; inept?: unknown; itemEffects?: unknown[]; derived?: { abilities?: Record<string, unknown> } };
}
export interface SkillLine { readonly id: string; readonly name: string; readonly total: number | null; readonly trained: boolean }
export function skillLines(actor: unknown): SkillLine[] {
  const a = actor as SActor, d = a.system.derived;
  const cls = a.items.contents.find(i => i.system.category === "class"), classKeys = classSkillKeys(cls?.system.classData);
  return (a.system.skills ?? []).map(sk => {
    let total: number | null = null;
    try {
      const mod = d?.abilities?.[sk.ability], r = mod ? skillCalculation(sk as never, mod as never) : null;
      if (r && r.value !== null) {
        const fx = stackModifiers(effectsFor((a.system.itemEffects ?? []) as never, { skillId: catalogSkill(sk.name)?.id ?? null }).filter(e => !e.advantage && e.when === "").map((e, n) => ({ id: "fx" + n, label: e.source, value: e.value, bonusType: e.bonusType, on: true }))).total;
        total = r.value + fx + ineptPenaltyFor(a.system.inept as never, skillGroupOf(sk.name), sk.ranks);
      }
    } catch { total = null; }
    return { id: sk.id, name: sk.name, total, trained: classKeys.includes(skillKey(sk.name)) || sk.trained === true };
  });
}

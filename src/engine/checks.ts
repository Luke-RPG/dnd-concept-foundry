import { ABILITIES, type AbilityId, type ActorData, type SkillData } from "../data/contracts.js";
import { deriveActor, type ActorDerived } from "./stats.js";
import { approvedRule, rule, type RuleReference } from "./rules.js";
import { calculation, input, sum, type Calculation } from "./calculation.js";

export type CheckDescriptor = { kind: "d20" } | { kind: "ability"; ability: AbilityId } |
  { kind: "save"; save: "fortitude" | "reflex" | "will" } | { kind: "initiative" } |
  { kind: "skill"; skillId: string; ability?: AbilityId };
export const CHECK_MODES = ["normal", "advantage", "disadvantage"] as const;
export type CheckMode = typeof CHECK_MODES[number];
export interface CheckOptions { mode: CheckMode; situational: number; dc: number | null }
export interface CheckPart { labelKey: string; value: number }
export interface CheckSpec extends CheckOptions {
  kind: CheckDescriptor["kind"]; label: string; base: number; parts: CheckPart[];
  reference: RuleReference; calculation: Calculation; manualSkill: boolean;
}
export interface CheckResult { dice: number[]; kept: number; total: number; outcome: "success" | "failure" | null; automatic: boolean }
export function safeInteger(value: unknown): asserts value is number {
  if (!Number.isSafeInteger(value)) throw new TypeError("DNDCONCEPT.ErrorInteger");
}
export function validateCheckOptions(options: CheckOptions): void {
  if (!CHECK_MODES.includes(options.mode)) throw new TypeError("DNDCONCEPT.ErrorRollMode");
  safeInteger(options.situational);
  if (options.dc !== null) safeInteger(options.dc);
}
/** Mesma soma usada na rolagem, exposta também para totais/pendências na lista. */
export function skillCalculation(skill: SkillData, modifier: Calculation): Calculation {
  return calculation(approvedRule("F1-R-SKILL", "F1-Q-07", 21), [input("ranks", skill.ranks ?? 0, "skill." + skill.id),
    input("attribute", modifier.value, "derived.abilities." + skill.ability), input("adjustments", skill.base, "skill." + skill.id)], sum);
}
export function makeCheck(data: ActorData, descriptor: CheckDescriptor, options: CheckOptions, supplied?: ActorDerived): CheckSpec {
  validateCheckOptions(options);
  const stats = supplied ?? deriveActor(data);
  let base: Calculation;
  let label: string;
  let parts: CheckPart[];
  switch (descriptor.kind) {
    case "d20":
      base = calculation(rule("F1-R-ADVANTAGE", 4), [input("base", 0, "plain-d20")], sum);
      label = "d20"; parts = []; break;
    case "ability":
      if (!ABILITIES.includes(descriptor.ability)) throw new TypeError("DNDCONCEPT.ErrorAttribute");
      base = stats.abilities[descriptor.ability]; label = descriptor.ability;
      parts = [{ labelKey: "DNDCONCEPT.Ability." + label, value: base.value! }]; break;
    case "save":
      if (!["fortitude", "reflex", "will"].includes(descriptor.save)) throw new TypeError("DNDCONCEPT.ErrorAttribute");
      base = stats[descriptor.save]; label = descriptor.save;
      parts = [{ labelKey: "DNDCONCEPT.Stat." + label, value: base.value! }]; break;
    case "initiative":
      base = stats.initiative; label = "initiative";
      parts = [{ labelKey: "DNDCONCEPT.Ability.dex", value: base.value! }]; break;
    case "skill": {
      const skill = data.skills.find(row => row.id === descriptor.skillId);
      if (!skill) throw new TypeError("DNDCONCEPT.ErrorSkillMissing");
      const ability = descriptor.ability ?? skill.ability;
      if (!ABILITIES.includes(ability)) throw new TypeError("DNDCONCEPT.ErrorAttribute");
      base = skillCalculation({ ...skill, ability }, stats.abilities[ability]);
      label = skill.name;
      parts = [{ labelKey: "DNDCONCEPT.Ranks", value: skill.ranks ?? 0 }, { labelKey: "DNDCONCEPT.Ability." + ability, value: stats.abilities[ability].value! },
        { labelKey: "DNDCONCEPT.ManualBonus", value: skill.base! }]; break;
    }
    default: throw new TypeError("DNDCONCEPT.ErrorRollKind");
  }
  if (base.value === null) throw new Error("DNDCONCEPT.ErrorPendingRoll");
  safeInteger(base.value);
  safeInteger(base.value + options.situational);
  return { ...options, kind: descriptor.kind, label, base: base.value, parts, calculation: base,
    reference: descriptor.kind === "ability" ? approvedRule("F1-R-ABILITY-CHECK", "F1-Q-07", 4, 5, 6, 7) : base.rule,
    manualSkill: descriptor.kind === "skill" };
}
export function resolveCheck(spec: CheckSpec, dice: readonly number[]): CheckResult {
  if (!["d20", "ability", "save", "skill", "initiative"].includes(spec.kind)) throw new TypeError("DNDCONCEPT.ErrorRollKind");
  validateCheckOptions(spec); safeInteger(spec.base);
  const expected = spec.mode === "normal" ? 1 : 2;
  if (dice.length !== expected || dice.some(die => !Number.isSafeInteger(die) || die < 1 || die > 20)) throw new RangeError("DNDCONCEPT.ErrorDiceResult");
  const kept = spec.mode === "disadvantage" ? Math.min(...dice) : Math.max(...dice);
  const total = kept + spec.base + spec.situational;
  safeInteger(total);
  let outcome: CheckResult["outcome"] = null;
  let automatic = false;
  if (spec.dc !== null) {
    automatic = spec.kind === "save" && (kept === 1 || kept === 20);
    outcome = automatic ? (kept === 20 ? "success" : "failure") : total >= spec.dc ? "success" : "failure";
  }
  return { dice: [...dice], kept, total, outcome, automatic };
}
export function checkFormula(mode: CheckMode): string {
  if (!CHECK_MODES.includes(mode)) throw new TypeError("DNDCONCEPT.ErrorRollMode");
  return { normal: "1d20 + @base + @situational", advantage: "2d20kh1 + @base + @situational", disadvantage: "2d20kl1 + @base + @situational" }[mode];
}

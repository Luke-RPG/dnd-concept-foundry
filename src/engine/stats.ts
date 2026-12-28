import { ABILITIES, type AbilityId, type ActorData, type OptionalNumber } from "../data/contracts.js";
import { halfFloor, stamina, touchAC, STAMINA_BASE, type SizeId } from "./base-rules.js";
import { rule, approvedRule, sizeRule, STANDARD_BBA } from "./rules.js";
import { calculation, input, sum, type Calculation } from "./calculation.js";
import { hitPointSummary } from "./hit-points.js";
import type { ModifierSelector } from "./modifiers/catalog.js";
import { normalizeTag } from "./combat/item-rules.js";

/** AUT-3 (ADR-058): Concentração com 10 ou mais graduações dá +3 de estamina (livro, descrição da perícia). A linha da perícia é reconhecida pelo nome do catálogo do livro. */
export const CONCENTRATION_STAMINA = { ranks: 10, bonus: 3 } as const;
export const concentrationBonus = (skills: readonly { name: string; ranks: number | null }[] | undefined): number =>
  (skills ?? []).some(k => normalizeTag(k.name) === normalizeTag("Concentração") && (k.ranks ?? 0) >= CONCENTRATION_STAMINA.ranks) ? CONCENTRATION_STAMINA.bonus : 0;
export type { Calculation, CalculationInput } from "./calculation.js";
export interface AbilityCalculation extends Calculation {
  base: OptionalNumber; sizeAdjustment: OptionalNumber; score: OptionalNumber; cap: OptionalNumber; aboveCap: boolean;
  /** 1.1.0: valor base = base digitada + raça/subtipo + tamanho, SEM bônus de itens, magias ou efeitos (esses ficam em `score`). Só ele conta para os pontos de graduação por nível; todo o resto da ficha usa o valor total (`score`/`value`). */
  baseScore: OptionalNumber;
  /** Modificador calculado sobre `baseScore`. */
  baseValue: OptionalNumber;
}
export interface ActorDerived {
  abilities: Record<AbilityId, AbilityCalculation>;
  ac: Calculation; touchAC: Calculation; bba: Calculation;
  fortitude: Calculation; reflex: Calculation; will: Calculation;
  staminaMax: Calculation; hpMax: Calculation; speed: Calculation; initiative: Calculation;
  hpCon: Calculation; hpConExtra: Calculation; hitDice: Calculation; hpGrants: Calculation[];
}
export interface SaveAttributePolicy { mode: "highest" | "fixed"; abilities: readonly AbilityId[] }
export const SAVE_ATTRIBUTES: Record<"fortitude" | "reflex" | "will", SaveAttributePolicy> = {
  fortitude: { mode: "highest", abilities: ["str", "con"] },
  reflex: { mode: "highest", abilities: ["dex", "int"] },
  will: { mode: "highest", abilities: ["wis", "cha"] }
};
export function abilityModifier(score: OptionalNumber): Calculation {
  return calculation(approvedRule("F1-R-ABILITY", "F1-Q-02", 5, 6, 7), [input("attribute", score)], values =>
    halfFloor({ value: values[0]! - 10 }));
}
export function standardBba(level: number | null): Calculation {
  if (level !== null && (!Number.isSafeInteger(level) || level < 1 || level > 20)) throw new RangeError("DNDCONCEPT.ErrorLevel");
  return calculation(approvedRule("F1-R-BBA", "F1-Q-05", 14), [input("identity.level", level)], ([n]) => STANDARD_BBA[n! - 1]!);
}
export function savingThrow(base: number | null, modifiers: Record<AbilityId, number | null>, policy: SaveAttributePolicy,
  size: number | null, direct: number, id: "fortitude" | "reflex" | "will"): Calculation {
  if (!policy.abilities.length || !["highest", "fixed"].includes(policy.mode) ||
      (policy.mode === "fixed" && policy.abilities.length !== 1) || policy.abilities.some(id => !ABILITIES.includes(id))) {
    throw new TypeError("DNDCONCEPT.ErrorAttribute");
  }
  const selected = calculation(approvedRule("F1-R-SAVE", "F1-Q-01", 6, 7, 15),
    policy.abilities.map(id => input(id, modifiers[id], "derived.abilities." + id)), values => Math.max(...values));
  const result = calculation(approvedRule("F1-R-SAVE", "F1-Q-01", 6, 7, 14, 15),
    [input("base", base, "system.bases." + id), input("attribute", selected.value, "highest: " + policy.abilities.join(",")),
      input("size", size, "player.R95.p14"), input("direct", direct, "system.direct." + id)], sum);
  result.steps = [selected];
  return result;
}
export type StatSelector = Exclude<ModifierSelector, `check.${string}`>;
export type StatTransform = (selector: StatSelector, value: Calculation) => Calculation;
export function deriveActor(data: ActorData, transform?: StatTransform): ActorDerived {
  const apply: StatTransform = transform ?? ((_selector, value) => value);
  if (data.identity.level !== null && (!Number.isSafeInteger(data.identity.level) || data.identity.level < 1 || data.identity.level > 20)) {
    throw new RangeError("DNDCONCEPT.ErrorLevel");
  }
  if (data.bases.speed !== null && (!Number.isFinite(data.bases.speed) || data.bases.speed < 0)) {
    throw new RangeError("DNDCONCEPT.ErrorNonNegative");
  }
  const size = sizeRule(data.identity.size);
  const abilities = Object.fromEntries(ABILITIES.map(id => {
    const physical = ["str", "dex", "con"].includes(id);
    const adjustment = physical ? size?.adjustments[id as "str" | "dex" | "con"] ?? null : 0;
    const rawScore = calculation(approvedRule("F1-R-SIZE", "F1-Q-04", 14),
      [input("abilities." + id + ".base", data.abilities[id].base), input("size", adjustment, "player.R95.p14")], sum);
    const effective = apply(`ability.${id}.score`, rawScore);
    const modifier = abilityModifier(effective.value);
    const baseMod = abilityModifier(rawScore.value);
    const cap = size && physical ? size.physicalCaps[id as "str" | "dex" | "con"] : null;
    return [id, { ...modifier, inputs: [...effective.inputs, ...modifier.inputs], base: data.abilities[id].base,
      sizeAdjustment: adjustment, score: effective.value, baseScore: rawScore.value, baseValue: baseMod.value, cap, aboveCap: cap !== null && effective.value !== null && effective.value > cap,
      ...(effective.modifierResolution ? { modifierResolution: effective.modifierResolution } : {}),
      ...(effective.predicateResults ? { predicateResults: effective.predicateResults } : {}),
      ...(effective.integrationIssues ? { integrationIssues: effective.integrationIssues } : {}) }];
  })) as ActorDerived["abilities"];
  const dex = abilities.dex.value;   // CA de toque não tem limite de Destreza de armadura (livro p.13: 10 + Des + tamanho + deflexão + sorte)
  const dexAc = dex !== null && data.dexCap !== undefined && data.dexCap !== null ? Math.min(dex, data.dexCap) : dex;
  const con = abilities.con.value;   // 28/12/2026 (Lucas): PV, estamina, iniciativa, resistências… usam o valor TOTAL (base + itens/habilidades). Só os pontos de graduação por nível usam o valor base.
  const armorInputs = [input("constant", 10, "F1-R-AC"), input("dex", dex, "derived.abilities.dex"),
    input("size", size?.ac ?? null, "player.R95.p14"), input("deflection", data.bases.deflection, "system.bases.deflection"), input("luck", data.bases.luck, "system.bases.luck")];
  const touch = apply("touchAC", calculation(rule("F1-R-TOUCH", 14), armorInputs, ([, dex, size, deflection, luck]) =>
    touchAC({ dex: dex!, size: size!, deflection: deflection!, luck: luck! })));
  const acInputs = [armorInputs[0]!, input("dex", dexAc, "derived.abilities.dex" + (dexAc !== dex ? " (limitado pela armadura)" : "")), ...armorInputs.slice(2)];
  const ac = apply("ac", calculation(rule("F1-R-AC", 11, 14), [...acInputs, input("armor", data.bases.armor, "system.bases.armor"),
    input("shield", data.bases.shield, "system.bases.shield"), input("naturalArmor", data.bases.naturalArmor, "system.bases.naturalArmor")], sum));
  if (!["auto", "base", "total"].includes(data.bbaMode)) throw new TypeError("DNDCONCEPT.ErrorBbaMode");
  const bbaBase = data.bbaMode === "auto" ? standardBba(data.identity.level) :
    calculation(approvedRule("F1-R-BBA", "F1-Q-05", 14), [input("bases.bba", data.bases.bba)], sum);
  const bbaRaw = calculation(approvedRule("F1-R-BBA", "F1-Q-05", 14), [
    input("base", bbaBase.value, data.bbaMode === "auto" ? "player.R95.p14.table" : "system.bases.bba"),
    ...(data.bbaMode === "total" ? [] : [input("size", size?.bba ?? null, "player.R95.p14"),
      input("direct.bbaSubtype", data.direct.bbaSubtype), input("direct.bbaOther", data.direct.bbaOther)])
  ], sum);
  const bba = apply("bba", bbaRaw);
  /** Estamina (p.12): usa o BBA da ficha (classe, nível, tamanho, campos diretos). Bônus e penalidades temporários (posturas, magias, ferimentos, medo…) NÃO mudam a estamina máxima (ajuste de 23/12/2026, pedido de Lucas: Lutar na Ofensiva dava +1 de estamina). */
  const bbaForStamina = bba.value === null ? null : (bbaRaw.value ?? bba.value);
  const modifiers = Object.fromEntries(ABILITIES.map(id => [id, abilities[id].value])) as Record<AbilityId, number | null>;
  bba.steps = [bbaBase];
  const fortitude = apply("fortitude", savingThrow(data.bases.fortitude, modifiers, SAVE_ATTRIBUTES.fortitude, size?.fortitude ?? null, data.direct.fortitude, "fortitude"));
  const reflex = apply("reflex", savingThrow(data.bases.reflex, modifiers, SAVE_ATTRIBUTES.reflex, size?.reflex ?? null, data.direct.reflex, "reflex"));
  const will = apply("will", savingThrow(data.bases.will, modifiers, SAVE_ATTRIBUTES.will, 0, data.direct.will, "will"));
  const staminaInputs = [input("size", size ? STAMINA_BASE[data.identity.size as SizeId] : null, "player.R95.p12"),
    input("con", con, "derived.abilities.con"), input("bases.fortitude", data.bases.fortitude),
    input("bases.will", data.bases.will), input("bba", bbaForStamina, "derived.bba (penalidades temporárias não reduzem a estamina)"),
    ...ABILITIES.map(id => input(id, abilities[id].value, "derived.abilities." + id)), input("skill.concentracao", concentrationBonus(data.skills), "player.R95.skill.concentracao")];
  const staminaMax = apply("staminaMax", calculation(rule("F1-R-STAMINA", 12), staminaInputs, () => stamina({
    size: data.identity.size, con: con!, fortBase: data.bases.fortitude!, willBase: data.bases.will!, bba: bbaForStamina!,
    abilityMods: ABILITIES.map(id => abilities[id].value!)
  }) + concentrationBonus(data.skills)));
  if (!["manual", "grants"].includes(data.hpMode)) throw new TypeError("DNDCONCEPT.ErrorHitDie");
  const hp = hitPointSummary(data, con, (size?.bonusDice ?? 0) > 0, data.hpFirstLevelAbility ? abilities[data.hpFirstLevelAbility].value : null);
  const speedValue = data.bases.speed ?? size?.speed ?? null;
  const speed = calculation(rule("F1-R-SIZE", 14), [input("speed", speedValue,
    data.bases.speed !== null ? "system.bases.speed" : "player.R95.p14")], values => values[0]!, [], true);
  const initiative = apply("initiative", calculation(rule("F1-R-INITIATIVE", 344), [input("dex", dex, "derived.abilities.dex"), input("direct.initiative", data.direct.initiative ?? 0, "system.direct.initiative")], sum));
  return { abilities, ac, touchAC: touch, bba, fortitude, reflex, will,
    staminaMax, hpMax: apply("hpMax", hp.maximum), hpCon: hp.standardCon, hpConExtra: hp.exceptionCon, hitDice: hp.dice, hpGrants: hp.grants, speed, initiative };
}

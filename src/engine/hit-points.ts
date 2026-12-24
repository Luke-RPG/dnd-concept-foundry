import { halfFloor } from "./base-rules.js";
import { rule, approvedRule } from "./rules.js";
import { calculation, input, sum, type Calculation } from "./calculation.js";
import type { ActorData, HitDieGrant } from "../data/contracts.js";

/** Resolve uma concessão já rolada/informada; não lança dados nem progride personagens. */
export function hitDieContribution(faces: number, rolled: number | null, firstLevel: boolean): Calculation {
  if (!Number.isSafeInteger(faces) || faces < 2 || typeof firstLevel !== "boolean") {
    throw new TypeError("DNDCONCEPT.ErrorHitDie");
  }
  if (rolled !== null && (!Number.isSafeInteger(rolled) || rolled < 1 || rolled > faces)) {
    throw new RangeError("DNDCONCEPT.ErrorHitDie");
  }
  const value = firstLevel ? faces : rolled === null ? null : Math.max(halfFloor({ value: faces }), rolled);
  return { value, rule: rule("F1-R-HP", 4, 10), pending: value === null ? ["hitDieRoll"] : [], inputs: [
    { id: "faces", value: faces, source: "manual.hitDie" },
    { id: "rolled", value: rolled, source: "manual.hitDieRoll" },
    { id: "firstLevel", value: firstLevel ? 1 : 0, source: "manual.firstLevel" }
  ] };
}

export function validateHitDieGrant(grant: HitDieGrant): void {
  if (!["level", "race", "size", "special"].includes(grant.origin) ||
      !["explicit", "first", "subsequent"].includes(grant.policy)) throw new TypeError("DNDCONCEPT.ErrorHitDie");
  if (grant.level !== null && (!Number.isSafeInteger(grant.level) || grant.level < 1 || grant.level > 20)) throw new RangeError("DNDCONCEPT.ErrorLevel");
  if ((grant.count !== null && (!Number.isSafeInteger(grant.count) || grant.count < 1)) ||
      (grant.faces !== null && (!Number.isSafeInteger(grant.faces) || grant.faces < 2))) throw new RangeError("DNDCONCEPT.ErrorHitDie");
  if (!Array.isArray(grant.results) || grant.results.some(value => !Number.isSafeInteger(value) || value < 1 || (grant.faces !== null && value > grant.faces))) throw new RangeError("DNDCONCEPT.ErrorHitDie");
  if (grant.count !== null && grant.results.length > grant.count) throw new RangeError("DNDCONCEPT.ErrorHitDieCount");
  if (["special", "size"].includes(grant.origin) && grant.policy !== "explicit") throw new Error("DNDCONCEPT.ErrorSpecialHitDie");
  if (grant.level !== null && ((grant.policy === "first" && grant.level !== 1) || (grant.policy === "subsequent" && grant.level === 1))) throw new Error("DNDCONCEPT.ErrorHitDiePolicy");
}

export function grantContribution(grant: HitDieGrant): Calculation {
  validateHitDieGrant(grant);
  const pending = grant.source.trim() ? [] : ["hitDieSource"];
  if (grant.policy !== "first" && grant.count !== grant.results.length) pending.push("hitDieResults");
  if (grant.level === null) pending.push("hitDieLevel");
  return calculation(rule("F1-R-HP", 4, 10), [input("count", grant.count, grant.id), input("faces", grant.faces, grant.id)],
    ([count, faces]) => grant.policy === "first" ? count! * hitDieContribution(faces!, null, true).value! :
      sum(grant.results.map(result => grant.policy === "subsequent" ? hitDieContribution(faces!, result, false).value! : result)), pending);
}

/** Mente/Sabedoria sobre Matéria (ADR-071): no 1º nível o modificador de Int/Sab substitui o de Con só no PV. Devolve a diferença (alternativo − Con) aplicada uma vez; null se faltar dado. */
export const firstLevelSwapDelta = (conMod: number | null, altMod: number | null): number | null => conMod === null || altMod === null ? null : altMod - conMod;
export function hitPointSummary(data: ActorData, con: number | null, sizeConPending: boolean, altMod: number | null = null): {
  maximum: Calculation; standardCon: Calculation; exceptionCon: Calculation; dice: Calculation; grants: Calculation[];
} {
  const grants = data.hpGrants.map(grantContribution);
  const useGrants = data.hpMode === "grants";
  const base = calculation(rule("F1-R-HP", 10), useGrants ? grants.map((grant, i) => input(data.hpGrants[i]!.id, grant.value, data.hpGrants[i]!.source)) :
    [input("bases.hp", data.bases.hp)], sum, useGrants && !grants.length ? ["hitDieGrants"] : []);
  const dice = calculation(rule("F1-R-HP", 10), useGrants ? data.hpGrants.map(grant => input(grant.id, grant.count, grant.source)) :
    [input("bases.hitDice", data.bases.hitDice)], sum);
  const standardCon = calculation(approvedRule("F1-R-HP", "F1-Q-03", 7, 10),
    [input("identity.level", data.identity.level), input("con", con, "derived.abilities.con")], ([level, modifier]) => level! * modifier!);
  const exceptionCon = calculation(approvedRule("F1-R-HP", "F1-Q-03", 7, 10),
    [input("direct.hpConApplications", data.direct.hpConApplications), input("con", con, "derived.abilities.con")],
    ([applications, modifier]) => applications! * modifier!,
    data.direct.hpConApplications !== 0 && !data.direct.hpConSource.trim() ? ["hpConSource"] : []);
  const swap = data.hpFirstLevelAbility ? firstLevelSwapDelta(con, altMod) : 0;
  const maximum = calculation(approvedRule("F1-R-HP", "F1-Q-03", 7, 10, 14), [input("firstLevelSwap", swap, "talento: mod. de Int/Sab no lugar do de Con no 1º nível"), input("hitDiceSum", base.value, useGrants ? "system.hpGrants" : "system.bases.hp"),
    input("standardCon", standardCon.value, "level × CON"), input("exceptionCon", exceptionCon.value, data.direct.hpConSource),
    input("direct.hpOther", data.direct.hpOther, data.direct.hpOtherSource)], sum,
    data.direct.hpOther !== 0 && !data.direct.hpOtherSource.trim() ? ["hpOtherSource"] : []);
  if (sizeConPending || data.hpGrants.some(grant => grant.origin === "size")) maximum.warnings = ["sizeConPending"];
  maximum.steps = [base, standardCon, exceptionCon, ...grants];
  return { maximum, standardCon, exceptionCon, dice, grants };
}

/** ADR-072: descanso longo recupera o modificador de Constituição em PV (mínimo 1); Hibernar e Descanso de Urso dobram. Nunca passa do máximo. */
export function restHealing(conMod: number, doubled: boolean, current: number, max: number, hibernateScore: number | null = null): number {
  // Livro (talento Hibernar): «o dobro do seu valor de constituição» (não do modificador); o texto «Normal» confirma que o modificador é o padrão.
  const base = hibernateScore !== null ? Math.max(1, Math.trunc(hibernateScore) * 2) : Math.max(1, Math.trunc(conMod)) * (doubled ? 2 : 1);
  return Math.max(0, Math.min(base, max - current));
}

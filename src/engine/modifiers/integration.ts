import { ABILITIES, type ActorData } from "../../data/contracts.js";
import { deriveActor, SAVE_ATTRIBUTES, type ActorDerived, type StatSelector } from "../stats.js";
import { makeCheck, skillCalculation, validateCheckOptions, type CheckDescriptor, type CheckOptions, type CheckSpec } from "../checks.js";
import { input, type Calculation } from "../calculation.js";
import { object, list, fail, id, safeNumber, type Diagnostic } from "../data-validation.js";
import { validateModifierBatch, type ModifierContribution } from "./contracts.js";
import { resolveModifiers } from "./resolver.js";
import { evaluateScopedPredicateBatch, combineActivation } from "../predicates/evaluator.js";
import type { PredicateResult } from "../predicates/contracts.js";
import type { ContextIdentity } from "../context-identity.js";

interface Entry { contribution: ModifierContribution; predicate: PredicateResult; partition: "separate" | "unknown"; check?: CheckDescriptor }
function descriptor(input: unknown): CheckDescriptor {
  const d = object(input, "$.check", ["kind", "ability", "skillId", "save"], ["kind"]);
  switch (d.kind) {
    case "d20": case "initiative": object(d, "$.check", ["kind"]); return { kind: d.kind };
    case "ability": object(d, "$.check", ["kind", "ability"]); if (!ABILITIES.includes(d.ability as never)) fail("ability", "$.check", "Atributo desconhecido."); return { kind: d.kind, ability: d.ability as typeof ABILITIES[number] };
    case "save": object(d, "$.check", ["kind", "save"]); if (!["fortitude", "reflex", "will"].includes(d.save as string)) fail("save", "$.check", "Resistência desconhecida."); return { kind: d.kind, save: d.save as "fortitude" | "reflex" | "will" };
    case "skill": object(d, "$.check", ["kind", "skillId", "ability"]); if (!ABILITIES.includes(d.ability as never)) fail("ability", "$.check", "Informe o atributo efetivamente escolhido."); return { kind: d.kind, skillId: id(d.skillId, "$.check.skillId"), ability: d.ability as typeof ABILITIES[number] };
    default: return fail("check", "$.check", "Descritor desconhecido.");
  }
}
function entriesOf(options: unknown): Entry[] {
  if (options === undefined) return [];
  const option = object(options, "$.integration", ["subjectId", "entries", "snapshotRevision", "operationId"], ["subjectId", "entries"]);
  const subjectId = id(option.subjectId, "$.integration.subjectId");
  const identity:ContextIdentity={subjectId,...Object.fromEntries(["snapshotRevision","operationId"].filter(k=>Object.hasOwn(option,k)).map(k=>[k,id(option[k],"$.integration."+k)]))};
  const entries = list(option.entries, "$.integration.entries", 256).map((entry, i) => object(entry, `$[${i}]`, ["contribution", "predicate", "context", "partition", "check"], ["contribution", "context"]));
  const batch = validateModifierBatch(entries.map(entry => entry.contribution));
  if (batch.status === "invalid") fail("invalid-modifiers", "$", "Lote de modificadores inválido: " + batch.diagnostics.map(d => d.code + " " + d.path).join(", "));
  const predicates = evaluateScopedPredicateBatch(entries.map((entry,i) => ({ context: entry.context, ...(Object.hasOwn(entry, "predicate") ? { predicate: entry.predicate } : {}),
    identity:{...identity,selector:batch.contributions[i]!.selector,phase:batch.contributions[i]!.phase,instanceId:batch.contributions[i]!.instanceId} })));
  return entries.map((entry, index) => {
    const contribution = batch.contributions[index]!; const predicate = predicates[index]!;
    if (predicate.status === "invalid") {const d=predicate.diagnostics[0]!;fail(d.code,d.path,d.message);}
    if (entry.partition !== undefined && entry.partition !== "separate" && entry.partition !== "unknown") fail("partition", `$[${index}]`, "Partição deve ser separate ou unknown.");
    const check = contribution.phase === "check" ? descriptor(entry.check) : undefined;
    if (check && (check.kind === "d20" || contribution.selector !== `check.${check.kind}`)) fail("check-selector", `$[${index}]`, "Descritor não corresponde ao seletor contextual.");
    if (!check && Object.hasOwn(entry, "check")) fail("check-phase", `$[${index}]`, "Descritor contextual não pertence à fase permanente.");
    const activation=combineActivation(contribution.activation,predicate)!;
    return { contribution: { ...contribution, activation }, predicate, partition: entry.partition === "separate" ? "separate" : "unknown", ...(check ? { check } : {}) };
  });
}
function extend(data: ActorData, selector: StatSelector | `check.${string}`, base: Calculation, entries: readonly Entry[], extraIssues: readonly Diagnostic[] = []): Calculation {
  if (!entries.length) return base;
  const resolution = resolveModifiers({ selector, phase: selector.startsWith("check.") ? "check" : "stat" }, entries.map(e => e.contribution));
  const needed = entries.filter(e => e.contribution.activation.state !== "inactive");
  const issues: Diagnostic[] = [...extraIssues];
  const issue = (code: string, message: string) => issues.push({ code, path: selector, message });
  const trace = { modifierResolution: resolution, predicateResults: Object.fromEntries([...entries].sort((a,b)=>a.contribution.id < b.contribution.id ? -1 : 1).map(e => [e.contribution.id, e.predicate])) };
  if (selector === "bba" && data.bbaMode === "total") return { ...base, ...trace, integrationIssues: [{ code: "consolidated-bba", path: selector, message: "Modo total preservado; contribuição direta F2 não integrada." }] };
  if (needed.some(e => e.partition !== "separate")) issue("unproven-partition", "Origem não comprovadamente separada dos ajustes anteriores.");
  if (needed.some(e => e.contribution.bonusType === "size")) issue("external-size", "Tamanho externo não integrado; ajuste estrutural F1 preservado.");
  if (selector === "touchAC" && needed.some(e => ["armor", "shield", "naturalArmor"].includes(e.contribution.bonusType!))) issue("touch-type", "Armadura, escudo e armadura natural não são elegíveis ao toque.");
  if (selector === "ac" || selector === "touchAC") {
    const fields = selector === "ac" ? ["armor", "shield", "naturalArmor", "deflection", "luck"] as const : ["deflection", "luck"] as const;
    if (needed.some(e => fields.some(key => data.bases[key] !== 0 && (e.contribution.bonusType === key || e.contribution.policy.mode !== "default")))) issue("manual-aggregate", "Componente manual tipado não pode ser combinado automaticamente com esta contribuição.");
  }
  const direct = selector === "bba" ? data.direct.bbaOther !== 0 || data.direct.bbaSubtype !== 0 :
    ["fortitude", "reflex", "will"].includes(selector) ? data.direct[selector as "fortitude" | "reflex" | "will"] !== 0 : false;   // 1.1.0: o PV máximo editado à mão (direct.hpOther) é um ajuste simples por cima de tudo; não bloqueia mais os bônus de itens/talentos (Vitalidade etc.)
  if (needed.length && direct) issue("manual-aggregate", "Ajuste direto agregado exige política de transição antes de combinar novas contribuições.");
  const blocked = issues.length > 0 || resolution.status !== "resolved";
  const net = blocked ? null : resolution.value;
  const value = base.value === null || net === null ? null : safeNumber(BigInt(base.value) + BigInt(net), selector);
  return { ...base, ...trace, value, inputs: [...base.inputs, input("F2." + selector, net, "Concept Core")],
    ...(selector.startsWith("check.")?{steps:[base]}:{}),
    pending: [...base.pending, ...(blocked ? ["F2." + selector] : [])], ...(issues.length ? { integrationIssues: issues } : {}) };
}
function derive(data: ActorData, entries: readonly Entry[]): ActorDerived {
  return deriveActor(data, (selector, base) => extend(data, selector, base, entries.filter(e => e.contribution.selector === selector)));
}
export function deriveActorWithModifiers(data: ActorData, options?: unknown): ActorDerived {
  const entries = entriesOf(options); return entries.length ? derive(data, entries) : deriveActor(data);
}
export type IntegratedCheck = { readonly status: "resolved"; readonly spec: CheckSpec } |
  { readonly status: "pending"|"invalid"; readonly calculation: Calculation };
export function makeCheckWithModifiers(data: ActorData, requested: CheckDescriptor, options: CheckOptions, integration?: unknown): IntegratedCheck {
  const entries = entriesOf(integration);
  if (!entries.length || requested.kind === "d20") return { status: "resolved", spec: makeCheck(data, requested, options) };
  const stats = derive(data, entries);
  const normalized = requested.kind === "skill" ? { ...requested, ability: requested.ability ?? data.skills.find(s => s.id === requested.skillId)?.ability } : requested;
  const target = descriptor(normalized);
  const matching = entries.filter(e => e.check && JSON.stringify(e.check) === JSON.stringify(target));
  validateCheckOptions(options);
  const skill=target.kind==="skill"?data.skills.find(s=>s.id===target.skillId):undefined;
  if(target.kind==="skill"&&!skill)throw new TypeError("DNDCONCEPT.ErrorSkillMissing");
  const base=target.kind==="ability"?stats.abilities[target.ability]:target.kind==="save"?stats[target.save]:target.kind==="initiative"?stats.initiative:
    target.kind==="skill"?skillCalculation({...skill!,ability:target.ability!},stats.abilities[target.ability!]):makeCheck(data,target,options,stats).calculation;
  const abilityIds=target.kind==="save"?SAVE_ATTRIBUTES[target.save].abilities:target.kind==="skill"?[target.ability!]:target.kind==="initiative"?["dex" as const]:[];
  const dependencies=abilityIds.map(id=>stats.abilities[id]).filter(c=>c.modifierResolution!==undefined);
  const baseTrace=dependencies.length?{...base,steps:[...(base.steps??[]),...dependencies]}:base;
  const needed = matching.some(e => e.contribution.activation.state !== "inactive");
  const manual = target.kind === "skill" && data.skills.find(s => s.id === target.skillId)!.base !== 0;
  const issues: Diagnostic[] = needed && (manual || options.situational !== 0) ? [{ code: "manual-context", path: "$.check", message: "Ajuste contextual/manual agregado exige política auditada de composição." }] : [];
  const calculation = extend(data, `check.${target.kind}`, baseTrace, matching, issues);
  if (calculation.value === null) return { status: calculation.modifierResolution?.status==="invalid"?"invalid":"pending", calculation };
  const spec=makeCheck(data,requested,options,stats);
  safeNumber(BigInt(calculation.value) + BigInt(options.situational), "$.check.total");
  return { status: "resolved", spec: { ...spec, base: calculation.value, calculation,
    parts: matching.length ? [...spec.parts, { labelKey: "DNDCONCEPT.CoreModifiers", value: safeNumber(BigInt(calculation.value) - BigInt(spec.base), "$.check.context") }] : spec.parts } };
}

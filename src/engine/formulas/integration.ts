import type { ActorData, AbilityId } from "../../data/contracts.js";
import { deriveActor, type ActorDerived, type StatSelector } from "../stats.js";
import { STAT_SELECTORS } from "../modifiers/catalog.js";
import { object, list, id, fail, diagnostic, type Diagnostic } from "../data-validation.js";
import { validateModifierBatch, type ModifierContribution } from "../modifiers/contracts.js";
import { deriveActorWithModifiers, makeCheckWithModifiers } from "../modifiers/integration.js";
import type { CheckDescriptor, CheckOptions } from "../checks.js";
import { evaluateScopedPredicate, combineActivation, validatePredicateContext } from "../predicates/evaluator.js";
import { collectNumericContext } from "./selectors.js";
import { formulaReferences, validateFormula, validateNumericContext, evaluateFormula } from "./evaluator.js";
import { NUMERIC_KEYS, type NumericKey, type Formula, type FormulaResult, type NumericContext } from "./contracts.js";
import { orderDependencies, type DependencyNode, type DependencyOrder } from "./dependencies.js";
import { contextIdentityIssues, type ContextIdentity } from "../context-identity.js";

function numericDependencies(key: NumericKey): NumericKey[] {
  if (key.endsWith(".base") || key === "source.level" || key === "source.classLevel") return [];
  if (key.endsWith(".score")) return [key.replace(/\.score$/, ".base") as NumericKey];
  if (key.endsWith(".mod")) return [key.replace(/\.mod$/, ".score") as NumericKey];
  const mod = (a: string) => `source.ability.${a}.mod` as NumericKey;
  switch (key) {
    case "source.fortitude": return [mod("str"),mod("con")];
    case "source.reflex": return [mod("dex"),mod("int")];
    case "source.will": return [mod("wis"),mod("cha")];
    case "source.ac": case "source.touchAC": case "source.initiative": return [mod("dex")];
    case "source.hpMax": return ["source.level",mod("con")];
    case "source.staminaMax": return ["source.bba",...(["str","dex","con","int","wis","cha"].map(mod))];
    case "source.bba": return ["source.level"];
    default: return [];
  }
}
function target(c: ModifierContribution): NumericKey | null {
  return c.phase === "check" ? null : `source.${c.selector}` as NumericKey;
}
interface FormulaEntry { data: Record<string, unknown>; contribution: ModifierContribution; formula?: Formula; numericContext?: NumericContext; numericIssues:readonly Diagnostic[]; required: boolean }
type ComponentStatus="resolved"|"pending"|"invalid";
function complete(derived:ActorDerived,formulas:Readonly<Record<string,FormulaResult>>,graph:DependencyOrder,integration:unknown,diagnostics:readonly Diagnostic[]){
  const failed=new Set([...graph.blocked,...diagnostics.map(d=>d.path),...Object.entries(formulas).filter(([,r])=>r.status==="invalid").map(([id])=>id)]);
  let changed=true;while(changed){changed=false;for(const node of graph.nodes)if(!failed.has(node.id)&&node.dependsOn.some(id=>failed.has(id))){failed.add(node.id);changed=true;}}
  const components=Object.fromEntries(STAT_SELECTORS.map(selector=>{
    const ability=selector.startsWith("ability.")?selector.split(".")[1] as AbilityId:null;
    const calc=ability?derived.abilities[ability]:derived[selector as Exclude<StatSelector,`ability.${string}`>];
    const value=ability?derived.abilities[ability].score:calc.value;
    const ignored=calc.integrationIssues?.some(d=>d.code==="consolidated-bba");
    const status:ComponentStatus=failed.has("source."+selector)||(!ignored&&calc.modifierResolution?.status==="invalid")?"invalid":value===null||calc.value===null?"pending":"resolved";
    return [selector,{status,value:status==="resolved"?value:null}];
  })) as Record<StatSelector,{status:ComponentStatus;value:number|null}>;
  const status:ComponentStatus=diagnostics.length||graph.status!=="ok"||Object.values(formulas).some(r=>r.status==="invalid")||Object.values(components).some(c=>c.status==="invalid")?"invalid":
    Object.values(formulas).some(r=>r.status==="pending")||Object.values(components).some(c=>c.status==="pending")?"pending":"resolved";
  return {status,derived,formulas,graph,integration,diagnostics,components};
}
/** Grafo efêmero inclui dependências F1 sem reimplementar suas fórmulas. */
export function deriveActorWithFormulas(data: ActorData, input?: unknown) {
  if (input === undefined) return complete(deriveActor(data),{},orderDependencies([]),undefined,[]);
  const options = object(input, "$.integration", ["subjectId", "snapshotRevision", "operationId", "entries"], ["subjectId", "entries"]);
  const subjectId = id(options.subjectId, "$.integration.subjectId");
  const identity:ContextIdentity={subjectId,...Object.fromEntries(["snapshotRevision","operationId"].filter(k=>Object.hasOwn(options,k)).map(k=>[k,id(options[k],"$.integration."+k)]))};
  const raw = list(options.entries, "$.entries", 256).map((e,i)=>object(e, `$[${i}]`, ["contribution","context","partition","predicate","check","formula","numericContext"], ["contribution","context"]));
  const validated = validateModifierBatch(raw.map(e=>e.contribution));
  if (validated.status === "invalid") fail("invalid-modifiers", "$", "Lote inválido antes da avaliação de fórmulas.");
  const budget = { visits: 0 };
  const entries: FormulaEntry[] = raw.map((entry,i)=>{
    const c = validated.contributions[i]!; const context = validatePredicateContext(entry.context);
    if (context.subjectId !== subjectId || context.phase !== c.phase || context.selector !== c.selector) fail("context-query", `$[${i}]`, "Contexto incompatível.");
    const predicate = evaluateScopedPredicate(entry.predicate, context,{...identity,phase:c.phase,selector:c.selector,instanceId:c.instanceId});
    if (predicate.status === "invalid") {const d=predicate.diagnostics[0]!;fail(d.code,d.path,d.message);}
    const activation = combineActivation(c.activation,predicate)!;
    const numericContext = Object.hasOwn(entry,"numericContext") ? validateNumericContext(entry.numericContext) : undefined;
    const numericIssues=numericContext?contextIdentityIssues(numericContext,{...identity,phase:c.phase,instanceId:c.instanceId},
      entry.formula!==undefined&&formulaReferences(entry.formula).length?["snapshotRevision",...(identity.operationId!==undefined||numericContext.operationId!==undefined?["operationId" as const]:[])]:[]):[];
    const crossIssues=numericContext?contextIdentityIssues(numericContext,context):[];
    const mismatch=[...numericIssues,...crossIssues].find(d=>d.code==="context-mismatch");if(mismatch)fail(mismatch.code,mismatch.path,mismatch.message);
    const formula = Object.hasOwn(entry,"formula") ? validateFormula(entry.formula,budget) : undefined;
    if (formula && c.value !== null) fail("formula-value", `$[${i}]`, "Contribuição com fórmula deve receber value null; não usar resultado antigo.");
    return { data: Object.fromEntries(Object.entries(entry).filter(([k])=>!["formula","numericContext"].includes(k))), contribution: { ...c, activation },
      ...(formula ? { formula } : {}), ...(numericContext ? { numericContext } : {}),numericIssues, required: activation.state !== "inactive" && !(c.selector === "bba" && data.bbaMode === "total") };
  }).sort((a,b)=>a.contribution.id < b.contribution.id ? -1 : 1);
  const formulaEntries = entries.filter(e=>e.formula);
  const dOptions = (chosen: readonly FormulaEntry[]) => ({ ...identity, entries: chosen.map(e=>({ ...e.data, contribution: e.contribution })) });
  if (!formulaEntries.length) return complete(deriveActorWithModifiers(data,dOptions(entries)),{},orderDependencies([]),dOptions(entries),[]);
  const revision = id(options.snapshotRevision,"$.integration.snapshotRevision");
  for (const entry of formulaEntries) if (entry.numericContext?.snapshotRevision !== undefined && entry.numericContext.snapshotRevision !== revision) fail("snapshot-revision", "$", "Contexto de fórmula pertence a outra revisão.");
  const nodes: DependencyNode[] = NUMERIC_KEYS.filter(k=>k!=="source.classLevel").map(k=>({ id:k,subjectId,phase:"stat",selector:k,discriminant:null,
    dependsOn:[...numericDependencies(k),...formulaEntries.filter(e=>e.required&&target(e.contribution)===k).map(e=>e.contribution.id)] }));
  for (const entry of formulaEntries) nodes.push({ id:entry.contribution.id, subjectId, phase:entry.contribution.phase, selector:entry.contribution.selector,
    discriminant:entry.contribution.id, dependsOn:entry.required ? formulaReferences(entry.formula).filter(k=>k!=="source.classLevel") : [] });
  const graph = orderDependencies(nodes);
  if (graph.status === "invalid") fail("invalid-graph","$",graph.diagnostics.map(d=>d.code).join(", "));
  const results: Record<string, FormulaResult> = {}; const computed = new Map<NumericKey, number|null>(); const diagnostics: Diagnostic[] = [];
  const map = new Map(nodes.map(n=>[n.id,n])); const evaluationBudget = { visits: 0 };
  function ancestors(nodeId: string, result = new Set<string>()): Set<string> { if (result.has(nodeId)) return result; result.add(nodeId); for (const dep of map.get(nodeId)!.dependsOn) ancestors(dep,result); return result; }
  function snapshot(chosen: readonly FormulaEntry[]) { return collectNumericContext(data,deriveActorWithModifiers(data,dOptions(chosen)),{subjectId,phase:"stat",snapshotRevision:revision}); }
  for (const nodeId of graph.order) {
    const formulaEntry = formulaEntries.find(e=>e.contribution.id===nodeId);
    if (formulaEntry) {
      const entry = formulaEntry;
      if (!entry.required) continue;
      const base = entry.numericContext ?? { ...identity,subjectId,phase:entry.contribution.phase,values:{},snapshotRevision:revision };
      const values = { ...base.values };
      for (const [key,value] of computed) values[key] = value === null ? {state:"unknown",reason:"Dependência pendente."} : {state:"known",value,origin:key};
      const evaluated:FormulaResult = entry.numericIssues.length?{status:"pending",value:null,nodes:[],references:formulaReferences(entry.formula),diagnostics:entry.numericIssues}:evaluateFormula(entry.formula,{...base,values},evaluationBudget); results[entry.contribution.id] = evaluated;
      entry.contribution = {...entry.contribution,value:evaluated.value};
    } else {
      const key = nodeId as NumericKey; const relevant = ancestors(nodeId);
      const chosen = entries.filter(e=>target(e.contribution)!==null && relevant.has(target(e.contribution)!));
      try { const value = snapshot(chosen).values[key]; computed.set(key,value?.state === "known" ? value.value : null); }
      catch (error) {
        diagnostics.push({...diagnostic(error),path:nodeId}); computed.set(key,null);
        for (const entry of chosen.filter(e=>target(e.contribution)===key && e.required)) entry.contribution = {...entry.contribution,value:null};
      }
    }
  }
  for (const entry of formulaEntries) if (entry.required && !Object.hasOwn(results,entry.contribution.id)) {
    results[entry.contribution.id] = {status:"invalid",value:null,nodes:[],references:formulaReferences(entry.formula),diagnostics:graph.diagnostics};
    entry.contribution = {...entry.contribution,value:null};
  }
  const derived: ActorDerived = deriveActorWithModifiers(data,dOptions(entries));
  return complete(derived,results,graph,dOptions(entries),diagnostics);
}
export function makeCheckWithFormulas(data: ActorData, descriptor: CheckDescriptor, options: CheckOptions, integration?: unknown) {
  const result = deriveActorWithFormulas(data,integration);
  const check=makeCheckWithModifiers(data,descriptor,options,result.integration);
  const status:ComponentStatus=result.status==="invalid"||check.status==="invalid"?"invalid":result.status==="pending"||check.status==="pending"?"pending":"resolved";
  return { ...result,status,check };
}

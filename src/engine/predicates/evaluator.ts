import { object, list, fail, integer, id, textValue, diagnostic,type Diagnostic } from "../data-validation.js";
import { isModifierPhase, isModifierSelector, selectorPhase } from "../modifiers/catalog.js";
import { validateModifierBatch, type ModifierActivation } from "../modifiers/contracts.js";
import { resolveModifiers, type ModifierQuery } from "../modifiers/resolver.js";
import { FACT_CATALOG, PREDICATE_LIMITS as L, isFactKey, type FactKey } from "./catalog.js";
import type { Predicate, PredicateContext, PredicateNode, PredicateResult, Truth } from "./contracts.js";
import { contextIdentityIssues,validateContextIdentity,type ContextIdentity,type ContextField } from "../context-identity.js";

function scalar(value: unknown, type: string, path: string): boolean | number | string {
  if (type === "number") return integer(value, path);
  if (type === "string") return id(value, path);
  if (type !== "boolean" || typeof value !== "boolean") fail("fact-type", path, "Tipo incompatível com o fato.");
  return value;
}
export function validatePredicateContext(input: unknown): PredicateContext {
  const c = object(input, "$.context", ["phase", "selector", "subjectId", "facts", "operationId", "snapshotRevision", "instanceId"], ["phase", "selector", "subjectId", "facts"]);
  if (!isModifierPhase(c.phase) || !isModifierSelector(c.selector) || selectorPhase(c.selector) !== c.phase) fail("phase", "$.context", "Seletor e fase incompatíveis.");
  const subjectId = id(c.subjectId, "$.context.subjectId");
  const facts = object(c.facts, "$.context.facts", Object.keys(FACT_CATALOG), []);
  if (Object.keys(facts).length > L.facts) fail("limit", "$.context.facts", "Excesso de fatos.");
  const clean: Partial<Record<FactKey, import("./contracts.js").Fact>> = {};
  for (const [key, raw] of Object.entries(facts)) {
    if (!isFactKey(key) || !(FACT_CATALOG[key].phases as readonly string[]).includes(c.phase)) fail("phase", `$.context.facts.${key}`, "Fato indisponível nesta fase.");
    const f = object(raw, `$.context.facts.${key}`, ["state", "value", "reason"], ["state"]);
    if (f.state === "unknown") {
      object(f, key, ["state", "reason"]); clean[key] = { state: "unknown", reason: textValue(f.reason, key) };
    } else if (f.state === "known") {
      object(f, key, ["state", "value"]);
      const type = FACT_CATALOG[key].type;
      clean[key] = { state: "known", value: type === "collection" ? list(f.value, key, L.collection).map(v => id(v, key)) : scalar(f.value, type, key) };
    } else fail("fact-state", key, "Estado do fato desconhecido.");
  }
  return { phase: c.phase, selector: c.selector, subjectId, facts: clean,
    ...(Object.hasOwn(c, "instanceId") ? { instanceId: id(c.instanceId, "$.context.instanceId") } : {}),
    ...(Object.hasOwn(c, "operationId") ? { operationId: id(c.operationId, "$.context.operationId") } : {}),
    ...(Object.hasOwn(c, "snapshotRevision") ? { snapshotRevision: id(c.snapshotRevision, "$.context.snapshotRevision") } : {}) };
}
function tree(input: unknown, phase: string, budget: { nodes: number; total: number }, ancestors: Set<unknown>, path = "$", depth = 1): Predicate {
  if (depth > L.depth || ++budget.nodes > L.nodes || ++budget.total > L.visits) fail("limit", path, "Árvore excede o orçamento operacional.");
  if (ancestors.has(input)) fail("cycle", path, "Predicado cíclico.");
  const p = object(input, path, ["op", "value", "args", "arg", "fact"], ["op"]);
  ancestors.add(input);
  let result: Predicate;
  switch (p.op) {
    case "const": object(p, path, ["op", "value"]); if (typeof p.value !== "boolean") fail("const-type", path, "Const exige booleano."); result = { op: p.op, value: p.value }; break;
    case "all": case "any": {
      object(p, path, ["op", "args"]); const args = list(p.args, `${path}.args`, L.children);
      if (!args.length) fail("empty", path, "Informe ao menos um filho.");
      result = { op: p.op, args: args.map((arg, i) => tree(arg, phase, budget, ancestors, `${path}.args[${i}]`, depth + 1)) }; break;
    }
    case "not": object(p, path, ["op", "arg"]); result = { op: p.op, arg: tree(p.arg, phase, budget, ancestors, `${path}.arg`, depth + 1) }; break;
    case "eq": case "gte": case "lte": case "has": {
      object(p, path, ["op", "fact", "value"]);
      if (!isFactKey(p.fact)) fail("unknown-fact", path, "Fato fora do catálogo.");
      const definition = FACT_CATALOG[p.fact];
      if (!(definition.phases as readonly string[]).includes(phase)) fail("phase", path, "Fato incompatível com a fase.");
      if (p.op === "has") {
        if (definition.type !== "collection") fail("fact-type", path, "Has exige coleção.");
        result = { op: p.op, fact: p.fact, value: id(p.value, path) };
      } else if (p.op === "eq") {
        if (definition.type === "collection") fail("fact-type", path, "Eq exige escalar.");
        result = { op: p.op, fact: p.fact, value: scalar(p.value, definition.type, path) };
      } else {
        if (definition.type !== "number") fail("fact-type", path, "Comparação exige número.");
        result = { op: p.op, fact: p.fact, value: integer(p.value, path) };
      }
      break;
    }
    default: return fail("unknown-op", path, "Operação de predicado não permitida.");
  }
  ancestors.delete(input); return result;
}
const union = (keys: readonly (readonly FactKey[])[]): FactKey[] => [...new Set(keys.flat())].sort();
function evaluate(p: Predicate, c: PredicateContext, nodes: PredicateNode[], path = "$"): PredicateNode {
  let truth: Truth; let missingFacts: FactKey[] = [];
  if (p.op === "const") truth = p.value ? "true" : "false";
  else if (p.op === "all" || p.op === "any") {
    const children = p.args.map((arg, i) => evaluate(arg, c, nodes, `${path}.args[${i}]`));
    const decisive = p.op === "all" ? "false" : "true";
    truth = children.some(n => n.truth === decisive) ? decisive : children.some(n => n.truth === "pending") ? "pending" : p.op === "all" ? "true" : "false";
    if (truth === "pending") missingFacts = union(children.map(n => n.missingFacts));
  } else if (p.op === "not") {
    const child = evaluate(p.arg, c, nodes, `${path}.arg`); truth = child.truth === "pending" ? "pending" : child.truth === "true" ? "false" : "true"; missingFacts = [...child.missingFacts];
  } else {
    const leaf = p as Extract<Predicate, { fact: FactKey }>;
    const fact = c.facts[leaf.fact];
    if (!fact || fact.state === "unknown") { truth = "pending"; missingFacts = [leaf.fact]; }
    else {
      const value = fact.value;
      const yes = leaf.op === "eq" ? value === leaf.value : leaf.op === "gte" ? (value as number) >= leaf.value :
        leaf.op === "lte" ? (value as number) <= leaf.value : (value as readonly string[]).includes(leaf.value as string);
      truth = yes ? "true" : "false";
    }
  }
  const node = { path, op: p.op, truth, missingFacts }; nodes.push(node); return node;
}
function scopedFacts(p:Predicate,context:PredicateContext,expected:ContextIdentity){
  const keys=new Set<FactKey>();
  function visit(node:Predicate):void{if("fact" in node)keys.add(node.fact);else if("args" in node)node.args.forEach(visit);else if("arg" in node)visit(node.arg);}
  visit(p);
  const facts={...context.facts};const diagnostics:Diagnostic[]=[];
  for(const key of [...keys].sort()){
    const required:ContextField[]=["subjectId","snapshotRevision"];
    if(key.startsWith("item."))required.push("instanceId");
    if(key.startsWith("check.")||key.startsWith("target.")||context.operationId!==undefined||expected.operationId!==undefined)required.push("operationId");
    const missing=contextIdentityIssues(context,expected,required).filter(d=>d.code==="context-missing");
    if(missing.length){
      facts[key]={state:"unknown",reason:"Fato sem prova de identidade ou atualidade."};
      diagnostics.push(...missing.map(d=>({...d,path:"$.context.facts."+key+d.path.slice("$.context".length)})));
    }
  }
  return {context:{...context,facts},diagnostics};
}
function run(predicate: unknown, context: unknown, budget: { nodes: number; total: number },identity?:unknown,scoped=false): PredicateResult {
  try {
    const c = validatePredicateContext(context);
    const expected=scoped?validateContextIdentity(identity):undefined;
    const p=predicate===undefined?undefined:tree(predicate,c.phase,budget,new Set());
    const incompatible=expected?contextIdentityIssues(c,expected):[];
    if(incompatible.length)return {status:"invalid",truth:null,nodes:[],missingFacts:[],diagnostics:incompatible};
    if (predicate === undefined) return { status: "valid", truth: "true", nodes: [], diagnostics: [], missingFacts: [] };
    const trusted=expected?scopedFacts(p!,c,expected):{context:c,diagnostics:[]};const nodes: PredicateNode[] = [];
    const root = evaluate(p!, trusted.context, nodes);
    return { status: "valid", truth: root.truth, nodes: nodes.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0), missingFacts: root.missingFacts,
      diagnostics: [...trusted.diagnostics,...nodes.filter(n => n.missingFacts.length && !["all", "any", "not"].includes(n.op)).map(n => ({ code: "unknown-fact", path: n.path, message: "Informação não fornecida; consulte os fatos decisivos do resultado." }))] };
  } catch (error) { return { status: "invalid", truth: null, nodes: [], missingFacts: [], diagnostics: [diagnostic(error)] }; }
}
export function evaluatePredicate(predicate: unknown, context: unknown): PredicateResult { return run(predicate, context, { nodes: 0, total: 0 }); }
/** Pontes com identidade fornecida pelo host: fatos sem prova são unknown antes da lógica. */
export function evaluateScopedPredicate(predicate:unknown,context:unknown,identity:unknown):PredicateResult{return run(predicate,context,{nodes:0,total:0},identity,true);}
function batch(input: unknown,scoped:boolean): readonly PredicateResult[] {
  try {
    const budget = { nodes: 0, total: 0 };
    return list(input, "$", L.batch).map((entry, i) => {
      const pair = object(entry, `$[${i}]`, scoped?["predicate","context","identity"]:["predicate","context"], scoped?["context","identity"]:["context"]); budget.nodes = 0;
      return run(pair.predicate, pair.context, budget,pair.identity,scoped);
    });
  } catch (error) { return [{ status: "invalid", truth: null, nodes: [], missingFacts: [], diagnostics: [diagnostic(error)] }]; }
}
export function evaluatePredicateBatch(input:unknown):readonly PredicateResult[]{return batch(input,false);}
export function evaluateScopedPredicateBatch(input:unknown):readonly PredicateResult[]{return batch(input,true);}
export function combineActivation(external: ModifierActivation, result: PredicateResult): ModifierActivation | null {
  if (result.status === "invalid") return null;
  if (external.state === "inactive") return { ...external };
  if (result.truth === "false") return { state: "inactive", reason: "Predicado falso." };
  if (result.truth === "pending" || external.state === "pending") return { state: "pending", reason: "Ativação depende de informação ausente." };
  return { ...external };
}
/** Ponte efêmera por instância, sem alterar A/B ou dados persistidos. */
export type ConditionalModifierQuery=ModifierQuery&Omit<ContextIdentity,"selector"|"phase">;
export function resolveConditionalModifiers(queryInput: unknown, input: unknown) {
  try {
    const query=object(queryInput,"$.query",["selector","phase","subjectId","snapshotRevision","operationId","instanceId"],["selector","phase"]);
    const identity=validateContextIdentity(query);
    const entries = list(input, "$", L.batch).map((raw, i) => object(raw, `$[${i}]`, ["contribution", "predicate", "context"], ["contribution", "context"]));
    const batch = validateModifierBatch(entries.map(e => e.contribution));
    if (batch.status === "invalid") return { status: "invalid" as const, value: null, diagnostics: batch.diagnostics, predicates: [] };
    let subjectId:string|null=null;
    for (let i = 0; i < entries.length; i++) {
      const context = validatePredicateContext(entries[i]!.context);
      if(subjectId!==null&&context.subjectId!==subjectId)fail("context-subject",`$[${i}].context`,"A ponte exige contribuições de um único sujeito.");
      subjectId=context.subjectId;
      const contribution = batch.contributions[i]!;
      const incompatible=contextIdentityIssues({instanceId:contribution.instanceId},identity);
      if(incompatible.length)fail(incompatible[0]!.code,incompatible[0]!.path,incompatible[0]!.message);
      if (context.selector !== contribution.selector || context.phase !== contribution.phase)
        fail("context-query", `$[${i}].context`, "Contexto deve pertencer ao seletor e fase da contribuição.");
    }
    const predicates = evaluateScopedPredicateBatch(entries.map((e,i) => ({ ...(Object.hasOwn(e, "predicate") ? { predicate: e.predicate } : {}), context: e.context,
      identity:{...identity,selector:batch.contributions[i]!.selector,phase:batch.contributions[i]!.phase,instanceId:batch.contributions[i]!.instanceId} })));
    if (predicates.some(p => p.status === "invalid")) return { status: "invalid" as const, value: null, diagnostics: predicates.flatMap(p => p.diagnostics), predicates };
    const contributions = batch.contributions.map((c, i) => ({ ...c, activation: combineActivation(c.activation, predicates[i]!)! }));
    return { ...resolveModifiers({selector:query.selector,phase:query.phase}, contributions), predicates, subjectId:identity.subjectId??subjectId };
  } catch (error) { return { status: "invalid" as const, value: null, diagnostics: [diagnostic(error)], predicates: [] }; }
}

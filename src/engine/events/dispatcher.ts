import { object,list,id,fail,diagnostic,type Diagnostic } from "../data-validation.js";
import { validatedReference } from "../provenance.js";
import { evaluatePredicate,evaluateScopedPredicate,validatePredicateContext } from "../predicates/evaluator.js";
import { evaluateFormula,validateFormula,validateNumericContext,formulaReferences } from "../formulas/evaluator.js";
import { contextIdentityIssues } from "../context-identity.js";
import { EVENT_KINDS,EVENT_LIMITS as L,eventEnvelope,subjectKey,type EventEnvelope,type EventKind,type SubjectRef } from "./contracts.js";
import type { ModifierReference } from "../modifiers/contracts.js";
export interface EventIntent { readonly key:string;readonly eventId:string;readonly operationId:string;readonly ruleId:string;readonly subject:SubjectRef;readonly action:"applyEffect"|"removeEffect"|"resource"|"notify";readonly value:number|null;readonly reference:ModifierReference }
export interface EventPlan { readonly status:"ready"|"pending"|"invalid";readonly events:readonly EventEnvelope[];readonly intents:readonly EventIntent[];readonly diagnostics:readonly Diagnostic[] }
export function dispatchEvents(input:unknown,ruleInput:unknown,contextInput:unknown=[]):EventPlan {
 try {
  const unique=new Map<string,EventEnvelope>();
  for(const raw of list(input,"$.events",L.events)){
    const event=eventEnvelope(raw),existing=unique.get(event.eventId);
    if(existing&&JSON.stringify(existing)!==JSON.stringify(event))fail("event-collision",event.eventId,"ID de evento repetido com payload diferente.");
    unique.set(event.eventId,event);
  }
  const events=[...unique.values()].sort((a,b)=>a.occurrence-b.occurrence||(a.eventId<b.eventId?-1:a.eventId>b.eventId?1:0));
  for(const event of events){const chain=new Set<string>();let current:EventEnvelope|undefined=event;while(current){if(chain.has(current.eventId))fail("event-cycle",event.eventId,"Ciclo de origem de eventos.");chain.add(current.eventId);if(chain.size>L.depth)fail("limit",event.eventId,"Cadeia excede profundidade 8.");if(current.parentEventId){const parent=unique.get(current.parentEventId);if(!parent||parent.operationId!==event.operationId)fail("event-parent",event.eventId,"Origem inexistente ou de outra operação.");current=parent;}else current=undefined;}}
  const rules=list(ruleInput,"$.rules",256).map(raw=>{
    const r=object(raw,"$.rule",["id","event","action","subject","precedence","predicate","formula","reference"],["id","event","action","subject","precedence","reference"]);
    if(!EVENT_KINDS.includes(r.event as EventKind)||!["applyEffect","removeEffect","resource","notify"].includes(r.action as string)||!["source","target"].includes(r.subject as string)||!["independent","requires-rule"].includes(r.precedence as string))fail("trigger","$.rule","Gatilho fora da allowlist.");
    const predicate=Object.hasOwn(r,"predicate")?r.predicate:undefined;
    const validation=predicate===undefined?undefined:evaluatePredicate(predicate,{phase:"check",selector:"check.skill",subjectId:"validation",facts:{}});
    if(validation?.status==="invalid")fail("predicate","$.rule","Árvore de predicado inválida.");
    return {id:id(r.id,"$.rule.id"),event:r.event as EventKind,action:r.action as EventIntent["action"],subject:r.subject as "source"|"target",precedence:r.precedence,
      reference:validatedReference(r.reference),predicate,formula:Object.hasOwn(r,"formula")?validateFormula(r.formula):undefined};
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  if(new Set(rules.map(r=>r.id)).size!==rules.length)fail("duplicate-rule","$.rules","ID de gatilho duplicado.");
  for(const kind of EVENT_KINDS)if(rules.filter(r=>r.event===kind).length>L.triggers)fail("limit","$.rules","Mais de 32 gatilhos por evento.");
  // sourceItemInstanceId identifica o equipamento de origem declarado pelo host, nunca o ID do efeito.
  const contextEntries=list(contextInput,"$.contexts",L.events).map(raw=>{const c=object(raw,"$.context",["eventId","predicateContext","numericContext","sourceItemInstanceId"],["eventId"]);return [id(c.eventId,"$.context.eventId"),{
    predicate:Object.hasOwn(c,"predicateContext")?validatePredicateContext(c.predicateContext):undefined,numeric:Object.hasOwn(c,"numericContext")?validateNumericContext(c.numericContext):undefined,
    ...(Object.hasOwn(c,"sourceItemInstanceId")?{sourceItemInstanceId:id(c.sourceItemInstanceId,"$.context.sourceItemInstanceId")}:{})}] as const;});
  const contexts=new Map(contextEntries);
  if(contexts.size!==contextEntries.length||contextEntries.some(([eventId])=>!unique.has(eventId)))fail("context-event","$.contexts","Contexto duplicado ou de evento inexistente.");
  const intents=new Map<string,EventIntent>();const diagnostics:Diagnostic[]=[];let predicateVisits=0;const formulaBudget={visits:0};
  for(const event of events)for(const rule of rules.filter(r=>r.event===event.kind)){
    const subject=rule.subject==="source"?event.sourceRef:event.targetRef;
    if(!subject){diagnostics.push({code:"missing-target",path:event.eventId,message:"Alvo necessário não fornecido."});continue;}
    const context=contexts.get(event.eventId);let truth="true";
    if(subject.kind==="synthetic"&&(rule.predicate!==undefined||rule.formula)){diagnostics.push({code:"synthetic-context-pending",path:event.eventId,message:"Contexto sintético exige identidade comprovada por adaptador próprio."});continue;}
    const expected={subjectId:subject.actorId,operationId:event.operationId,snapshotRevision:event.contextRevision,
      ...(context?.sourceItemInstanceId!==undefined&&subjectKey(subject)===subjectKey(event.sourceRef)?{instanceId:context.sourceItemInstanceId}:{})};
    if(rule.predicate!==undefined){
      const received=context?.predicate??{phase:"check" as const,selector:"check.skill" as const,subjectId:subject.actorId,facts:{}};
      const result=evaluateScopedPredicate(rule.predicate,received,expected);
      if(result.status==="invalid"){diagnostics.push(...result.diagnostics.map(d=>({...d,path:event.eventId+"/"+rule.id+d.path.slice(1)})));continue;}
      truth=result.truth;predicateVisits+=result.nodes.length;if(predicateVisits>32768)fail("limit","$.predicates","Orçamento agregado de predicados excedido.");
      if(truth==="pending")diagnostics.push(...result.diagnostics.map(d=>({...d,path:event.eventId+"/"+rule.id+d.path.slice(1)})));
    }
    if(truth==="false")continue;
    if(truth==="pending"||rule.precedence==="requires-rule"){diagnostics.push({code:truth==="pending"?"predicate-pending":"precedence-pending",path:rule.id,message:"Intenção depende de informação ou precedência auditada."});continue;}
    let value:number|null=null;
    if(rule.formula){
      const received=context?.numeric??{subjectId:subject.actorId,phase:"stat" as const,values:{}};
      const issues=contextIdentityIssues(received,expected,formulaReferences(rule.formula).length?["snapshotRevision","operationId"]:[]);
      if(issues.length){diagnostics.push(...issues.map(d=>({...d,path:event.eventId+"/"+rule.id+d.path.slice(1)})));continue;}
      const result=evaluateFormula(rule.formula,received,formulaBudget);if(result.status==="invalid")fail("formula",event.eventId,"Fórmula inválida.");if(result.status==="pending"){diagnostics.push(...result.diagnostics);continue;}value=result.value;
    }
    const instance="instanceId" in event.payload?event.payload.instanceId:null;
    const key=JSON.stringify([event.operationId,event.occurrence,rule.id,subjectKey(subject),instance]);
    const intent:EventIntent={key,eventId:event.eventId,operationId:event.operationId,ruleId:rule.id,subject,action:rule.action,value,reference:rule.reference};
    const existing=intents.get(key);if(existing&&JSON.stringify({...existing,eventId:""})!==JSON.stringify({...intent,eventId:""}))fail("intent-collision",rule.id,"Ocorrência repetida com intenção diferente.");
    if(!existing)intents.set(key,intent);if(intents.size>L.intents)fail("limit","$.intents","Mais de 64 intenções.");
  }
  return {status:diagnostics.length?"pending":"ready",events,intents:[...intents.values()],diagnostics};
 }catch(error){return {status:"invalid",events:[],intents:[],diagnostics:[diagnostic(error)]};}
}

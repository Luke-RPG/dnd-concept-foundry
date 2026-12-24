import { object,id,fail,diagnostic,type Diagnostic } from "../data-validation.js";
import { subjectKey } from "../events/contracts.js";
import { validateModifierBatch,type ModifierContribution } from "../modifiers/contracts.js";
import { effectBatch,effectInstance,type EffectInstance } from "./contracts.js";
export interface EffectPlan {readonly status:"ready"|"pending"|"invalid";readonly projection:"planned";readonly action:"add"|"refresh"|"none";readonly effects:readonly EffectInstance[];readonly diagnostics:readonly Diagnostic[];
 readonly steps:readonly {readonly effectId:string;readonly kind:"add"|"refresh";readonly expectedRevision:string|null;readonly revision:string}[]}
const key=(e:EffectInstance)=>JSON.stringify([e.definition.id,e.definition.groupKey,subjectKey(e.origin),e.sourceInstanceId,subjectKey(e.target)]);
const mechanics=(e:EffectInstance)=>JSON.stringify(e.contributions.map(({id:_id,instanceId:_instance,label:_label,...rest})=>rest).sort((a,b)=>JSON.stringify(a)<JSON.stringify(b)?-1:1));
export function planEffectApplication(input:unknown,request:unknown,preconditionInput?:unknown):EffectPlan {
 try{
  const effects=effectBatch(input),incoming=effectInstance(request);
  const proof=preconditionInput===undefined?null:object(preconditionInput,"$.precondition",["expectedRevision"]);
  const expectedRevision=proof?id(proof.expectedRevision,"$.precondition.expectedRevision"):null;
  const pending=(code:string,message:string):EffectPlan=>({status:"pending",projection:"planned",action:"none",effects,steps:[],diagnostics:[{code,path:incoming.effectId,message}]});
  if(incoming.intensity===null||incoming.duration===null)return pending("effect-incomplete","Intensidade ou duração necessária ausente.");
  const sameId=effects.find(e=>e.effectId===incoming.effectId);
  const matching=effects.filter(e=>e.state!=="expired"&&key(e)===key(incoming));
  if(expectedRevision!==null&&matching.length!==1)return pending("effect-precondition","Precondição não corresponde a uma instância atual única.");
  if(sameId&&!matching.includes(sameId))return pending("effect-id-collision","ID existente pertence a outra ocorrência ou efeito expirado.");
  if(incoming.definition.policy==="independent"){
    if(sameId)return pending("effect-id-collision","Instância cumulativa requer ID distinto.");
    if(expectedRevision!==null)return pending("effect-precondition","Instância independente nova não substitui revisão existente.");
    return {status:"ready",projection:"planned",action:"add",effects:effectBatch([...effects,incoming]),steps:[{effectId:incoming.effectId,kind:"add",expectedRevision:null,revision:incoming.revision}],diagnostics:[]};
  }
  if(!matching.length)return {status:"ready",projection:"planned",action:"add",effects:effectBatch([...effects,incoming]),steps:[{effectId:incoming.effectId,kind:"add",expectedRevision:null,revision:incoming.revision}],diagnostics:[]};
  if(matching.length!==1||incoming.definition.policy!=="refresh")return pending("effect-policy","Interação de reaplicação não definida.");
  const previous=matching[0]!;
  if(expectedRevision!==null&&expectedRevision!==previous.revision)return pending("effect-precondition","A revisão esperada já não corresponde ao efeito atual.");
  if(previous.definition.revision!==incoming.definition.revision||previous.definition.policy!==incoming.definition.policy||previous.intensity!==incoming.intensity||previous.state!==incoming.state||mechanics(previous)!==mechanics(incoming))return pending("effect-equivalence","Potência, revisão, estado ou mecânica diferente exige política própria.");
  if(previous.duration?.kind!==incoming.duration.kind)return pending("duration-equivalence","Troca de unidade de duração não definida.");
  if(previous.duration.kind==="worldTime"&&incoming.duration.kind==="worldTime"&&(previous.duration.seconds!==incoming.duration.seconds||previous.duration.clockId!==incoming.duration.clockId))return pending("duration-equivalence","Duração de reaplicação diferente sem regra.");
  if(previous.duration.kind==="turnBoundary"&&incoming.duration.kind==="turnBoundary"&&(previous.duration.rounds!==incoming.duration.rounds||previous.duration.combatantId!==incoming.duration.combatantId||previous.duration.encounterId!==incoming.duration.encounterId||previous.duration.boundary!==incoming.duration.boundary))return pending("duration-equivalence","Âncora/unidade de reaplicação incompatível.");
  if(previous.duration.kind==="rest"&&incoming.duration.kind==="rest"&&previous.duration.restId!==incoming.duration.restId)return pending("duration-equivalence","Descanso de término diferente.");
  if(JSON.stringify(previous.duration)===JSON.stringify(incoming.duration))return {status:"ready",projection:"planned",action:"none",effects,steps:[],diagnostics:[]};
  if(expectedRevision===null)return pending("effect-precondition","Refresh efetivo exige precondição explícita da revisão atual.");
  if(incoming.revision===previous.revision)fail("effect-revision","$.revision","Refresh efetivo exige nova revisão explícita.");
  const refreshed={...previous,duration:incoming.duration,revision:incoming.revision};
  return {status:"ready",projection:"planned",action:"refresh",effects:effectBatch(effects.map(e=>e===previous?refreshed:e)),steps:[{effectId:previous.effectId,kind:"refresh",expectedRevision,revision:incoming.revision}],diagnostics:[]};
 }catch(error){return {status:"invalid",projection:"planned",action:"none",effects:[],steps:[],diagnostics:[diagnostic(error)]};}
}
export function effectContributions(input:unknown):readonly ModifierContribution[]{
 const effects=effectBatch(input);
 if(new Set(effects.map(e=>subjectKey(e.target))).size>1)fail("effect-target","$.effects","Extraia contribuições de um único alvo, incluindo a identidade completa do token sintético.");
 const all=effects.flatMap(e=>e.contributions.map(c=>e.state!=="active"?{...c,activation:{state:"inactive" as const,reason:e.state==="disabled"?"Efeito desativado.":"Efeito expirado."}}:
  c.activation.state!=="inactive"&&(e.duration===null||e.intensity===null)?{...c,activation:{state:"pending" as const,reason:"Duração ou intensidade necessária ausente."}}:c));
 const batch=validateModifierBatch(all);if(batch.status==="invalid")throw new Error("Contribuições de efeitos excedem limites ou repetem IDs.");return batch.contributions;
}
/** Plano explícito, sem update; efeito expirado não pode ser reativado por conveniência. */
export function planEffectTransition(input:unknown,request:unknown){
 try{
  const effects=effectBatch(input),r=object(request,"$.transition",["effectId","kind","expectedRevision","revision","eventId"]);
  const effectId=id(r.effectId,"$.transition"),expected=id(r.expectedRevision,"$.transition"),revision=id(r.revision,"$.transition"),eventId=id(r.eventId,"$.transition");
  if(!["remove","enable","disable"].includes(r.kind as string))fail("effect-transition","$.transition","Transição desconhecida.");
  const effect=effects.find(e=>e.effectId===effectId);
  if(!effect||effect.revision!==expected||effect.state==="expired"&&r.kind!=="remove")return {status:"pending" as const,projection:"planned" as const,effects,steps:[],diagnostics:[{code:"effect-transition-review",path:effectId,message:"Instância, revisão ou reativação exige revisão explícita."}]};
  const state=r.kind==="enable"?"active" as const:"disabled" as const;
  const noChange=r.kind!=="remove"&&effect.state===state;
  if(!noChange&&revision===expected)fail("effect-revision","$.transition","Transição exige nova revisão explícita.");
  return {status:"ready" as const,projection:"planned" as const,effects:r.kind==="remove"?effects.filter(e=>e!==effect):effects.map(e=>e===effect&&!noChange?{...effect,state,revision}:e),
   steps:noChange?[]:[{effectId,kind:r.kind,expectedRevision:expected,revision,eventId,reference:effect.definition.reference}],diagnostics:[]};
 }catch(error){return {status:"invalid" as const,projection:"planned" as const,effects:[],steps:[],diagnostics:[diagnostic(error)]};}
}

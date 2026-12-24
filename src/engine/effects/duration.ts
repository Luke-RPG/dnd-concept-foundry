import { object,list,id,fail,diagnostic,type Diagnostic } from "../data-validation.js";
import { eventEnvelope,subjectKey,type EventEnvelope } from "../events/contracts.js";
import { effectBatch,type EffectInstance } from "./contracts.js";
export interface ExpirationStep {readonly effectId:string;readonly expectedRevision:string;readonly revision:string;readonly eventId:string;readonly reason:string}
export interface ExpirationPlan {readonly status:"ready"|"pending"|"invalid";readonly projection:"planned";readonly steps:readonly ExpirationStep[];readonly effects:readonly EffectInstance[];readonly diagnostics:readonly Diagnostic[]}
export function planExpirations(input:unknown,eventInput:unknown,revisionsInput?:unknown):ExpirationPlan {
 try{
  const effects=effectBatch(input),event:EventEnvelope=eventEnvelope(eventInput),steps:ExpirationStep[]=[],diagnostics:Diagnostic[]=[];
  const proofs=new Map<string,{expectedRevision:string;revision:string}>();
  if(revisionsInput!==undefined){const options=object(revisionsInput,"$.expiration",["revisions"]);for(const raw of list(options.revisions,"$.expiration.revisions",256)){
    const p=object(raw,"$.revision",["effectId","expectedRevision","revision"]),effectId=id(p.effectId,"$.revision.effectId");
    if(proofs.has(effectId)||!effects.some(e=>e.effectId===effectId))fail("effect-precondition","$.revision","Precondição duplicada ou de efeito inexistente.");
    proofs.set(effectId,{expectedRevision:id(p.expectedRevision,"$.revision.expectedRevision"),revision:id(p.revision,"$.revision.revision")});
  }}
  for(const effect of effects){
   const proof=proofs.get(effect.effectId);
   if(proof&&proof.expectedRevision!==effect.revision){diagnostics.push({code:"effect-precondition",path:effect.effectId,message:"Plano de expiração pertence a revisão anterior."});continue;}
   const d=effect.duration;if(!d){diagnostics.push({code:"duration-pending",path:effect.effectId,message:"Duração ainda não informada."});continue;}
   let expired=false;
   if(event.kind==="time.advanced"&&"previous" in event.payload&&d.kind==="worldTime"){
    if(event.payload.clockId!==d.clockId)continue;
    if(!event.payload.authorized||event.payload.next<event.payload.previous){diagnostics.push({code:"clock-review",path:effect.effectId,message:"Avanço não autorizado ou tempo reverso exige revisão; não reativar."});continue;}
    expired=event.payload.next>=d.deadline;
   }else if((event.kind==="turn.start"||event.kind==="turn.end")&&"encounterId" in event.payload&&d.kind==="turnBoundary"){
    if(event.payload.encounterId!==d.encounterId)continue;
    if(event.payload.direction==="reverse"||event.payload.removed){diagnostics.push({code:"turn-review",path:effect.effectId,message:"Turno reverso ou combatente removido exige revisão."});continue;}
    expired=event.payload.combatantId===d.combatantId&&event.kind===`turn.${d.boundary}`&&event.payload.anchorOccurrence===d.occurrence;
    if(event.payload.combatantId===d.combatantId&&event.payload.anchorOccurrence>d.occurrence){diagnostics.push({code:"turn-skipped",path:effect.effectId,message:"Âncora ultrapassada sem ocorrência comprovada; revisar."});continue;}
   }else if(event.kind==="rest.completed"&&"restId" in event.payload&&d.kind==="rest")expired=event.payload.confirmed&&event.payload.restId===d.restId&&subjectKey(event.targetRef??event.sourceRef)===subjectKey(effect.target);
   if(expired&&effect.state!=="expired"){
    if(!proof){diagnostics.push({code:"effect-precondition",path:effect.effectId,message:"Expiração efetiva exige revisão esperada e nova revisão explícitas."});continue;}
    if(proof.revision===effect.revision)fail("effect-revision",effect.effectId,"Expiração efetiva exige nova revisão.");
    steps.push({effectId:effect.effectId,expectedRevision:effect.revision,revision:proof.revision,eventId:event.eventId,reason:"Duração encerrada pela âncora explícita."});
   }
  }
  return {status:diagnostics.length?"pending":"ready",projection:"planned",steps,effects:effects.map(e=>{const step=steps.find(s=>s.effectId===e.effectId);return step?{...e,state:"expired",revision:step.revision}:e;}),diagnostics};
 }catch(error){return {status:"invalid",projection:"planned",steps:[],effects:[],diagnostics:[diagnostic(error)]};}
}

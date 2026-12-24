import { object,list,id,integer,fail,safeNumber } from "../data-validation.js";
import { subjectRef,type SubjectRef } from "../events/contracts.js";
import { validatedReference } from "../provenance.js";
import { validateModifierBatch,type ModifierContribution,type ModifierReference } from "../modifiers/contracts.js";
export type Duration = {readonly kind:"manual"}|{readonly kind:"worldTime";readonly clockId:string;readonly start:number;readonly seconds:number;readonly deadline:number}|
 {readonly kind:"turnBoundary";readonly encounterId:string;readonly combatantId:string;readonly boundary:"start"|"end";readonly occurrence:number;readonly rounds:number}|
 {readonly kind:"rest";readonly restId:string};
export interface EffectDefinition {readonly id:string;readonly revision:string;readonly groupKey:string;readonly policy:"refresh"|"independent"|"reject";readonly reference:ModifierReference}
export interface EffectInstance {readonly effectId:string;readonly definition:EffectDefinition;readonly origin:SubjectRef;readonly sourceInstanceId:string;readonly target:SubjectRef;
 readonly intensity:number|null;readonly state:"active"|"disabled"|"expired";readonly duration:Duration|null;readonly createdEventId:string;readonly revision:string;readonly contributions:readonly ModifierContribution[]}
export function durationSpec(input:unknown):Duration|null {
 if(input===null)return null;
 const d=object(input,"$.duration",["kind","clockId","start","seconds","deadline","encounterId","combatantId","boundary","occurrence","rounds","restId"],["kind"]);
 switch(d.kind){
  case "manual":object(d,"$.duration",["kind"]);return {kind:d.kind};
  case "worldTime":{object(d,"$.duration",["kind","clockId","start","seconds","deadline"]);const start=integer(d.start,"$.duration.start"),seconds=integer(d.seconds,"$.duration.seconds"),deadline=integer(d.deadline,"$.duration.deadline");if(seconds<=0||safeNumber(BigInt(start)+BigInt(seconds),"$.duration")!==deadline)fail("duration","$.duration","Prazo deve corresponder a duração positiva e início explícito.");return {kind:d.kind,clockId:id(d.clockId,"$.duration"),start,seconds,deadline};}
  case "turnBoundary":{object(d,"$.duration",["kind","encounterId","combatantId","boundary","occurrence","rounds"]);if(d.boundary!=="start"&&d.boundary!=="end")fail("boundary","$.duration","Fronteira inválida.");const occurrence=integer(d.occurrence,"$.duration"),rounds=integer(d.rounds,"$.duration");if(occurrence<0||rounds<=0)fail("duration","$.duration","Âncora não negativa e duração positiva requeridas.");return {kind:d.kind,encounterId:id(d.encounterId,"$.duration"),combatantId:id(d.combatantId,"$.duration"),boundary:d.boundary,occurrence,rounds};}
  case "rest":object(d,"$.duration",["kind","restId"]);return {kind:d.kind,restId:id(d.restId,"$.duration")};
  default:return fail("duration","$.duration","Duração desconhecida; sem conversão automática de rodadas.");
 }
}
export function effectInstance(input:unknown):EffectInstance {
 const e=object(input,"$.effect",["effectId","definition","origin","sourceInstanceId","target","intensity","state","duration","createdEventId","revision","contributions"]);
 const d=object(e.definition,"$.definition",["id","revision","groupKey","policy","reference"]);
 if(!["refresh","independent","reject"].includes(d.policy as string)||!["active","disabled","expired"].includes(e.state as string))fail("effect-state","$.effect","Estado ou política de efeito inválida.");
 const contributions=validateModifierBatch(e.contributions);if(contributions.status==="invalid")fail("effect-contributions","$.effect","Contribuições inválidas.");
 return {effectId:id(e.effectId,"$.effectId"),definition:{id:id(d.id,"$.definition"),revision:id(d.revision,"$.definition"),groupKey:id(d.groupKey,"$.definition"),policy:d.policy as EffectDefinition["policy"],reference:validatedReference(d.reference)},
  origin:subjectRef(e.origin),sourceInstanceId:id(e.sourceInstanceId,"$.sourceInstanceId"),target:subjectRef(e.target),intensity:e.intensity===null?null:integer(e.intensity,"$.intensity"),state:e.state as EffectInstance["state"],duration:durationSpec(e.duration),createdEventId:id(e.createdEventId,"$.createdEventId"),revision:id(e.revision,"$.revision"),contributions:contributions.contributions};
}
export function effectBatch(input:unknown):EffectInstance[]{const effects=list(input,"$.effects",256).map(effectInstance);if(new Set(effects.map(e=>e.effectId)).size!==effects.length)fail("duplicate-effect","$.effects","ID de efeito duplicado.");return effects.sort((a,b)=>a.effectId<b.effectId?-1:a.effectId>b.effectId?1:0);}

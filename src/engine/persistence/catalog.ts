import type { EffectInstance } from "../effects/contracts.js";
import type { SubjectRef } from "../events/contracts.js";
/** Catálogo fechado fictício v1: sem conteúdo importado, predicados, AST ou segredos. */
export function demoEffect(subject:SubjectRef,effectId:string,value:2|4):EffectInstance {
 const definitionId="demo.str"+value;
 return {effectId,definition:{id:definitionId,revision:"demo.v1",groupKey:definitionId,policy:"refresh",reference:{kind:"demo",contentId:definitionId}},
  origin:subject,target:subject,sourceInstanceId:effectId,intensity:value,state:"active",duration:{kind:"worldTime",clockId:"demo.clock",start:0,seconds:10,deadline:10},createdEventId:"demo.created",revision:"demo.initial."+effectId,
  contributions:[{id:effectId+".bonus",definitionId,instanceId:effectId,ruleId:definitionId,label:"Aprimoramento demo +"+value,selector:"ability.str.score",phase:"stat",value,bonusType:"enhancement",activation:{state:"active"},policy:{mode:"default"},reference:{kind:"demo",contentId:definitionId}}]};
}

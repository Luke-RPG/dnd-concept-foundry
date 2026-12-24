import { createCoreDemo } from "../core-demo.js";
import { validatePilot } from "./contracts.js";
import { effectContributions } from "../effects/lifecycle.js";
import { deriveActorWithModifiers,makeCheckWithModifiers } from "../modifiers/integration.js";
import { explainCalculation } from "../explanations/explain.js";
import type { StatSelector } from "../stats.js";
/** Dados demo explícitos para criação futura; nunca lê/escreve um Actor existente. */
export function pilotActorData(){const data=createCoreDemo().data;return {...data,skills:data.skills.map(s=>({...s,id:s.id.replaceAll(".","-")}))};}
/** Opt-in explícito do host, somente o catálogo piloto. Um snapshot alimenta cálculo/check/inspetor. */
export function collectPilotSnapshot(input:unknown,actorId:string){
 const pilot=validatePilot(input,actorId),data=pilotActorData();
 const entries=effectContributions(pilot.effects).map(contribution=>({contribution,partition:"separate",context:{subjectId:actorId,phase:contribution.phase,selector:contribution.selector,instanceId:contribution.instanceId,snapshotRevision:pilot.revision,facts:{}}}));
 const integration={subjectId:actorId,snapshotRevision:pilot.revision,entries};
 return {pilot,data,integration,derived:deriveActorWithModifiers(data,integration),check:makeCheckWithModifiers(data,{kind:"ability",ability:"str"},{mode:"normal",situational:0,dc:null},integration)};
}
export function explainPilotSnapshot(snapshot:ReturnType<typeof collectPilotSnapshot>,selector:StatSelector){
 const ability=selector.startsWith("ability.")?selector.split(".")[1] as "str"|"dex"|"con"|"int"|"wis"|"cha":null;
 const calculation=ability?snapshot.derived.abilities[ability]:snapshot.derived[selector as Exclude<StatSelector,`ability.${string}`>];
 return explainCalculation({subjectId:snapshot.pilot.subjectRef.actorId,selector,phase:"stat",snapshotRevision:snapshot.pilot.revision,resultId:"demo.pilot."+selector,label:"Piloto demo — "+selector,unit:ability?"score":selector==="ac"||selector==="touchAC"?"armor-class":selector==="hpMax"||selector==="staminaMax"?"points":"modifier"},calculation);
}

import { id,fail } from "../data-validation.js";
import { planEffectTransition,planEffectApplication } from "../effects/lifecycle.js";
import { planExpirations } from "../effects/duration.js";
import { planResourceOperation } from "../resources/planner.js";
import { validatePilot,pilotIntent,pilotEvidence,type CorePilot,type PilotReceipt } from "./contracts.js";
import { canonicalData,PILOT_LIMITS } from "./data.js";
export interface PilotTokens {readonly operationId:string;readonly revision:string;readonly instanceRevision:string}
/** Plano demo puro. Tokens fornecidos pelo host, nunca por definição/importação. */
export function planPilotOperation(input:unknown,actorId:string,intentInput:unknown,tokens:PilotTokens):{status:"noop";pilot:CorePilot}|{status:"planned";pilot:CorePilot;receipt:PilotReceipt} {
 const before=validatePilot(input,actorId),intent=pilotIntent(intentInput);
 const minted=Object.values(tokens).map(v=>id(v,"$.tokens"));if(new Set(minted).size!==3)fail("pilot-token","$","Tokens distintos necessários.");
 const used=new Set([before.revision,before.demoResource.revision,...before.effects.map(e=>e.revision),...before.receipts.flatMap(r=>[r.id,r.previousRevision,r.revision,r.before.resourceRevision,r.after.resourceRevision,r.before.effect?.revision,r.after.effect?.revision])]);
 if(minted.some(t=>used.has(t)))fail("pilot-token","$","Token de operação/revisão reutilizado.");
 let effects=before.effects,resource=before.demoResource,changed=false;
 if(intent.action==="spend"||intent.action==="recover"){
  const plan=planResourceOperation(resource,{operationId:tokens.operationId,stepId:tokens.operationId,resourceId:resource.id,kind:intent.action,quantity:2});
  if(plan.status!=="ready")fail("pilot-plan","$","Recurso exige revisão: "+plan.diagnostics.map(d=>d.code).join(","));
  resource={...resource,current:plan.step.after,revision:tokens.instanceRevision};changed=true;
 }else{
  const e=effects.find(e=>e.effectId===intent.effectId);
  if(!e||e.revision!==intent.expectedEffectRevision)fail("pilot-stale","$","Efeito ausente ou revisão incompatível.");
  if(intent.action==="enable"||intent.action==="disable"){
   const plan=planEffectTransition(effects,{effectId:e.effectId,kind:intent.action,expectedRevision:e.revision,revision:tokens.instanceRevision,eventId:tokens.operationId});
   if(plan.status!=="ready")fail("pilot-plan","$","Transição exige revisão.");effects=plan.effects;changed=plan.steps.length>0;
  }else if(intent.action==="refresh"){
   const start=intent.anchor!,deadline=BigInt(start)+10n;if(deadline>BigInt(Number.MAX_SAFE_INTEGER))fail("pilot-anchor","$","Âncora insegura.");
   const plan=planEffectApplication(effects,{...e,revision:tokens.instanceRevision,duration:{kind:"worldTime",clockId:"demo.clock",start,seconds:10,deadline:Number(deadline)}},{expectedRevision:e.revision});
   if(plan.status!=="ready")fail("pilot-plan","$","Refresh não equivalente.");effects=plan.effects;changed=plan.steps.length>0;
  }else{
   // Somente o efeito explicitamente escolhido; evento fictício manual, sem relógio nativo.
   const plan=planExpirations([e],{eventId:tokens.operationId,operationId:tokens.operationId,kind:"time.advanced",occurrence:1,sourceRef:before.subjectRef,contextRevision:before.revision,payload:{previous:0,next:intent.anchor,authorized:true,clockId:"demo.clock",clockRevision:before.revision}},{revisions:[{effectId:e.effectId,expectedRevision:e.revision,revision:tokens.instanceRevision}]});
   if(plan.status!=="ready")fail("pilot-plan","$","Expiração exige revisão.");const next=plan.effects[0]!;effects=effects.map(v=>v.effectId===e.effectId?next:v);changed=plan.steps.length>0;
  }
 }
 if(!changed)return {status:"noop",pilot:before};
 if(before.receipts.length>=PILOT_LIMITS.receipts)fail("pilot-ledger-full","$","Ledger cheio; não truncar/evictar recibos.");
 const draft:CorePilot={...before,revision:tokens.revision,effects,demoResource:resource};
 const receipt:PilotReceipt={id:tokens.operationId,fingerprint:canonicalData(intent),pilotId:before.pilotId,subjectRef:before.subjectRef,previousRevision:before.revision,revision:tokens.revision,before:pilotEvidence(before,intent.effectId),after:pilotEvidence(draft,intent.effectId),result:"committed"};
 return {status:"planned",pilot:validatePilot({...draft,receipts:[...before.receipts,receipt]},actorId),receipt};
}

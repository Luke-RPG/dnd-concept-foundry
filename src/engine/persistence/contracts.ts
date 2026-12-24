import { object,list,id,integer,fail } from "../data-validation.js";
import { subjectRef,subjectKey,type SubjectRef } from "../events/contracts.js";
import { effectBatch,type EffectInstance } from "../effects/contracts.js";
import { resourceSnapshot,type ResourceSnapshot } from "../resources/contracts.js";
import { validateModifierBatch } from "../modifiers/contracts.js";
import { canonicalData,PILOT_LIMITS } from "./data.js";
import { demoEffect } from "./catalog.js";
export const PILOT_FLAG="flags.dnd-concept.corePilot";
export interface PilotIntent {readonly action:"enable"|"disable"|"refresh"|"expire"|"spend"|"recover";readonly effectId:string|null;readonly expectedEffectRevision:string|null;readonly anchor:number|null}
export interface Evidence {readonly current:number;readonly resourceRevision:string;readonly effect:{readonly effectId:string;readonly revision:string;readonly state:EffectInstance["state"];readonly start:number}|null}
export interface PilotReceipt {readonly id:string;readonly fingerprint:string;readonly pilotId:string;readonly subjectRef:SubjectRef;readonly previousRevision:string;readonly revision:string;readonly before:Evidence;readonly after:Evidence;readonly result:"committed"}
export interface CorePilot {readonly formatVersion:1;readonly pilotId:string;readonly subjectRef:SubjectRef;readonly revision:string;readonly effects:readonly EffectInstance[];readonly demoResource:ResourceSnapshot;readonly receipts:readonly PilotReceipt[]}
export function pilotIntent(input:unknown):PilotIntent {
 const r=object(input,"$.intent",["action","effectId","expectedEffectRevision","anchor"]);
 if(!["enable","disable","refresh","expire","spend","recover"].includes(r.action as string))fail("pilot-action","$","Ação demo desconhecida.");
 const resource=r.action==="spend"||r.action==="recover";
 if(resource&&(r.effectId!==null||r.expectedEffectRevision!==null||r.anchor!==null))fail("pilot-action","$","Recurso não aceita dados de efeito.");
 if(!resource){id(r.effectId,"$.effectId");id(r.expectedEffectRevision,"$.expectedEffectRevision");if(r.action==="refresh"||r.action==="expire"){if(integer(r.anchor,"$.anchor")<0)fail("pilot-anchor","$","Âncora não negativa requerida.");}else if(r.anchor!==null)fail("pilot-anchor","$","Ação não aceita âncora.");}
 return {action:r.action as PilotIntent["action"],effectId:r.effectId as string|null,expectedEffectRevision:r.expectedEffectRevision as string|null,anchor:r.anchor as number|null};
}
function evidence(input:unknown):Evidence {
 const r=object(input,"$.evidence",["current","resourceRevision","effect"]),current=integer(r.current,"$.current");if(current<0||current>10)fail("pilot-resource","$","Saldo fora do piloto.");
 let effect:Evidence["effect"]=null;
 if(r.effect!==null){const e=object(r.effect,"$.evidence.effect",["effectId","revision","state","start"]);if(!["active","disabled","expired"].includes(e.state as string)||integer(e.start,"$.start")<0)fail("pilot-evidence","$","Estado/âncora inválidos.");effect={effectId:id(e.effectId,"$"),revision:id(e.revision,"$"),state:e.state as EffectInstance["state"],start:e.start as number};}
 return {current,resourceRevision:id(r.resourceRevision,"$"),effect};
}
export function pilotEvidence(pilot:CorePilot,effectId:string|null):Evidence {
 const e=pilot.effects.find(e=>e.effectId===effectId);
 return {current:pilot.demoResource.current!,resourceRevision:pilot.demoResource.revision,effect:e?{effectId:e.effectId,revision:e.revision,state:e.state,start:e.duration?.kind==="worldTime"?e.duration.start:0}:null};
}
export function validatePilot(input:unknown,actorId:string):CorePilot {
 canonicalData(input);id(actorId,"$.actorId");
 const p=object(input,"$.pilot",["formatVersion","pilotId","subjectRef","revision","effects","demoResource","receipts"]);
 if(p.formatVersion!==1)fail("pilot-version","$","Versão do piloto não suportada; não reparar automaticamente.");
 const subject=subjectRef(p.subjectRef);if(subject.kind!=="actor"||subject.actorId!==actorId)fail("pilot-subject","$","Piloto estrangeiro, clonado ou sintético.");
 const pilotId=id(p.pilotId,"$.pilotId"),revision=id(p.revision,"$.revision");
 const effects=effectBatch(p.effects);
 if(effects.reduce((n,e)=>n+e.contributions.length,0)>PILOT_LIMITS.contributions)fail("pilot-contributions","$","Orçamento agregado de contribuições excedido.");
 if(validateModifierBatch(effects.flatMap(e=>e.contributions)).status==="invalid")fail("pilot-contributions","$","IDs globais duplicados ou lote inválido.");
 for(const e of effects){
  if(subjectKey(e.origin)!==subjectKey(subject)||subjectKey(e.target)!==subjectKey(subject))fail("pilot-subject","$","Origem/alvo estrangeiro.");
  if(e.intensity!==2&&e.intensity!==4)fail("pilot-definition","$","Somente definições demo v1 permitidas.");
  const template=demoEffect(subject,e.effectId,e.intensity);
  if(!e.effectId.startsWith("demo.")||e.duration?.kind!=="worldTime"||e.duration.clockId!=="demo.clock"||e.duration.seconds!==10||e.duration.start<0)fail("pilot-definition","$","Instância fora do catálogo demo.");
  if(canonicalData(e)!==canonicalData({...template,state:e.state,duration:e.duration,revision:e.revision}))fail("pilot-definition","$","Definição, referência ou contribuição alterada.");
 }
 const resource=resourceSnapshot(p.demoResource);
 if(canonicalData(resource)!==canonicalData({id:"demo.resource",subject,revision:resource.revision,current:resource.current,capacity:10,unit:"demo.point",minimum:0,maximum:"capacity",overflow:"reject",reference:{kind:"demo",contentId:"demo.resource"}})||resource.current===null||resource.current<0||resource.current>10)fail("pilot-resource","$","Recurso fora do catálogo demo.");
 const ids=new Set<string>(),revisions=new Set<string>(),lastEffects=new Map<string,Evidence["effect"]>();
 const emitted=new Set(["demo.genesis","demo.resource.initial",...effects.map(e=>demoEffect(subject,e.effectId,e.intensity as 2|4).revision)]);
 let previous: PilotReceipt|undefined;
 const receipts=list(p.receipts,"$.receipts",PILOT_LIMITS.receipts).map(raw=>{
  const r=object(raw,"$.receipt",["id","fingerprint","pilotId","subjectRef","previousRevision","revision","before","after","result"]);
  const operationId=id(r.id,"$.receipt.id"),prior=id(r.previousRevision,"$.receipt.previousRevision"),next=id(r.revision,"$.receipt.revision");
  if(ids.has(operationId)||next===prior||revisions.has(next)||r.pilotId!==pilotId||canonicalData(subjectRef(r.subjectRef))!==canonicalData(subject)||r.result!=="committed")fail("pilot-receipt","$","Recibo duplicado/estrangeiro ou revisão inválida.");
  if(typeof r.fingerprint!=="string"||r.fingerprint.length>1024)fail("pilot-fingerprint","$","Fingerprint inválido.");
  let intent:PilotIntent;try{intent=pilotIntent(JSON.parse(r.fingerprint));}catch{fail("pilot-fingerprint","$","Intenção canônica inválida.");}
  if(canonicalData(intent)!==r.fingerprint)fail("pilot-fingerprint","$","Intenção não canônica.");
  const before=evidence(r.before),after=evidence(r.after);
  const newTokens=[operationId,next,intent.effectId?after.effect?.revision:after.resourceRevision];
  if(new Set(newTokens).size!==3||newTokens.some(t=>t===undefined||emitted.has(t)))fail("pilot-token","$","Token persistido reutilizado entre operações ou revisões.");
  for(const token of newTokens)emitted.add(token!);
  if(before.effect?.effectId!==(intent.effectId??undefined)||after.effect?.effectId!==(intent.effectId??undefined))fail("pilot-evidence","$","Evidência de outra instância.");
  if(previous&&(prior!==previous.revision||before.current!==previous.after.current||before.resourceRevision!==previous.after.resourceRevision))fail("pilot-continuity","$","Cadeia de recibos interrompida.");
  if(!previous&&(prior!=="demo.genesis"||before.current!==8||before.resourceRevision!=="demo.resource.initial"))fail("pilot-continuity","$","Ledger deve começar no snapshot inicial, sem truncar histórico.");
  if(revisions.has(prior)&&previous?.revision!==prior)fail("pilot-continuity","$","Revisão anterior reutilizada.");
  if(intent.effectId){if(!effects.some(e=>e.effectId===intent.effectId)||before.effect!.revision!==intent.expectedEffectRevision||before.effect!.revision===after.effect!.revision)fail("pilot-evidence","$","Instância/revisão de efeito incompatível.");
   const b=before.effect!,a=after.effect!;
   const valid=intent.action==="enable"?b.state==="disabled"&&a.state==="active"&&a.start===b.start:
    intent.action==="disable"?b.state==="active"&&a.state==="disabled"&&a.start===b.start:
    intent.action==="refresh"?b.state!=="expired"&&a.state===b.state&&a.start===intent.anchor&&a.start!==b.start:
    intent.action==="expire"?b.state!=="expired"&&a.state==="expired"&&a.start===b.start&&BigInt(intent.anchor!)>=BigInt(b.start)+10n:false;
   if(!valid)fail("pilot-evidence","$","Transição não corresponde à intenção permitida.");
   const last=lastEffects.get(intent.effectId)??{effectId:intent.effectId,revision:demoEffect(subject,intent.effectId,effects.find(e=>e.effectId===intent.effectId)!.intensity as 2|4).revision,state:"active",start:0};
   if(canonicalData(last)!==canonicalData(before.effect))fail("pilot-continuity","$","Evidência de efeito descontínua.");lastEffects.set(intent.effectId,after.effect);if(before.current!==after.current||before.resourceRevision!==after.resourceRevision)fail("pilot-evidence","$","Ação de efeito não pode cobrar recurso.");}
  else if(after.current-before.current!==(intent.action==="spend"?-2:2)||before.resourceRevision===after.resourceRevision)fail("pilot-evidence","$","Débito/recuperação não corresponde à ação cadastrada.");
  ids.add(operationId);revisions.add(prior);revisions.add(next);
  const receipt:PilotReceipt={id:operationId,fingerprint:r.fingerprint,pilotId,subjectRef:subject,previousRevision:prior,revision:next,before,after,result:"committed"};previous=receipt;return receipt;
 });
 const result:CorePilot={formatVersion:1,pilotId,subjectRef:subject,revision,effects,demoResource:resource,receipts};
 if(!previous&&(revision!=="demo.genesis"||resource.current!==8||resource.revision!=="demo.resource.initial"))fail("pilot-continuity","$","Estado alterado sem recibo; não inicializar nem reparar.");
 if(previous&&(previous.revision!==revision||previous.after.current!==resource.current||previous.after.resourceRevision!==resource.revision))fail("pilot-continuity","$","Último recibo não comprova estado atual.");
 for(const [effectId,last] of lastEffects)if(canonicalData(last)!==canonicalData(pilotEvidence(result,effectId).effect))fail("pilot-evidence","$","Estado de efeito diverge do recibo.");
 for(const e of effects)if(!lastEffects.has(e.effectId)&&(e.revision!==demoEffect(subject,e.effectId,e.intensity as 2|4).revision||e.state!=="active"||e.duration?.kind!=="worldTime"||e.duration.start!==0))fail("pilot-evidence","$","Instância alterada sem recibo correspondente.");
 canonicalData(result);return result;
}
/** Ausência de flag é ausência, nunca inicialização ou reparo. */
export function readPilotFlag(input:unknown,actorId:string):CorePilot|null {return input===undefined?null:validatePilot(input,actorId);}
/** Inicialização futura EXPLÍCITA; hoje retorna apenas dados de fixture em memória. */
export function createPilotFixture(actorId="demo.actor",pilotId="demo.pilot"):CorePilot {
 const subject:SubjectRef={kind:"actor",actorId};
 return validatePilot({formatVersion:1,pilotId,subjectRef:subject,revision:"demo.genesis",effects:[demoEffect(subject,"demo.effect4",4),demoEffect(subject,"demo.effect2",2)],demoResource:{id:"demo.resource",subject,revision:"demo.resource.initial",current:8,capacity:10,unit:"demo.point",minimum:0,maximum:"capacity",overflow:"reject",reference:{kind:"demo",contentId:"demo.resource"}},receipts:[]},actorId);
}

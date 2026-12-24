import { object, list, id, integer, textValue, fail } from "../data-validation.js";
export const EVENT_KINDS = Object.freeze(["effect.requested","effect.removeRequested","time.advanced","turn.start","turn.end","rest.completed","resource.requested","operation.committed"] as const);
export const EVENT_LIMITS = Object.freeze({ depth:8,events:128,intents:64,triggers:32,targets:16 });
export type EventKind = typeof EVENT_KINDS[number];
export type SubjectRef = { readonly kind:"actor";readonly actorId:string } | { readonly kind:"synthetic";readonly actorId:string;readonly sceneId:string;readonly tokenId:string };
export type EventPayload = { readonly definitionId:string;readonly instanceId:string;readonly groupKey:string;readonly durationId:string;readonly policy:"refresh"|"independent"|"reject" } |
  { readonly instanceId:string;readonly reason:string } | { readonly previous:number;readonly next:number;readonly authorized:boolean;readonly clockId:string;readonly clockRevision:string } |
  { readonly encounterId:string;readonly combatantId:string;readonly direction:"forward"|"reverse";readonly anchorOccurrence:number;readonly removed:boolean } |
  { readonly restId:string;readonly confirmed:boolean } | { readonly resourceId:string;readonly intent:"spend"|"recover";readonly quantity:number } |
  { readonly receiptId:string;readonly steps:readonly string[];readonly status:"committed"|"failed"|"needsReview" };
interface EventIdentity {
  readonly eventId:string;readonly operationId:string;readonly parentEventId?:string;readonly kind:EventKind;readonly occurrence:number;
  readonly sourceRef:SubjectRef;readonly targetRef?:SubjectRef;readonly contextRevision:string;
}
type PayloadFor<K extends EventKind> = K extends "effect.requested" ? Extract<EventPayload,{definitionId:string}> :
 K extends "effect.removeRequested" ? Extract<EventPayload,{reason:string}> : K extends "time.advanced" ? Extract<EventPayload,{previous:number}> :
 K extends "turn.start"|"turn.end" ? Extract<EventPayload,{encounterId:string}> : K extends "rest.completed" ? Extract<EventPayload,{restId:string}> :
 K extends "resource.requested" ? Extract<EventPayload,{resourceId:string}> : Extract<EventPayload,{receiptId:string}>;
export type EventEnvelope = EventIdentity & {[K in EventKind]:{readonly kind:K;readonly payload:PayloadFor<K>}}[EventKind];
export function subjectRef(input:unknown,path="$subject"):SubjectRef {
  const s=object(input,path,["kind","actorId","sceneId","tokenId"],["kind","actorId"]);
  const actorId=id(s.actorId,path);
  if(s.kind==="actor"){object(s,path,["kind","actorId"]);return {kind:s.kind,actorId};}
  if(s.kind==="synthetic"){object(s,path,["kind","actorId","sceneId","tokenId"]);return {kind:s.kind,actorId,sceneId:id(s.sceneId,path),tokenId:id(s.tokenId,path)};}
  return fail("subject",path,"Referência de sujeito desconhecida.");
}
export function subjectKey(subject:SubjectRef):string { return JSON.stringify(subject.kind==="actor"?[subject.kind,subject.actorId]:[subject.kind,subject.sceneId,subject.tokenId,subject.actorId]); }
function bool(input:unknown,path:string):boolean { if(typeof input!=="boolean")fail("boolean",path,"Informe booleano explícito.");return input; }
function oneOf<T extends string>(input:unknown,values:readonly T[],path:string):T { if(!values.includes(input as T))fail("enum",path,"Valor não permitido.");return input as T; }
export function eventEnvelope(input:unknown):EventEnvelope {
  const e=object(input,"$event",["eventId","operationId","parentEventId","kind","occurrence","sourceRef","targetRef","contextRevision","payload"],["eventId","operationId","kind","occurrence","sourceRef","contextRevision","payload"]);
  const kind=oneOf(e.kind,EVENT_KINDS,"$event.kind"),occurrence=integer(e.occurrence,"$event.occurrence");
  if(occurrence<0)fail("occurrence","$event.occurrence","Ocorrência deve ser não negativa.");
  let payload:EventPayload;
  switch(kind){
    case "effect.requested":{const p=object(e.payload,"$payload",["definitionId","instanceId","groupKey","durationId","policy"]);payload={definitionId:id(p.definitionId,"$payload"),instanceId:id(p.instanceId,"$payload"),groupKey:id(p.groupKey,"$payload"),durationId:id(p.durationId,"$payload"),policy:oneOf(p.policy,["refresh","independent","reject"],"$payload")};break;}
    case "effect.removeRequested":{const p=object(e.payload,"$payload",["instanceId","reason"]);payload={instanceId:id(p.instanceId,"$payload"),reason:textValue(p.reason,"$payload")};break;}
    case "time.advanced":{const p=object(e.payload,"$payload",["previous","next","authorized","clockId","clockRevision"]);payload={previous:integer(p.previous,"$payload"),next:integer(p.next,"$payload"),authorized:bool(p.authorized,"$payload"),clockId:id(p.clockId,"$payload"),clockRevision:id(p.clockRevision,"$payload")};break;}
    case "turn.start":case "turn.end":{const p=object(e.payload,"$payload",["encounterId","combatantId","direction","anchorOccurrence","removed"]);payload={encounterId:id(p.encounterId,"$payload"),combatantId:id(p.combatantId,"$payload"),direction:oneOf(p.direction,["forward","reverse"],"$payload"),anchorOccurrence:integer(p.anchorOccurrence,"$payload"),removed:bool(p.removed,"$payload")};if(payload.anchorOccurrence<0)fail("occurrence","$payload","Ocorrência não negativa requerida.");break;}
    case "rest.completed":{const p=object(e.payload,"$payload",["restId","confirmed"]);payload={restId:id(p.restId,"$payload"),confirmed:bool(p.confirmed,"$payload")};break;}
    case "resource.requested":{const p=object(e.payload,"$payload",["resourceId","intent","quantity"]);payload={resourceId:id(p.resourceId,"$payload"),intent:oneOf(p.intent,["spend","recover"],"$payload"),quantity:integer(p.quantity,"$payload")};if(payload.quantity<=0)fail("quantity","$payload","Quantidade deve ser positiva.");break;}
    case "operation.committed":{const p=object(e.payload,"$payload",["receiptId","steps","status"]);payload={receiptId:id(p.receiptId,"$payload"),steps:list(p.steps,"$payload.steps",64).map(s=>id(s,"$payload.steps")),status:oneOf(p.status,["committed","failed","needsReview"],"$payload")};break;}
  }
  // O switch acima valida a correlação kind/payload antes desta união discriminada.
  return {eventId:id(e.eventId,"$event.eventId"),operationId:id(e.operationId,"$event.operationId"),kind,occurrence,sourceRef:subjectRef(e.sourceRef),contextRevision:id(e.contextRevision,"$event.contextRevision"),payload,
    ...(Object.hasOwn(e,"targetRef")?{targetRef:subjectRef(e.targetRef)}:{}),...(Object.hasOwn(e,"parentEventId")?{parentEventId:id(e.parentEventId,"$event.parentEventId")}:{})} as EventEnvelope;
}

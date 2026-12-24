import { object,id,integer,fail } from "../../engine/data-validation.js";
import { subjectRef,subjectKey,type SubjectRef } from "../../engine/events/contracts.js";
import { resourceSnapshot,type ResourceSnapshot } from "../../engine/resources/contracts.js";
import { planResourceOperation } from "../../engine/resources/planner.js";
import type { OperationStep,OperationReceipt } from "../../engine/operations/contracts.js";
export interface OperationRequest {readonly operationId:string;readonly originSessionId:string;readonly actionId:string;readonly subject:SubjectRef;readonly resourceId:string}
export interface AuthorizedOperation {readonly userId:string;readonly sessionId:string;readonly permissionRevision:string;readonly role:"gm"|"owner"|"observer"|"none";readonly canModify:boolean;readonly requiresGM:boolean;readonly snapshot:ResourceSnapshot;readonly kind:"spend"|"recover";readonly quantity:number}
export type WriteOutcome={readonly status:"confirmed";readonly after:number;readonly revision:string}|{readonly status:"failedNoWrite"}|{readonly status:"uncertain"};
/** Portas de host confiáveis, somente simuladas nesta entrega; nunca conteúdo importado. */
export interface OperationPort {read(request:OperationRequest):Promise<AuthorizedOperation>;write(step:OperationStep):Promise<WriteOutcome>}
function requestData(input:unknown):OperationRequest {const r=object(input,"$.request",["operationId","originSessionId","actionId","subject","resourceId"]);return {operationId:id(r.operationId,"$.request"),originSessionId:id(r.originSessionId,"$.request"),actionId:id(r.actionId,"$.request"),subject:subjectRef(r.subject),resourceId:id(r.resourceId,"$.request")};}
function authorized(input:unknown,request:OperationRequest,sessionId:string):AuthorizedOperation {
 const a=object(input,"$.authority",["userId","sessionId","permissionRevision","role","canModify","requiresGM","snapshot","kind","quantity"]);
 const snapshot=resourceSnapshot(a.snapshot);
 if(!["gm","owner"].includes(a.role as string)||a.canModify!==true||(a.requiresGM!==true&&a.requiresGM!==false)||(a.requiresGM===true&&a.role!=="gm"))fail("permission","$.authority","Operação não autorizada pela sessão corrente.");
 if(id(a.sessionId,"$.authority")!==sessionId||subjectKey(snapshot.subject)!==subjectKey(request.subject)||snapshot.id!==request.resourceId||snapshot.subject.kind!=="actor")fail("authority-subject","$.authority","Sessão, sujeito ou recurso incompatível; sintético bloqueado.");
 if(a.kind!=="spend"&&a.kind!=="recover")fail("kind","$.authority","Ação não cadastrada.");
 const quantity=integer(a.quantity,"$.authority.quantity");if(quantity<=0)fail("quantity","$.authority","Quantidade autorizada inválida.");
 return {userId:id(a.userId,"$.authority"),sessionId,permissionRevision:id(a.permissionRevision,"$.authority"),role:a.role as AuthorizedOperation["role"],canModify:true,requiresGM:a.requiresGM,snapshot,kind:a.kind,quantity};
}
export class OperationCoordinator {
 readonly #ledger=new Map<string,{fingerprint:string;receipt:OperationReceipt}>();
 readonly #busySubjects=new Set<string>();
 readonly #sessionId:string;
 constructor(sessionId:string){this.#sessionId=id(sessionId,"$.sessionId");}
 async execute(input:unknown,port:OperationPort,confirm:(step:OperationStep)=>Promise<boolean>):Promise<OperationReceipt>{
  let request:OperationRequest;
  try{request=requestData(input);}catch{return {operationId:"invalid",sessionId:this.#sessionId,status:"failed",code:"invalid-request"};}
  const sessionId=this.#sessionId;const fingerprint=JSON.stringify(request);const previous=this.#ledger.get(request.operationId);
  if(previous)return structuredClone(previous.fingerprint===fingerprint?previous.receipt:{operationId:request.operationId,sessionId,status:"failed",code:"id-collision"});
  if(this.#ledger.size>=256)return {operationId:request.operationId,sessionId,status:"failed",code:"session-limit"};
  const remember=(status:OperationReceipt["status"],code:string,extra:Partial<OperationReceipt>={}):OperationReceipt=>{
   const receipt:OperationReceipt={operationId:request.operationId,sessionId,status,code,...extra};this.#ledger.set(request.operationId,{fingerprint,receipt});return structuredClone(receipt);
  };
  if(request.originSessionId!==sessionId)return remember("needsReview","previous-session");
  if(request.subject.kind!=="actor")return remember("failed","synthetic-not-proven");
  const subject=subjectKey(request.subject);
  if(this.#busySubjects.has(subject))return remember("failed","subject-busy");
  this.#busySubjects.add(subject);
  remember("pending","awaiting-authorization");
  try{
   const initial=authorized(await port.read(request),request,sessionId);
   const initialPlan=planResourceOperation(initial.snapshot,{operationId:request.operationId,stepId:request.actionId,resourceId:request.resourceId,kind:initial.kind,quantity:initial.quantity});
   if(initialPlan.status!=="ready")return remember(initialPlan.status==="pending"?"pending":"failed","plan-"+initialPlan.status);
   if(!await confirm(structuredClone(initialPlan.step)))return remember("cancelled","confirmation-cancelled");
   const current=authorized(await port.read(request),request,sessionId);
   if(JSON.stringify(current)!==JSON.stringify(initial))return remember("failed","snapshot-conflict");
   const plan=planResourceOperation(current.snapshot,{operationId:request.operationId,stepId:request.actionId,resourceId:request.resourceId,kind:current.kind,quantity:current.quantity});
   if(plan.status!=="ready"||JSON.stringify(plan)!==JSON.stringify(initialPlan))return remember("failed","plan-conflict");
   remember("committing","awaiting-confirmation",{userId:current.userId,step:plan.step});
   let outcome:WriteOutcome;
   try{outcome=await port.write(structuredClone(plan.step));}catch{return remember("needsReview","write-uncertain",{userId:current.userId,step:plan.step});}
   if(outcome.status==="failedNoWrite")return remember("failed","write-rejected");
   if(outcome.status!=="confirmed")return remember("needsReview","write-uncertain");
   if(integer(outcome.after,"$.ack")!==plan.step.after||id(outcome.revision,"$.ack")===plan.step.expectedRevision)return remember("needsReview","confirmation-mismatch");
   const final=authorized(await port.read(request),request,sessionId);
   if(final.userId!==current.userId||final.role!==current.role||final.permissionRevision!==current.permissionRevision||final.snapshot.current!==plan.step.after||final.snapshot.revision!==outcome.revision)return remember("needsReview","post-write-conflict");
   return remember("committed","write-confirmed",{userId:current.userId,step:plan.step,revision:outcome.revision});
  }catch{
   return remember(this.#ledger.get(request.operationId)?.receipt.status==="committing"?"needsReview":"failed","authorization-or-validation");
  }finally{this.#busySubjects.delete(subject);}
 }
}

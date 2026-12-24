import { object,id,integer,fail,diagnostic,type Diagnostic } from "../engine/data-validation.js";
import { pilotIntent,type PilotIntent,type CorePilot,type PilotReceipt,validatePilot } from "../engine/persistence/contracts.js";
import { canonicalData } from "../engine/persistence/data.js";
import { planPilotOperation } from "../engine/persistence/planner.js";
import { PilotAuthority,pilotUpdatePayload,PILOT_UPDATE_OPTIONS,type PilotPort } from "./pilot-authority.js";
export interface PilotRequest {readonly id:string;readonly expectedRevision:string;readonly intent:PilotIntent}
export type PilotOutcome={readonly status:"committed"|"replayed"|"reconciled";readonly receipt:PilotReceipt}|{readonly status:"noop"|"cancelled"}|{readonly status:"blocked"|"needsReview";readonly diagnostics:readonly Diagnostic[]};
// Compartilhado entre portas neste runtime; não é lock de servidor/duas abas.
const busySubjects=new Set<string>();
export class PilotOperations {
 private readonly authority:PilotAuthority;private readonly issued=new Map<string,string>();private readonly used=new Set<string>();
 private readonly uncertain=new Map<string,string>();private closed=false;
 constructor(scope:unknown,private readonly port:PilotPort,private readonly timeoutMs=15000){this.authority=new PilotAuthority(scope);if(integer(timeoutMs,"$.timeout")<1||timeoutMs>30000)fail("pilot-timeout-config","$","Prazo técnico deve estar entre1 e30000ms.");}
 close():void {this.closed=true;this.authority.revoke();this.issued.clear();}
 read():CorePilot {if(this.closed)fail("pilot-revoked","$","Sessão encerrada.");return this.authority.read(this.port).pilot;}
 private token(pilot:CorePilot):string {
  if(this.used.size>=2048)fail("pilot-session-limit","$","Limite de IDs da sessão atingido; revisar/abrir nova sessão.");
  const value=id(this.port.nextId(),"$.host.id");
  const historical=new Set([pilot.revision,pilot.demoResource.revision,...pilot.effects.map(e=>e.revision),...pilot.receipts.flatMap(r=>[r.id,r.previousRevision,r.revision,r.before.resourceRevision,r.after.resourceRevision,r.before.effect?.revision,r.after.effect?.revision])]);
  if(this.used.has(value)||historical.has(value))fail("pilot-token","$","Host reutilizou identificador.");this.used.add(value);return value;
 }
 prepare(intentInput:unknown):PilotRequest {
  const pilot=this.read();if(this.uncertain.size)fail("pilot-uncertain","$","Reconciliar operação incerta antes de continuar.");
  const request={id:this.token(pilot),expectedRevision:pilot.revision,intent:pilotIntent(intentInput)};
  if(this.issued.size>=256)fail("pilot-session-limit","$","Muitas intenções abertas.");
  this.issued.set(request.id,canonicalData(request));return structuredClone(request);
 }
 private request(input:unknown):PilotRequest {
  const r=object(input,"$.request",["id","expectedRevision","intent"]);return {id:id(r.id,"$.request.id"),expectedRevision:id(r.expectedRevision,"$.request.expectedRevision"),intent:pilotIntent(r.intent)};
 }
 async execute(input:unknown,confirm:(preview:{readonly intent:PilotIntent;readonly next:CorePilot})=>Promise<boolean>):Promise<PilotOutcome> {
  let attempted=false,operationId:string|null=null,lock:string|null=null,plannedFingerprint="";
  try{
   const request=this.request(input);operationId=request.id;
   const initial=this.authority.read(this.port),fingerprint=canonicalData(request.intent),existing=initial.pilot.receipts.find(r=>r.id===request.id);
   if(existing){if(existing.fingerprint!==fingerprint)fail("pilot-collision","$","ID já confirmado com outra intenção.");return {status:"replayed",receipt:existing};}
   if(this.uncertain.size)fail("pilot-uncertain","$","Operação incerta exige reconciliação explícita.");
   if(this.issued.get(request.id)!==canonicalData(request))fail("pilot-not-issued","$","Operação antiga/estrangeira não será retomada.");
   if(request.expectedRevision!==initial.pilot.revision)fail("pilot-stale","$","Revisão do agregado mudou.");
   lock=this.authority.scope.worldId+":"+this.authority.scope.actorUuid;
   if(busySubjects.has(lock)){lock=null;fail("pilot-busy","$","Outra operação local está em andamento.");}busySubjects.add(lock);
   const tokens={operationId:request.id,revision:this.token(initial.pilot),instanceRevision:this.token(initial.pilot)};
   const plan=planPilotOperation(initial.pilot,this.authority.scope.actorId,request.intent,tokens);
   if(plan.status==="noop"){this.issued.delete(request.id);return {status:"noop"};}
   plannedFingerprint=canonicalData(plan.pilot);
   const approved=await confirm({intent:structuredClone(request.intent),next:structuredClone(plan.pilot)});
   const current=this.authority.read(this.port,initial.lease);
   if(canonicalData(current.pilot)!==canonicalData(initial.pilot)||current.preserved!==initial.preserved)fail("pilot-conflict","$","Snapshot persistido mudou durante a confirmação.");
   this.issued.delete(request.id);
   if(approved!==true)return {status:"cancelled"};
   const replan=planPilotOperation(current.pilot,this.authority.scope.actorId,request.intent,tokens);
   if(replan.status!=="planned"||canonicalData(replan.pilot)!==plannedFingerprint)fail("pilot-conflict","$","Plano mudou após confirmação.");
   attempted=true;this.uncertain.set(request.id,fingerprint);
   let timer:ReturnType<typeof setTimeout>|undefined;let response:unknown;
   try{response=await Promise.race([this.port.write(pilotUpdatePayload(replan.pilot,this.authority.scope.actorId),{...PILOT_UPDATE_OPTIONS}),new Promise<never>((_resolve,reject)=>{timer=setTimeout(()=>{try{fail("pilot-timeout","$","Resposta de gravação excedeu o prazo; revisar sem retry.");}catch(error){reject(error);}},this.timeoutMs);})]);}
   finally{if(timer!==undefined)clearTimeout(timer);}
   const observed=this.authority.read(this.port,initial.lease);
   const preserved=this.port.preservedAfterWrite?this.port.preservedAfterWrite(initial.preserved,observed.preserved):observed.preserved===initial.preserved;
   if(response===undefined||canonicalData(validatePilot(response,this.authority.scope.actorId))!==plannedFingerprint||canonicalData(observed.pilot)!==plannedFingerprint||!preserved)fail("pilot-ack","$","Resposta/estado/preservação divergente; não repetir gravação.");
   this.uncertain.delete(request.id);return {status:"committed",receipt:replan.receipt};
  }catch(error){if(attempted&&operationId)this.uncertain.set(operationId,this.uncertain.get(operationId)??plannedFingerprint);return {status:attempted?"needsReview":"blocked",diagnostics:[diagnostic(error)]};}
  finally{if(lock)busySubjects.delete(lock);if(operationId)this.issued.delete(operationId);}
 }
 /** Leitura explícita, sem retry/rollback. Ausência de recibo mantém revisão humana pendente. */
 reconcile(operationId:unknown,intentInput:unknown):PilotOutcome {
  try{const operation=id(operationId,"$.operationId"),fingerprint=canonicalData(pilotIntent(intentInput)),pilot=this.read(),receipt=pilot.receipts.find(r=>r.id===operation);
   const known=this.uncertain.get(operation);if(known!==undefined&&known!==fingerprint)fail("pilot-collision","$","Intenção difere da operação incerta.");
   if(!receipt)return {status:"needsReview",diagnostics:[{code:"pilot-reconcile-missing",path:operation,message:"Recibo ausente; não reenviar automaticamente, inclusive após reinício sem diário externo."}]};
   if(receipt.fingerprint!==fingerprint)fail("pilot-collision","$","Recibo pertence a outra intenção.");
   this.uncertain.delete(operation);return {status:"reconciled",receipt};
  }catch(error){return {status:"blocked",diagnostics:[diagnostic(error)]};}
 }
}

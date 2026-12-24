import { object,id,integer,fail } from "../engine/data-validation.js";
import { resourceSnapshot } from "../engine/resources/contracts.js";
import { subjectKey } from "../engine/events/contracts.js";
import { OperationCoordinator,type OperationPort } from "../services/operations/coordinator.js";
import type { OperationStep } from "../engine/operations/contracts.js";
/** Porta real deliberadamente fechada: ADR-030. Não resolve Documents ou campanhas. */
export function executeRealCoreOperation(_request:unknown){return {status:"blocked" as const,code:"persistence-not-authorized"};}
/** Fixture isolada em memória. Não confere autoridade sobre nenhum documento Foundry. */
export function createSimulatedResourceAdapter(input:unknown){
 const c=object(input,"$.simulation",["sessionId","userId","role","resource","actionId","kind","quantity"]);
 const sessionId=id(c.sessionId,"$.sessionId"),userId=id(c.userId,"$.userId"),actionId=id(c.actionId,"$.actionId");
 if(!["gm","owner","observer","none"].includes(c.role as string)||!["spend","recover"].includes(c.kind as string))fail("simulation-config","$","Configuração de fixture inválida.");
 let snapshot=resourceSnapshot(c.resource);const quantity=integer(c.quantity,"$.quantity");
 if(snapshot.subject.kind!=="actor"||snapshot.reference.kind!=="demo"||!snapshot.id.startsWith("demo.")||quantity<=0)fail("simulation-demo","$","Adaptador restrito a um recurso demo sem segredos.");
 let revision=0;
 const coordinator=new OperationCoordinator(sessionId);
 const port:OperationPort={
  async read(request){if(request.actionId!==actionId||subjectKey(request.subject)!==subjectKey(snapshot.subject))fail("simulation-action","$","Ação ou sujeito fora da fixture.");return {userId,sessionId,permissionRevision:"demo.permission",role:c.role as "gm"|"owner"|"observer"|"none",canModify:c.role==="gm"||c.role==="owner",requiresGM:false,snapshot:structuredClone(snapshot),kind:c.kind as "spend"|"recover",quantity};},
  async write(step){if(step.kind!=="setDemoResource"||subjectKey(step.subject)!==subjectKey(snapshot.subject)||step.resourceId!==snapshot.id||step.expectedRevision!==snapshot.revision||step.before!==snapshot.current)return {status:"failedNoWrite"};snapshot={...snapshot,current:step.after,revision:"demo.simulation."+(++revision)};return {status:"confirmed",after:step.after,revision:snapshot.revision};}
 };
 return {mode:"simulation" as const,read:()=>structuredClone(snapshot),execute:(request:unknown,confirm:(step:OperationStep)=>Promise<boolean>)=>coordinator.execute(request,port,confirm)};
}

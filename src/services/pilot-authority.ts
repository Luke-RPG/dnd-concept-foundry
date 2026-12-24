import { object,id,integer,fail } from "../engine/data-validation.js";
import { validatePilot,PILOT_FLAG,type CorePilot } from "../engine/persistence/contracts.js";
import { canonicalData } from "../engine/persistence/data.js";
/** Evidência recolhida pelo host nativo ou harness; nunca por payload de conteúdo. */
export interface PilotScope {readonly worldId:string;readonly actorId:string;readonly actorUuid:string;readonly pilotId:string;readonly userId:string;readonly sessionId:string}
export interface LabEvidence extends PilotScope {readonly actorType:"character";readonly registered:boolean;readonly isToken:boolean;readonly isGM:boolean;readonly canModify:boolean;readonly otherOwners:number;readonly activeGMs:number;readonly competingSession:boolean;readonly permissionRevision:string}
export interface PilotRead {readonly authority:LabEvidence;readonly aggregate:unknown;readonly preserved:string}
export interface PilotPort {inspect():PilotRead;nextId():string;write(payload:Record<string,unknown>,options:{diff:false;recursive:true}):Promise<unknown>;
 /** Somente após tentativa própria de escrita; comparação pré-commit permanece estrita. */
 preservedAfterWrite?(before:string,after:string):boolean}
export function pilotScope(input:unknown):PilotScope {
 const r=object(input,"$.scope",["worldId","actorId","actorUuid","pilotId","userId","sessionId"]);
 return {worldId:id(r.worldId,"$"),actorId:id(r.actorId,"$"),actorUuid:id(r.actorUuid,"$"),pilotId:id(r.pilotId,"$"),userId:id(r.userId,"$"),sessionId:id(r.sessionId,"$")};
}
export function authorizePilot(input:unknown,scopeInput:unknown):LabEvidence {
 const scope=pilotScope(scopeInput),r=object(input,"$.authority",[...Object.keys(scope),"actorType","registered","isToken","isGM","canModify","otherOwners","activeGMs","competingSession","permissionRevision"]);
 for(const key of Object.keys(scope) as (keyof PilotScope)[])if(r[key]!==scope[key])fail("pilot-authority","$","Identidade do laboratório, Actor, piloto, GM ou sessão mudou.");
 if(r.actorType!=="character"||r.registered!==true||r.isToken!==false||r.isGM!==true||r.canModify!==true||integer(r.otherOwners,"$")!==0||integer(r.activeGMs,"$")!==1||r.competingSession!==false||scope.actorUuid!=="Actor."+scope.actorId)fail("pilot-authority","$","Piloto requer GM exclusivo, Actor registrado não sintético e sessão supervisionada sem conflito detectado.");
 return {...scope,actorType:"character",registered:true,isToken:false,isGM:true,canModify:true,otherOwners:0,activeGMs:1,competingSession:false,permissionRevision:id(r.permissionRevision,"$")};
}
/** Payload único de forma fechada. Arrays substituem; nenhum campo antigo omitido. Sem chamada nativa. */
export function pilotUpdatePayload(input:unknown,actorId:string):Record<string,unknown> {return {[PILOT_FLAG]:validatePilot(input,actorId)};}
export const PILOT_UPDATE_OPTIONS=Object.freeze({diff:false as const,recursive:true as const});
/** Uma revogação mata esta sessão e todos os callbacks. Permissão restaurada não a reativa. */
export class PilotAuthority {
 readonly scope:PilotScope;private revoked=false;
 constructor(scope:unknown){this.scope=pilotScope(scope);}
 revoke():void {this.revoked=true;}
 read(port:PilotPort,lease?:string):{pilot:CorePilot;lease:string;preserved:string} {
  if(this.revoked)fail("pilot-revoked","$","Sessão revogada; abrir nova sessão supervisionada.");
  try {
  const raw=port.inspect(),authority=authorizePilot(raw.authority,this.scope),currentLease=canonicalData(authority);
  if(lease!==undefined&&lease!==currentLease){this.revoke();fail("pilot-revoked","$","Autorização mudou durante a espera.");}
  if(typeof raw.preserved!=="string")fail("pilot-preserved","$","Snapshot persistido F1/flags necessário.");
  const pilot=validatePilot(raw.aggregate,this.scope.actorId);
  if(pilot.pilotId!==this.scope.pilotId)fail("pilot-identity","$","Piloto não autorizado.");
  return {pilot,lease:currentLease,preserved:raw.preserved};
  }catch(error){this.revoke();throw error;}
 }
}

import { fail } from "../engine/data-validation.js";
import { validatePilot } from "../engine/persistence/contracts.js";
import { canonicalData } from "../engine/persistence/data.js";
import { pilotActorData } from "../engine/persistence/snapshot.js";
import { authorizePilot,type PilotScope,type PilotPort } from "../services/pilot-authority.js";
export const LAB_WORLD_ID="dandd-concept-laboratorio";
export interface PilotUser {readonly id:string;readonly isGM:boolean;readonly active:boolean}
export interface NativePilotActor {readonly id:string;readonly uuid:string;readonly type:string;readonly isToken:boolean;
 readonly items:{readonly contents:readonly unknown[]};readonly effects:{readonly contents:readonly unknown[]};
 canUserModify(user:PilotUser,action:string):boolean;testUserPermission(user:PilotUser,permission:string):boolean;
 toObject():Record<string,unknown>;update(data:Record<string,unknown>,options:Record<string,unknown>):Promise<NativePilotActor|undefined>}
export interface PilotGame {readonly world:{readonly id:string};readonly user:PilotUser;readonly users:{readonly contents:readonly PilotUser[]};readonly actors:{get(id:string):NativePilotActor|undefined}}
export interface NativePilotSession {revoked:boolean;competing:boolean;permissionRevision:string}
/** LIVE-ISSUE-01: única exceção após update próprio. Demais stats/flags/F1/ownership são preservados. */
export function pilotDocumentPreservedAfterWrite(before:string,after:string):boolean {
 if(before===after)return true;
 try{
  const a=JSON.parse(before),b=JSON.parse(after);
  for(const source of [a,b]){
   const stats=source?._stats;
   if(!stats||typeof stats!=="object"||Array.isArray(stats)||!Object.hasOwn(stats,"modifiedTime"))return false;
   const value=stats.modifiedTime;if(value!==null&&(typeof value!=="number"||!Number.isSafeInteger(value)||value<0))return false;
   delete stats.modifiedTime;
  }
  // A resposta deve comprovar o timestamp administrado pelo servidor; ausência/null não confirmam update.
  if(JSON.parse(after)._stats.modifiedTime===null)return false;
  return JSON.stringify(a)===JSON.stringify(b);
 }catch{return false;}
}
/** Interna, não exportada em ConceptCore. Host real é game; testes injetam fixture identificada. */
export function createNativePilotPort(host:()=>PilotGame,scope:PilotScope,session:NativePilotSession,nextId:()=>string):PilotPort {
 function inspect(){
  const game=host(),actor=game.actors.get(scope.actorId);
  if(session.revoked||session.competing||game.world.id!==LAB_WORLD_ID||scope.worldId!==LAB_WORLD_ID||!actor)fail("pilot-native-gate","$","Sessão nativa revogada ou fora do laboratório aprovado.");
  const source=actor.toObject(),flags=source.flags as Record<string,unknown>|undefined,namespace=flags?.["dnd-concept"] as Record<string,unknown>|undefined;
  const pilot=validatePilot(namespace?.corePilot,scope.actorId);
  if(pilot.pilotId!==scope.pilotId||actor.items.contents.length||actor.effects.contents.length||canonicalData(source.system)!==canonicalData(pilotActorData()))fail("pilot-native-fixture","$","Piloto, dados F1 ou fontes nativas divergem da fixture aprovada.");
  const authority={...scope,worldId:game.world.id,userId:game.user.id,actorId:actor.id,actorUuid:actor.uuid,actorType:actor.type,registered:game.actors.get(actor.id)===actor,isToken:actor.isToken,isGM:game.user.isGM,canModify:actor.canUserModify(game.user,"update"),otherOwners:game.users.contents.filter(u=>u.id!==game.user.id&&actor.testUserPermission(u,"OWNER")).length,activeGMs:game.users.contents.filter(u=>u.isGM&&u.active).length,competingSession:session.competing,permissionRevision:session.permissionRevision};
  const checkedAuthority=authorizePilot(authority,scope);
  // toObject() é API nativa confiável; cópia sem agregado para detectar qualquer edição paralela F1/flags.
  if(namespace)delete namespace.corePilot;
  return {actor,authority:checkedAuthority,aggregate:pilot,preserved:JSON.stringify(source)};
 }
 return {inspect,nextId,preservedAfterWrite:pilotDocumentPreservedAfterWrite,async write(payload,options){
  const before=inspect(),keys=Object.keys(payload);if(keys.length!==1||keys[0]!=="flags.dnd-concept.corePilot")fail("pilot-native-payload","$","Somente atualização do agregado permitida.");
  const next=validatePilot(payload[keys[0]!],scope.actorId),last=next.receipts.at(-1);
  if(next.pilotId!==scope.pilotId||!last||last.previousRevision!==(before.aggregate as ReturnType<typeof validatePilot>).revision||last.revision!==next.revision)fail("pilot-native-revision","$","Recibo não corresponde à revisão persistida atual.");
  const response=await before.actor.update({[keys[0]!]:next},{...options});
  const after=inspect();if(!pilotDocumentPreservedAfterWrite(before.preserved,after.preserved))fail("pilot-native-preserved","$","Campos externos ao piloto mudaram; revisar sem retry.");
  if(!response||response.id!==scope.actorId||response.uuid!==scope.actorUuid)return undefined;
  const raw=response.toObject(),flag=(raw.flags as Record<string,Record<string,unknown>>|undefined)?.["dnd-concept"]?.corePilot;
  return validatePilot(flag,scope.actorId);
 }};
}

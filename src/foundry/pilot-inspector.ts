import { CalculationInspector } from "../applications/calculation-inspector.js";
import { collectPilotSnapshot,explainPilotSnapshot } from "../engine/persistence/snapshot.js";
import type { PilotOperations } from "../services/pilot-operations.js";
import type { PilotScope } from "../services/pilot-authority.js";
/** Só o controlador de laboratório possui a sessão. Sem controles de gravação no inspetor. */
export async function openPilotCalculationInspector(service:PilotOperations,scope:PilotScope){
 const authorize=()=>{
  try{const pilot=service.read();return {userId:scope.userId,subjectId:scope.actorId,snapshotRevision:pilot.revision,permissionRevision:scope.sessionId,role:"gm" as const,canRead:true};}
  catch{return {userId:scope.userId,subjectId:scope.actorId,snapshotRevision:"demo.revoked",permissionRevision:scope.sessionId,role:"none" as const,canRead:false};}
 };
 const app=new CalculationInspector({subjectId:scope.actorId,authorize,async load(selector){
  const snapshot=collectPilotSnapshot(service.read(),scope.actorId),result=explainPilotSnapshot(snapshot,selector);
  if(result.status!=="ok")throw Error("Explicação do piloto indisponível.");
  return {explanation:result.explanation,policy:{subjectId:scope.actorId,snapshotRevision:snapshot.pilot.revision,classifications:result.explanation.requiredClassifications.map(id=>({id,visibility:"gm"}))}};
 }},"ability.str.score");await app.render({force:true});return app;
}

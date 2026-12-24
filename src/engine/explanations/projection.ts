import { object,list,id,textValue,fail } from "../data-validation.js";
import { cloneExplanationData,explainCalculation } from "./explain.js";
import type { InternalExplanation } from "./contracts.js";
export interface ViewerGrant {readonly userId:string;readonly subjectId:string;readonly snapshotRevision:string;readonly permissionRevision:string;readonly role:"gm"|"owner"|"observer"|"none";readonly canRead:boolean}
export type ExplanationView=Omit<InternalExplanation,"requiredClassifications">;
export type Projection={readonly status:"denied"}|{readonly status:"allowed";readonly view:ExplanationView};
export function viewerGrant(input:unknown):ViewerGrant {
 const g=object(input,"$.grant",["userId","subjectId","snapshotRevision","permissionRevision","role","canRead"]);
 if(!["gm","owner","observer","none"].includes(g.role as string)||typeof g.canRead!=="boolean")fail("grant","$.grant","Autorização inválida.");
 return {userId:id(g.userId,"$.grant"),subjectId:id(g.subjectId,"$.grant"),snapshotRevision:id(g.snapshotRevision,"$.grant"),permissionRevision:id(g.permissionRevision,"$.grant"),role:g.role as ViewerGrant["role"],canRead:g.canRead};
}
/** Policy e grant vêm do host autorizado, nunca de conteúdo ou pedido remoto. */
export function projectExplanation(input:unknown,policyInput:unknown,grantInput:unknown):Projection {
 try{
  const grant=viewerGrant(grantInput);
  if(!grant.canRead||grant.role==="none")return {status:"denied"};
  const raw=object(cloneExplanationData(input),"$.explanation",["query","status","total","modifier","calculation","inputs","contributions","predicates","formulas","dependencies","graphDiagnostics","requiredClassifications","historicalCheck"],["query","calculation","formulas","dependencies","graphDiagnostics"]);
  const normalized=explainCalculation(raw.query,raw.calculation,{formulas:raw.formulas,dependencies:raw.dependencies,graphDiagnostics:raw.graphDiagnostics,...(raw.historicalCheck?{historicalCheck:raw.historicalCheck}:{})});
  if(normalized.status!=="ok")return {status:"denied"};
  const explanation=normalized.explanation;
  const policy=object(policyInput,"$.policy",["subjectId","snapshotRevision","classifications"]);
  if(policy.subjectId!==explanation.query.subjectId||policy.snapshotRevision!==explanation.query.snapshotRevision||grant.subjectId!==policy.subjectId||grant.snapshotRevision!==policy.snapshotRevision)return {status:"denied"};
  const entries=list(policy.classifications,"$.policy.classifications",1024).map(raw=>{
   const c=object(raw,"$.classification",["id","visibility"]);
   if(!["public","owner","gm"].includes(c.visibility as string))fail("classification","$.policy","Classificação desconhecida.");
   return [textValue(c.id,"$.classification.id"),c.visibility as "public"|"owner"|"gm"] as const;
  });
  const classifications=new Map(entries);if(classifications.size!==entries.length)return {status:"denied"};
  for(const key of explanation.requiredClassifications){const visibility=classifications.get(key);if(!visibility||visibility==="gm"&&grant.role!=="gm"||visibility==="owner"&&grant.role!=="owner"&&grant.role!=="gm")return {status:"denied"};}
  const {requiredClassifications:_required,...view}=explanation;
  return {status:"allowed",view};
 }catch{return {status:"denied"};}
}
export function explanationPage(view:ExplanationView,page:number){
 if(!Number.isSafeInteger(page)||page<0)fail("page","$.page","Página inválida.");
 return {contributions:view.contributions.slice(page*128,(page+1)*128),page,pages:Math.max(1,Math.ceil(view.contributions.length/128))};
}

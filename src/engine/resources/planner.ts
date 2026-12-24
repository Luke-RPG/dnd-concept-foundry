import { object,id,fail,safeNumber,diagnostic } from "../data-validation.js";
import type { OperationPlan } from "../operations/contracts.js";
import { resourceSnapshot,resourceIntent } from "./contracts.js";
import { evaluateFormula,validateNumericContext } from "../formulas/evaluator.js";
import { contextIdentityIssues } from "../context-identity.js";
export function planResourceOperation(snapshot:unknown,intentInput:unknown):OperationPlan {
 try{
  const resource=resourceSnapshot(snapshot),intent=resourceIntent(intentInput);
  if(resource.id!==intent.resourceId)fail("resource-identity","$.intent","Intenção pertence a outro recurso.");
  if(resource.current===null||(intent.kind==="recover"&&resource.maximum==="capacity"&&resource.capacity===null))return {status:"pending",operationId:intent.operationId,step:null,diagnostics:[{code:"resource-missing",path:resource.id,message:"Valor/capacidade necessária não disponível."}]};
  const after=safeNumber(BigInt(resource.current)+(intent.kind==="spend"?-BigInt(intent.quantity):BigInt(intent.quantity)),"$.resource.after");
  if(intent.kind==="spend"&&resource.current<intent.quantity)fail("insufficient","$.resource","Saldo insuficiente.");
  if((resource.minimum!==null&&after<resource.minimum)||(resource.maximum==="capacity"&&resource.capacity!==null&&after>resource.capacity))fail("resource-bounds","$.resource","Resultado excede a política de limites; sem clamp.");
  return {status:"ready",operationId:intent.operationId,step:{stepId:intent.stepId,kind:"setDemoResource",subject:resource.subject,resourceId:resource.id,expectedRevision:resource.revision,before:resource.current,after,unit:resource.unit,reference:resource.reference},diagnostics:[]};
 }catch(error){return {status:"invalid",operationId:null,step:null,diagnostics:[diagnostic(error)]};}
}
export function planResourceFormula(snapshot:unknown,intentInput:unknown,formula:unknown,contextInput:unknown):OperationPlan {
 try{
  const raw=object(intentInput,"$.intent",["operationId","stepId","resourceId","kind"]);
  if(raw.kind!=="spend"&&raw.kind!=="recover")fail("resource-kind","$.intent","Intenção desconhecida.");
  const intent={operationId:id(raw.operationId,"$.intent"),stepId:id(raw.stepId,"$.intent"),resourceId:id(raw.resourceId,"$.intent"),kind:raw.kind};
  const resource=resourceSnapshot(snapshot),context=validateNumericContext(contextInput);
  if(resource.subject.kind!=="actor"||intent.resourceId!==resource.id)fail("resource-identity","$.intent","Recurso ou identidade sintética não suportada nesta ponte.");
  const issues=contextIdentityIssues(context,{subjectId:resource.subject.actorId,phase:"stat",snapshotRevision:resource.revision,operationId:intent.operationId},["snapshotRevision","operationId"]);
  const result=evaluateFormula(formula,context);
  if(result.status==="invalid"||issues.some(d=>d.code==="context-mismatch"))return {status:"invalid",operationId:intent.operationId,step:null,diagnostics:[...issues,...result.diagnostics]};
  if(issues.length||result.status==="pending")return {status:"pending",operationId:intent.operationId,step:null,diagnostics:[...issues,...result.diagnostics]};
  return planResourceOperation(resource,{...intent,quantity:result.value});
 }catch(error){return {status:"invalid",operationId:null,step:null,diagnostics:[diagnostic(error)]};}
}

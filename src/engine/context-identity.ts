import { object,id,fail,type Diagnostic } from "./data-validation.js";
import { isModifierPhase,isModifierSelector,selectorPhase } from "./modifiers/catalog.js";
export interface ContextIdentity {
  readonly subjectId?:string; readonly phase?:string; readonly selector?:string;
  readonly instanceId?:string; readonly operationId?:string; readonly snapshotRevision?:string;
}
export type ContextField=keyof ContextIdentity;
export function validateContextIdentity(input:unknown):ContextIdentity{
  const data=object(input,"$.identity",["subjectId","phase","selector","instanceId","operationId","snapshotRevision"],[]);
  if(Object.hasOwn(data,"phase")&&!isModifierPhase(data.phase))fail("phase","$.identity","Fase de consulta inválida.");
  if(Object.hasOwn(data,"selector")&&!isModifierSelector(data.selector))fail("selector","$.identity","Seletor de consulta inválido.");
  if(isModifierPhase(data.phase)&&isModifierSelector(data.selector)&&selectorPhase(data.selector)!==data.phase)fail("phase","$.identity","Seletor e fase incompatíveis.");
  return Object.fromEntries(Object.entries(data).map(([key,value])=>[key,id(value,"$.identity."+key)]));
}
/** Somente identidades já validadas. Ausência não autoriza reutilizar fatos antigos. */
export function contextIdentityIssues(actual:ContextIdentity,expected:ContextIdentity,required:readonly ContextField[]=[]):Diagnostic[]{
  const issues:Diagnostic[]=[];
  for(const field of ["subjectId","phase","selector","instanceId","operationId","snapshotRevision"] as const){
    if(actual[field]!==undefined&&expected[field]!==undefined&&actual[field]!==expected[field])
      issues.push({code:"context-mismatch",path:"$.context."+field,message:"Contexto pertence a outro sujeito, consulta, instância, operação ou revisão."});
    else if(required.includes(field)&&(actual[field]===undefined||expected[field]===undefined))
      issues.push({code:"context-missing",path:"$.context."+field,message:"Falta identidade ou revisão necessária para utilizar os fatos deste contexto."});
  }
  return issues;
}

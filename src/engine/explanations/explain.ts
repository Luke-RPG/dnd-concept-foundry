import { object,list,id,textValue,integer,fail,diagnostic } from "../data-validation.js";
import { isModifierPhase,isModifierSelector,selectorPhase } from "../modifiers/catalog.js";
import type { Calculation } from "../calculation.js";
import type { ExplanationQuery,ExplanationResult,InternalExplanation } from "./contracts.js";
import { diagnostics,formulaResults,predicateResults,modifierResult,ruleReference,historyResult } from "./validate-results.js";
/** Copia dados limitados sem getters/toJSON. Nunca segue Document ou conteúdo executável. */
export function cloneExplanationData(input:unknown):unknown {
 let visits=0;const active=new Set<unknown>();
 function clone(value:unknown,depth:number):unknown {
  if(++visits>32768||depth>32)fail("explanation-limit","$","Metadados excedem o orçamento de explicação.");
  if(value===null||typeof value==="boolean")return value;
  if(typeof value==="number")return integer(value,"$");
  if(typeof value==="string"){if(value.length>512)fail("explanation-text","$","Texto excessivo.");return value;}
  if(typeof value!=="object"||!value||active.has(value))fail("explanation-data","$","Dado não serializável ou cíclico.");
  active.add(value);let result:unknown;
  if(Array.isArray(value))result=list(value,"$",1024).map(v=>clone(v,depth+1));
  else {
   if(![Object.prototype,null].includes(Object.getPrototypeOf(value)))fail("explanation-data","$","Objeto não simples.");
   const descriptors=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(descriptors);
   if(keys.length>1024)fail("explanation-limit","$","Campos excessivos.");
   result=Object.fromEntries(keys.map(key=>{if(typeof key!=="string"||["__proto__","constructor","prototype"].includes(key)||!Object.hasOwn(descriptors[key]!,"value"))fail("explanation-data","$","Campo perigoso ou executável.");return [key,clone(descriptors[key]!.value,depth+1)];}));
  }
  active.delete(value);return result;
 }
 return clone(input,1);
}
function validateCalculation(raw:unknown,budget:{nodes:number},path:string):Calculation {
 if(++budget.nodes>256)fail("explanation-limit",path,"Mais de 256 nós de cálculo.");
 const c=object(raw,path,["value","inputs","rule","pending","warnings","steps","modifierResolution","predicateResults","integrationIssues","base","sizeAdjustment","score","cap","aboveCap"],["value","inputs","rule","pending"]);
 if(c.value!==null)integer(c.value,path);
 ruleReference(c.rule,path+".rule");
 for(const entry of list(c.inputs,path+".inputs",256)){const p=object(entry,path,["id","value","source"]);textValue(p.id,path);if(typeof p.source!=="string"||p.source.length>512)fail("input-source",path,"Fonte agregada inválida.");if(p.value!==null)integer(p.value,path);}
 list(c.pending,path+".pending",256).forEach(v=>textValue(v,path));if(c.warnings!==undefined)list(c.warnings,path+".warnings",256).forEach(v=>textValue(v,path));
 if(c.steps!==undefined)list(c.steps,path+".steps",256).forEach((s,i)=>validateCalculation(s,budget,`${path}.steps[${i}]`));
 for(const key of ["base","sizeAdjustment","score","cap"])if(Object.hasOwn(c,key)&&c[key]!==null)integer(c[key],path);
 if(Object.hasOwn(c,"aboveCap")&&typeof c.aboveCap!=="boolean")fail("boolean",path,"Aviso de limite inválido.");
 if(c.modifierResolution!==undefined)modifierResult(c.modifierResolution,path+".resolution");
 if(c.predicateResults!==undefined)predicateResults(c.predicateResults);
 if(c.integrationIssues!==undefined)diagnostics(c.integrationIssues,path+".issues");
 return raw as Calculation;
}
export function explainCalculation(queryInput:unknown,calculationInput:unknown,extrasInput:unknown={}):ExplanationResult {
 try{
  const q=object(queryInput,"$.query",["subjectId","selector","phase","snapshotRevision","resultId","label","unit"]);
  if(!isModifierSelector(q.selector)||!isModifierPhase(q.phase)||selectorPhase(q.selector)!==q.phase||!["score","modifier","points","armor-class"].includes(q.unit as string))fail("explanation-query","$.query","Consulta de explicação incompatível.");
  const query:ExplanationQuery={subjectId:id(q.subjectId,"$.query"),selector:q.selector,phase:q.phase,snapshotRevision:id(q.snapshotRevision,"$.query"),resultId:id(q.resultId,"$.query"),label:textValue(q.label,"$.query"),unit:q.unit as ExplanationQuery["unit"]};
  const budget={nodes:0};const calculation=validateCalculation(cloneExplanationData(calculationInput),budget,"$.calculation");
  const extras=object(cloneExplanationData(extrasInput),"$.extras",["formulas","dependencies","graphDiagnostics","historicalCheck"],[]);
  const dependencies=extras.dependencies===undefined?[]:list(extras.dependencies,"$.dependencies",256).map(raw=>{const d=object(raw,"$.dependency",["id","calculation"]);return {id:id(d.id,"$.dependency"),calculation:validateCalculation(d.calculation,budget,"$.dependency.calculation")};});
  if(new Set(dependencies.map(d=>d.id)).size!==dependencies.length)fail("dependency-id","$.dependencies","Dependência duplicada.");
  if(extras.formulas!==undefined)formulaResults(extras.formulas);
  if(extras.graphDiagnostics!==undefined)diagnostics(extras.graphDiagnostics,"$.graphDiagnostics");
  if(extras.historicalCheck!==undefined){historyResult(extras.historicalCheck);validateCalculation((extras.historicalCheck as {spec:{calculation:unknown}}).spec.calculation,budget,"$.history.calculation");}
  const ignored=calculation.integrationIssues?.some(d=>d.code==="consolidated-bba")??false;
  const incompatible=!ignored&&!!calculation.integrationIssues?.length;
  const contributions=(calculation.modifierResolution?.decisions??[]).map(d=>({...d,integrationState:ignored?"ignored" as const:incompatible&&d.state!=="inactive"?"incompatible" as const:d.state}));
  const score=(calculation as Calculation&{score?:number|null}).score;
  const total=query.selector.startsWith("ability.")&&score!==undefined?score:calculation.value;
  const invalid=calculation.modifierResolution?.status==="invalid";
  const inputs=calculation.inputs.map(p=>({...p,classificationLabel:p.id.startsWith("F2.")?"Concept Core" as const:p.id==="size"||p.id==="constant"?"Estrutural F1" as const:"Agregado F1" as const}));
  const requiredClassifications:string[]=[];
  function classify(calc:Calculation,prefix:string):void{
    requiredClassifications.push(prefix+"result",prefix+"formula",prefix+"diagnostics",prefix+"steps",...calc.inputs.map((_,i)=>prefix+"input."+i),
      ...(calc.modifierResolution?.decisions??[]).map(c=>prefix+"contribution."+c.id),...Object.keys(calc.predicateResults??{}).map(k=>prefix+"predicate."+k));
    calc.steps?.forEach((step,i)=>classify(step,prefix+"step."+i+"."));
  }
  classify(calculation,"");
  for(const dep of dependencies){requiredClassifications.push("dependency."+dep.id);classify(dep.calculation,"dependency."+dep.id+".");}
  requiredClassifications.push(...Object.keys((extras.formulas??{}) as object).map(k=>"expression."+k));
  if(extras.historicalCheck){requiredClassifications.push("history");classify((extras.historicalCheck as {spec:{calculation:Calculation}}).spec.calculation,"history.");}
  const explanation:InternalExplanation={query,status:invalid?"invalid":total===null?"pending":"ok",total,...(score!==undefined?{modifier:calculation.value}:{}),calculation,inputs,contributions,
   predicates:calculation.predicateResults??{},formulas:(extras.formulas??{}) as InternalExplanation["formulas"],dependencies,graphDiagnostics:(extras.graphDiagnostics??[]) as InternalExplanation["graphDiagnostics"],requiredClassifications,
   ...(extras.historicalCheck?{historicalCheck:extras.historicalCheck as Readonly<Record<string,unknown>>}:{})};
  return {status:"ok",explanation};
 }catch(error){return {status:"invalid",explanation:null,diagnostics:[diagnostic(error)]};}
}

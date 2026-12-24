import { object,list,id,integer,textValue,fail } from "../data-validation.js";
import { NUMERIC_KEYS } from "../formulas/contracts.js";
import { isFactKey } from "../predicates/catalog.js";
import { isModifierSelector,isModifierPhase,selectorPhase } from "../modifiers/catalog.js";
import { validateModifierBatch } from "../modifiers/contracts.js";
import { validatedReference } from "../provenance.js";
const enums=(value:unknown,allowed:readonly unknown[],path:string)=>{if(!allowed.includes(value))fail("result-enum",path,"Estado ou operação desconhecido.");};
export function diagnostics(input:unknown,path:string):void {
 for(const raw of list(input,path,1024)){const d=object(raw,path,["code","path","message","severity","ids"],["code","path","message"]);id(d.code,path);textValue(d.path,path);textValue(d.message,path);if(d.severity!==undefined)enums(d.severity,["error","pending"],path);if(d.ids!==undefined)list(d.ids,path,256).forEach(v=>id(v,path));}
}
function references(input:unknown,path:string):void{for(const key of list(input,path,256))enums(key,NUMERIC_KEYS,path);}
function facts(input:unknown,path:string):void{for(const key of list(input,path,256))if(!isFactKey(key))fail("fact-key",path,"Fato fora do catálogo.");}
function nullableNumber(value:unknown,path:string):void{if(value!==null)integer(value,path);}
export function formulaResults(input:unknown):void {
 const records=resultMap(input,"$.formulas");
 for(const [key,raw] of Object.entries(records)){
  const r=object(raw,key,["status","value","nodes","diagnostics","references"]);enums(r.status,["ok","pending","invalid"],key);nullableNumber(r.value,key);if((r.status==="ok")!==(r.value!==null))fail("formula-status",key,"Valor incoerente com estado da fórmula.");
  references(r.references,key);diagnostics(r.diagnostics,key);
  for(const rawNode of list(r.nodes,key,128)){const n=object(rawNode,key,["path","op","value","status","references","origin"],["path","op","value","status","references"]);textValue(n.path,key);enums(n.op,["literal","ref","add","sub","mul","div","min","max","abs","neg"],key);enums(n.status,["ok","pending","invalid"],key);nullableNumber(n.value,key);references(n.references,key);if(n.origin!==undefined)id(n.origin,key);}
 }
}
export function predicateResults(input:unknown):void {
 const records=resultMap(input,"$.predicates");
 for(const [key,raw] of Object.entries(records)){
  const r=object(raw,key,["status","truth","diagnostics","nodes","missingFacts"]);enums(r.status,["valid","invalid"],key);enums(r.truth,r.status==="invalid"?[null]:["true","false","pending"],key);facts(r.missingFacts,key);diagnostics(r.diagnostics,key);
  for(const rawNode of list(r.nodes,key,128)){const n=object(rawNode,key,["path","op","truth","missingFacts"]);textValue(n.path,key);enums(n.op,["const","all","any","not","eq","gte","lte","has"],key);enums(n.truth,["true","false","pending"],key);facts(n.missingFacts,key);}
 }
}
export function resultMap(input:unknown,path:string):Record<string,unknown>{
 if(!input||typeof input!=="object"||Array.isArray(input))fail("result-map",path,"Mapa de resultados inválido.");
 const keys=Object.keys(input);if(keys.length>256)fail("limit",path,"Excesso de resultados.");keys.forEach(k=>id(k,path));return object(input,path,keys);
}
export function modifierResult(input:unknown,path:string):void {
 const r=object(input,path,["status","value","query","decisions","diagnostics"]);enums(r.status,["resolved","pending","invalid"],path);nullableNumber(r.value,path);if((r.status==="resolved")!==(r.value!==null))fail("modifier-status",path,"Total incoerente com resolução.");
 if(r.query!==null){const q=object(r.query,path,["selector","phase"]);if(!isModifierSelector(q.selector)||!isModifierPhase(q.phase)||selectorPhase(q.selector)!==q.phase)fail("query",path,"Consulta incompatível.");}
 else if(r.status!=="invalid")fail("query",path,"Consulta ausente em resolução válida.");
 const decisions=list(r.decisions,path,256).map(raw=>object(raw,path,["id","state","reason","contribution","relatedIds","references"]));
 const batch=validateModifierBatch(decisions.map(d=>d.contribution));if(batch.status==="invalid")fail("modifier-decisions",path,"Contribuições das decisões inválidas.");
 for(const [i,d] of decisions.entries()){
  if(id(d.id,path)!==batch.contributions[i]!.id)fail("decision-id",path,"ID da decisão diverge da contribuição.");
  enums(d.state,["applied","suppressed","inactive","pending"],path);textValue(d.reason,path);
  list(d.relatedIds,path,256).forEach(v=>{id(v,path);if(!decisions.some(other=>other.id===v))fail("related-id",path,"Decisão relacionada inexistente.");});
  list(d.references,path,256).forEach(validatedReference);
 }
 diagnostics(r.diagnostics,path);
}
export function ruleReference(input:unknown,path:string):void {
 const r=object(input,path,["id","bookId","revision","pages","decision"],["id","bookId","revision","pages"]);id(r.id,path);if(r.bookId!=="player"||r.revision!=="R95")fail("rule",path,"Referência F1 incompatível.");for(const p of list(r.pages,path,256))if(integer(p,path)<1)fail("page",path,"Página deve ser positiva.");if(r.decision!==undefined)id(r.decision,path);
}
export function historyResult(input:unknown):void {
 const h=object(input,"$.history",["spec","result","revision"]);id(h.revision,"$.history");
 const s=object(h.spec,"$.history.spec",["kind","label","base","parts","reference","calculation","manualSkill","mode","situational","dc"]);
 enums(s.kind,["d20","ability","save","skill","initiative"],"$.history");textValue(s.label,"$.history");integer(s.base,"$.history");integer(s.situational,"$.history");nullableNumber(s.dc,"$.history");enums(s.mode,["normal","advantage","disadvantage"],"$.history");enums(s.manualSkill,[true,false],"$.history");ruleReference(s.reference,"$.history");
 for(const part of list(s.parts,"$.history.parts",256)){const p=object(part,"$.history.part",["labelKey","value"]);textValue(p.labelKey,"$.history");integer(p.value,"$.history");}
 const r=object(h.result,"$.history.result",["dice","kept","total","outcome","automatic"]);for(const die of list(r.dice,"$.history.dice",2)){const n=integer(die,"$.history");if(n<1||n>20)fail("dice","$.history","Dado histórico inválido.");}integer(r.kept,"$.history");integer(r.total,"$.history");enums(r.outcome,[null,"success","failure"],"$.history");enums(r.automatic,[true,false],"$.history");
}

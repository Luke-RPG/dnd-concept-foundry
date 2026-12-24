import { CalculationInspector } from "../applications/calculation-inspector.js";
import { createCoreDemo } from "../engine/core-demo.js";
import { explainCalculation } from "../engine/explanations/explain.js";
/** Janela de fixture pública, sem Actor/Item/Document e sem mutação. */
export async function openCoreDemoInspector():Promise<unknown>{
 const demo=createCoreDemo();
 const authorize=()=>({userId:game.user.id,subjectId:"demo.actor",snapshotRevision:"demo.snapshot",permissionRevision:"demo."+game.user.id,role:game.user.isGM?"gm" as const:"observer" as const,canRead:!!game.user.id});
 const app=new CalculationInspector({subjectId:"demo.actor",authorize,async load(selector){
  const ability=selector.startsWith("ability.")?selector.split(".")[1] as "str"|"dex"|"con"|"int"|"wis"|"cha":null;
  const calculation=ability?demo.derived.abilities[ability]:demo.derived[selector as Exclude<typeof selector,`ability.${string}`>];
  const result=explainCalculation({subjectId:"demo.actor",selector,phase:"stat",snapshotRevision:"demo.snapshot",resultId:"demo."+selector,label:game.i18n.localize("DNDCONCEPT.Inspector."+selector),unit:ability?"score":selector==="ac"||selector==="touchAC"?"armor-class":selector==="hpMax"||selector==="staminaMax"?"points":"modifier"},calculation,{dependencies:[{id:"str",calculation:demo.derived.abilities.str}],formulas:demo.formulas,graphDiagnostics:demo.graph.diagnostics});
  if(result.status!=="ok")throw Error("Fixture indisponível.");
  return {explanation:result.explanation,policy:{subjectId:"demo.actor",snapshotRevision:"demo.snapshot",classifications:result.explanation.requiredClassifications.map(id=>({id,visibility:"public"}))}};
 }},"ability.str.score");return app.render({force:true});
}

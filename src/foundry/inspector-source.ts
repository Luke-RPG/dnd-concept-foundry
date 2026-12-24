import { explainCalculation } from "../engine/explanations/explain.js";
import { STAT_SELECTORS } from "../engine/modifiers/catalog.js";
import type { StatSelector } from "../engine/stats.js";
import type { Calculation } from "../engine/calculation.js";
import { CalculationInspector } from "../applications/calculation-inspector.js";
/** Somente leitura F1 por GM local. Sem coletores de Items/Effects ou regras F2 reais. */
export async function openActorInspector(actor:ConceptActorDocument,requested:string):Promise<unknown>{
 if(!STAT_SELECTORS.includes(requested as StatSelector)||!game.user?.isGM||!actor.isOwner||actor.isToken)return;
 let fingerprint="",revision=0;
 const authorize=()=>{const current=JSON.stringify(actor.toObject().system);if(current!==fingerprint){fingerprint=current;revision++;}return {userId:game.user.id,subjectId:actor.id,snapshotRevision:"snapshot."+revision,permissionRevision:"gm."+game.user.id,role:game.user.isGM?"gm" as const:"none" as const,canRead:game.user.isGM&&actor.isOwner&&!actor.isToken};};
 const app=new CalculationInspector({subjectId:actor.id,authorize,async load(selector){
  const grant=authorize();if(!grant.canRead)throw Error("Permissão insuficiente.");
  const ability=selector.startsWith("ability.")?selector.split(".")[1] as "str"|"dex"|"con"|"int"|"wis"|"cha":null;
  const calculation:Calculation=ability?actor.system.derived.abilities[ability]:actor.system.derived[selector as Exclude<StatSelector,`ability.${string}`>];
  if(calculation.modifierResolution)throw Error("Fontes F2 reais exigem classificação própria.");
  const label=game.i18n.localize("DNDCONCEPT.Inspector."+selector);
  const result=explainCalculation({subjectId:actor.id,selector,phase:"stat",snapshotRevision:grant.snapshotRevision,resultId:"F1."+selector,label,unit:ability?"score":selector==="ac"||selector==="touchAC"?"armor-class":selector==="hpMax"||selector==="staminaMax"?"points":"modifier"},calculation);
  if(result.status!=="ok")throw Error("Explicação indisponível.");
  return {explanation:result.explanation,policy:{subjectId:actor.id,snapshotRevision:grant.snapshotRevision,classifications:result.explanation.requiredClassifications.map(id=>({id,visibility:"gm"}))}};
 }},requested as StatSelector);
 return app.render({force:true});
}

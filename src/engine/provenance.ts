import { fail } from "./data-validation.js";
import { validateModifierContribution, type ModifierReference } from "./modifiers/contracts.js";
/** Reutiliza o contrato A de referência, sem ampliar obras/revisões ou inferir autorização. */
export function validatedReference(reference: unknown): ModifierReference {
  const result = validateModifierContribution({ id:"reference",definitionId:"reference",instanceId:"reference",ruleId:"reference",label:"Referência",
    selector:"ac",phase:"stat",value:0,bonusType:"morale",activation:{state:"active"},policy:{mode:"default"},reference });
  if (result.status === "invalid") fail("reference", "$.reference", "Referência incompatível com o contrato A.");
  return result.contribution.reference;
}

import type { OptionalNumber } from "../data/contracts.js";
import type { RuleReference } from "./rules.js";
import type { ModifierResolution } from "./modifiers/resolver.js";
import type { PredicateResult } from "./predicates/contracts.js";
import type { Diagnostic } from "./data-validation.js";
export interface CalculationInput { id: string; value: OptionalNumber; source: string }
export interface Calculation {
  value: OptionalNumber; inputs: CalculationInput[]; rule: RuleReference; pending: string[]; warnings?: string[]; steps?: Calculation[];
  modifierResolution?: ModifierResolution;
  predicateResults?: Readonly<Record<string, PredicateResult>>;
  integrationIssues?: readonly Diagnostic[];
}
export const input = (id: string, value: OptionalNumber, source = "system." + id): CalculationInput => ({ id, value, source });
export function calculation(reference: RuleReference, inputs: CalculationInput[], compute: (values: number[]) => number,
  pending: string[] = [], decimal = false): Calculation {
  for (const item of inputs) {
    if (item.value !== null && (!Number.isFinite(item.value) || (!decimal && !Number.isSafeInteger(item.value)))) {
      throw new TypeError("DNDCONCEPT.ErrorInteger");
    }
  }
  const unresolved = [...pending, ...inputs.filter(item => item.value === null).map(item => item.id)];
  const value = unresolved.length ? null : compute(inputs.map(item => item.value!));
  if (value !== null && (!Number.isFinite(value) || (!decimal && !Number.isSafeInteger(value)))) {
    throw new RangeError("DNDCONCEPT.ErrorInteger");
  }
  return { value, inputs, rule: reference, pending: unresolved };
}
export const sum = (values: number[]): number => values.reduce((a, b) => a + b, 0);

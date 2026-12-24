import type { Calculation } from "../calculation.js";
import type { ModifierSelector,ModifierPhase } from "../modifiers/catalog.js";
import type { ModifierDecision } from "../modifiers/resolver.js";
import type { FormulaResult } from "../formulas/contracts.js";
import type { PredicateResult } from "../predicates/contracts.js";
import type { Diagnostic } from "../data-validation.js";
export interface ExplanationQuery {readonly subjectId:string;readonly selector:ModifierSelector;readonly phase:ModifierPhase;readonly snapshotRevision:string;readonly resultId:string;readonly label:string;readonly unit:"score"|"modifier"|"points"|"armor-class"}
export interface ExplanationInput {readonly id:string;readonly value:number|null;readonly source:string;readonly classificationLabel:"Agregado F1"|"Estrutural F1"|"Concept Core"}
export interface InternalExplanation {
 readonly query:ExplanationQuery;readonly status:"ok"|"pending"|"invalid";readonly total:number|null;readonly modifier?:number|null;
 readonly calculation:Calculation;readonly inputs:readonly ExplanationInput[];
 readonly contributions:readonly (ModifierDecision&{readonly integrationState:ModifierDecision["state"]|"incompatible"|"ignored"})[];
 readonly predicates:Readonly<Record<string,PredicateResult>>;readonly formulas:Readonly<Record<string,FormulaResult>>;
 readonly dependencies:readonly {readonly id:string;readonly calculation:Calculation}[];readonly graphDiagnostics:readonly Diagnostic[];
 readonly requiredClassifications:readonly string[];readonly historicalCheck?:Readonly<Record<string,unknown>>;
}
export type ExplanationResult={readonly status:"ok";readonly explanation:InternalExplanation}|{readonly status:"invalid";readonly explanation:null;readonly diagnostics:readonly Diagnostic[]};

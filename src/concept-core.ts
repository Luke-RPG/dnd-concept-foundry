import { resolveModifiers } from "./engine/modifiers/resolver.js";
import { evaluatePredicate,evaluatePredicateBatch,resolveConditionalModifiers } from "./engine/predicates/evaluator.js";
import { deriveActorWithModifiers,makeCheckWithModifiers } from "./engine/modifiers/integration.js";
import { evaluateFormula,formulaReferences } from "./engine/formulas/evaluator.js";
import { collectNumericContext,evaluateFormulaForQuery } from "./engine/formulas/selectors.js";
import { orderDependencies } from "./engine/formulas/dependencies.js";
import { deriveActorWithFormulas,makeCheckWithFormulas } from "./engine/formulas/integration.js";
import { dispatchEvents } from "./engine/events/dispatcher.js";
import { planEffectApplication,effectContributions,planEffectTransition } from "./engine/effects/lifecycle.js";
import { planExpirations } from "./engine/effects/duration.js";
import { planResourceOperation,planResourceFormula } from "./engine/resources/planner.js";
import { explainCalculation } from "./engine/explanations/explain.js";
import { projectExplanation } from "./engine/explanations/projection.js";
import { createSimulatedResourceAdapter,executeRealCoreOperation } from "./foundry/core-adapter.js";
import { createCoreDemo } from "./engine/core-demo.js";
/** API experimental efêmera, sem instalar coletores, hooks ou armazenamento F2. */
export const ConceptCore=Object.freeze({resolveModifiers,evaluatePredicate,evaluatePredicateBatch,resolveConditionalModifiers,deriveActorWithModifiers,makeCheckWithModifiers,evaluateFormula,formulaReferences,collectNumericContext,evaluateFormulaForQuery,orderDependencies,deriveActorWithFormulas,makeCheckWithFormulas,dispatchEvents,planEffectApplication,effectContributions,planEffectTransition,planExpirations,planResourceOperation,planResourceFormula,explainCalculation,projectExplanation,createSimulatedResourceAdapter,executeRealCoreOperation,createCoreDemo});

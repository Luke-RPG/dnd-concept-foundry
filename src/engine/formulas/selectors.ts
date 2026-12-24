import { ABILITIES, type ActorData } from "../../data/contracts.js";
import type { ActorDerived } from "../stats.js";
import { object, id, integer, fail, diagnostic } from "../data-validation.js";
import { isModifierPhase } from "../modifiers/catalog.js";
import { evaluateFormula, validateNumericContext } from "./evaluator.js";
import { NUMERIC_KEYS, type NumericKey, type NumericFact, type NumericContext, type FormulaResult } from "./contracts.js";

/** Coleta pura de snapshot fornecido/autorizado; não lê Actor nem classe por nome. */
export function collectNumericContext(data: ActorData, derived: ActorDerived, received: unknown): NumericContext {
  const q = object(received, "$.query", ["subjectId", "phase", "snapshotRevision", "classId", "classLevel", "instanceId", "operationId"], ["subjectId", "phase", "snapshotRevision"]);
  if (!isModifierPhase(q.phase)) fail("phase", "$.query", "Fase desconhecida.");
  const subjectId = id(q.subjectId, "$.query.subjectId"), snapshotRevision = id(q.snapshotRevision, "$.query.snapshotRevision");
  const values: Partial<Record<NumericKey, NumericFact>> = {};
  function put(key: NumericKey, value: number | null, origin: string): void {
    values[key] = value === null ? { state: "unknown", reason: "Entrada não disponível no snapshot autorizado." } : { state: "known", value: integer(value, key), origin };
  }
  put("source.level", data.identity.level, "snapshot.level");
  for (const ability of ABILITIES) {
    put(`source.ability.${ability}.base`, data.abilities[ability].base, `snapshot.ability.${ability}.base`);
    put(`source.ability.${ability}.score`, derived.abilities[ability].score, `derived.ability.${ability}.score`);
    put(`source.ability.${ability}.mod`, derived.abilities[ability].value, `derived.ability.${ability}.mod`);
  }
  for (const stat of ["bba", "fortitude", "reflex", "will", "ac", "touchAC", "hpMax", "staminaMax", "initiative"] as const) put(`source.${stat}`, derived[stat].value, `derived.${stat}`);
  if (Object.hasOwn(q, "classLevel")) {
    id(q.classId, "$.query.classId"); put("source.classLevel", q.classLevel === null ? null : integer(q.classLevel, "$.query.classLevel"), "fixture.classLevel");
  }
  return validateNumericContext({ subjectId, phase: q.phase, snapshotRevision, values,
    ...Object.fromEntries(["classId", "instanceId", "operationId"].filter(k => Object.hasOwn(q, k)).map(k => [k, id(q[k], `$.query.${k}`)])) });
}
function queryContext(received: unknown, request: unknown): NumericContext {
  const context = validateNumericContext(received);
  const q = object(request, "$.query", ["subjectId", "phase", "classId"], ["subjectId", "phase"]);
  if (id(q.subjectId, "$.query.subjectId") !== context.subjectId || q.phase !== context.phase ||
      (Object.hasOwn(q, "classId") && id(q.classId, "$.query.classId") !== context.classId)) fail("query-identity", "$.query", "Sujeito, fase ou classe incompatível com o contexto.");
  return context;
}
export function selectNumericReference(received: unknown, key: unknown, request: unknown): NumericFact {
  if (!NUMERIC_KEYS.includes(key as NumericKey)) fail("numeric-key", "$.key", "Chave fora do catálogo.");
  const context = queryContext(received, request);
  return context.values[key as NumericKey] ?? { state: "unknown", reason: "Referência não fornecida." };
}
export function evaluateFormulaForQuery(formula: unknown, received: unknown, request: unknown): FormulaResult {
  try { return evaluateFormula(formula, queryContext(received, request)); }
  catch (error) { return { status: "invalid", value: null, nodes: [], references: [], diagnostics: [diagnostic(error)] }; }
}

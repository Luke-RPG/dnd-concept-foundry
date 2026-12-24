import { ABILITIES } from "../../data/contracts.js";
import type { Diagnostic } from "../data-validation.js";
import type { ModifierPhase } from "../modifiers/catalog.js";
type Ability = typeof ABILITIES[number];
export type NumericKey = "source.level" | "source.classLevel" | `source.ability.${Ability}.${"base" | "score" | "mod"}` |
  `source.${"bba" | "fortitude" | "reflex" | "will" | "ac" | "touchAC" | "hpMax" | "staminaMax" | "initiative"}`;
export const NUMERIC_KEYS: readonly NumericKey[] = Object.freeze(["source.level", "source.classLevel",
  ...ABILITIES.flatMap(ability => ["base", "score", "mod"].map(part => `source.ability.${ability}.${part}` as NumericKey)),
  ...["bba", "fortitude", "reflex", "will", "ac", "touchAC", "hpMax", "staminaMax", "initiative"].map(key => `source.${key}` as NumericKey)]);
export type Formula = { readonly op: "literal"; readonly value: number } | { readonly op: "ref"; readonly key: NumericKey } |
  { readonly op: "add" | "mul" | "min" | "max"; readonly args: readonly Formula[] } |
  { readonly op: "sub" | "div"; readonly left: Formula; readonly right: Formula } |
  { readonly op: "abs" | "neg"; readonly arg: Formula };
export type NumericFact = { readonly state: "known"; readonly value: number; readonly origin: string } |
  { readonly state: "unknown"; readonly reason: string };
export interface NumericContext {
  readonly subjectId: string; readonly phase: ModifierPhase; readonly values: Readonly<Partial<Record<NumericKey, NumericFact>>>;
  readonly classId?: string; readonly instanceId?: string; readonly operationId?: string; readonly snapshotRevision?: string;
}
export interface FormulaNode { readonly path: string; readonly op: Formula["op"]; readonly value: number | null; readonly status: "ok" | "pending" | "invalid"; readonly references: readonly NumericKey[]; readonly origin?: string }
interface FormulaDetails {
  readonly nodes: readonly FormulaNode[]; readonly diagnostics: readonly Diagnostic[]; readonly references: readonly NumericKey[];
}
export type FormulaResult = FormulaDetails & ({readonly status:"ok";readonly value:number}|{readonly status:"pending"|"invalid";readonly value:null});
export const FORMULA_LIMITS = Object.freeze({ depth: 16, nodes: 128, args: 32, context: 256, graphNodes: 256, edges: 1024, visits: 32768 });

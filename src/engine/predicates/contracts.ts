import type { ModifierPhase, ModifierSelector } from "../modifiers/catalog.js";
import type { Diagnostic } from "../data-validation.js";
import type { FactKey } from "./catalog.js";
export type Truth = "true" | "false" | "pending";
export type Predicate = { readonly op: "const"; readonly value: boolean } |
  { readonly op: "all" | "any"; readonly args: readonly Predicate[] } |
  { readonly op: "not"; readonly arg: Predicate } |
  { readonly op: "eq"; readonly fact: FactKey; readonly value: boolean | number | string } |
  { readonly op: "gte" | "lte"; readonly fact: FactKey; readonly value: number } |
  { readonly op: "has"; readonly fact: FactKey; readonly value: string };
export type Fact = { readonly state: "known"; readonly value: boolean | number | string | readonly string[] } |
  { readonly state: "unknown"; readonly reason: string };
export interface PredicateContext {
  readonly phase: ModifierPhase; readonly selector: ModifierSelector; readonly subjectId: string;
  readonly operationId?: string; readonly snapshotRevision?: string; readonly instanceId?: string;
  readonly facts: Readonly<Partial<Record<FactKey, Fact>>>;
}
export interface PredicateNode { readonly path: string; readonly op: Predicate["op"]; readonly truth: Truth; readonly missingFacts: readonly FactKey[] }
export type PredicateResult = { readonly status: "invalid"; readonly truth: null; readonly diagnostics: readonly Diagnostic[]; readonly nodes: readonly PredicateNode[]; readonly missingFacts: readonly FactKey[] } |
  { readonly status: "valid"; readonly truth: Truth; readonly diagnostics: readonly Diagnostic[]; readonly nodes: readonly PredicateNode[]; readonly missingFacts: readonly FactKey[] };

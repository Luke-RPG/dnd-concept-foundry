/**
 * F3-05 — Registro de operações (ledger) por documento e decisão idempotente de passos (motor puro).
 * ADR-037: o ledger vive no Actor afetado e é gravado NA MESMA atualização do PV (atômico por
 * documento). Entre documentos não há atomicidade: cada passo é decidido isoladamente.
 * Semântica "comparar-antes": um passo só aplica se o estado atual é exatamente o `before` planejado.
 */
import { object, list, id, integer, fail, diagnostic, type Diagnostic } from "../data-validation.js";

export interface TempHp { readonly sourceId: string; readonly amount: number }
export interface HpState { readonly current: number; readonly temp: readonly TempHp[]; readonly dead: boolean }
export interface LedgerEntry {
  readonly operationId: string; readonly stepId: string; readonly kind: "damage" | "compensation";
  readonly before: HpState; readonly after: HpState;
  readonly status: "applied" | "compensated"; readonly compensatedBy: string | null; readonly compensates: string | null;
}
export interface PlannedStep { readonly operationId: string; readonly stepId: string; readonly before: HpState; readonly after: HpState }
/** Limite técnico: entradas mais antigas saem. Replay de operação já descartada cai em "comparar-antes". */
export const LEDGER_LIMIT = 64;

export function hpState(input: unknown, path = "$.hp"): HpState {
  const h = object(input, path, ["current", "temp", "dead"]);
  if (typeof h.dead !== "boolean") fail("invalid-boolean", `${path}.dead`, "Informe verdadeiro ou falso.");
  const temp = list(h.temp, `${path}.temp`, 16).map((t, i) => {
    const o = object(t, `${path}.temp[${i}]`, ["sourceId", "amount"]); const amount = integer(o.amount, `${path}.temp[${i}].amount`);
    if (amount < 0) fail("temp", `${path}.temp[${i}]`, "PV temporário não pode ser negativo.");
    return { sourceId: id(o.sourceId, `${path}.temp[${i}].sourceId`), amount };
  });
  if (new Set(temp.map(t => t.sourceId)).size !== temp.length) fail("temp-duplicate", `${path}.temp`, "Fonte de PV temporário repetida.");
  return { current: integer(h.current, `${path}.current`), temp, dead: h.dead };
}
export function ledgerEntry(input: unknown, path = "$.entry"): LedgerEntry {
  const e = object(input, path, ["operationId", "stepId", "kind", "before", "after", "status", "compensatedBy", "compensates"]);
  if (e.kind !== "damage" && e.kind !== "compensation") fail("ledger-kind", `${path}.kind`, "Tipo de registro desconhecido.");
  if (e.status !== "applied" && e.status !== "compensated") fail("ledger-status", `${path}.status`, "Estado de registro desconhecido.");
  const opt = (v: unknown, p: string) => (v === null ? null : id(v, p));
  return { operationId: id(e.operationId, `${path}.operationId`), stepId: id(e.stepId, `${path}.stepId`), kind: e.kind,
    before: hpState(e.before, `${path}.before`), after: hpState(e.after, `${path}.after`), status: e.status,
    compensatedBy: opt(e.compensatedBy, `${path}.compensatedBy`), compensates: opt(e.compensates, `${path}.compensates`) };
}
export const ledger = (input: unknown, path = "$.ledger"): LedgerEntry[] => list(input, path, LEDGER_LIMIT).map((e, i) => ledgerEntry(e, `${path}[${i}]`));

const norm = (s: HpState) => JSON.stringify([s.current, s.dead, [...s.temp].sort((a, b) => a.sourceId.localeCompare(b.sourceId)).filter(t => t.amount > 0).map(t => [t.sourceId, t.amount])]);
/** Igualdade de estado: fontes temporárias zeradas equivalem a ausentes; ordem não importa. */
export const hpEqual = (a: HpState, b: HpState): boolean => norm(a) === norm(b);

export type StepDecision =
  | { readonly kind: "apply" }
  | { readonly kind: "already-applied"; readonly entry: LedgerEntry }
  | { readonly kind: "conflict"; readonly code: "id-collision" | "state-changed"; readonly current: HpState; readonly expected: HpState };

/** Decide um passo contra o estado atual e o ledger do documento. Nunca reaplica nem sobrescreve progresso alheio. */
export function decideStep(step: PlannedStep, current: HpState, entries: readonly LedgerEntry[]): StepDecision {
  const prior = entries.find(e => e.operationId === step.operationId && e.stepId === step.stepId);
  if (prior) return hpEqual(prior.before, step.before) && hpEqual(prior.after, step.after)
    ? { kind: "already-applied", entry: prior }
    : { kind: "conflict", code: "id-collision", current, expected: step.before };
  return hpEqual(current, step.before) ? { kind: "apply" } : { kind: "conflict", code: "state-changed", current, expected: step.before };
}
/** Novo ledger com a entrada anexada (cópia), mantendo as LEDGER_LIMIT mais recentes. */
export function appendEntry(entries: readonly LedgerEntry[], entry: LedgerEntry, markCompensated: string | null = null): LedgerEntry[] {
  const updated = entries.map(e => (markCompensated && e.operationId === markCompensated && e.status === "applied" ? { ...e, status: "compensated" as const, compensatedBy: entry.operationId } : e));
  return [...updated, entry].slice(-LEDGER_LIMIT);
}

export type CompensationResult =
  | { readonly status: "ok"; readonly step: PlannedStep; readonly mode: "exact" | "delta"; readonly warnings: readonly string[] }
  | { readonly status: "conflict"; readonly code: string; readonly current: HpState; readonly expected: HpState }
  | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] };

/**
 * Desfazer = nova operação compensatória do GM (ADR-037). `exact` exige estado atual == `after` do
 * original e restaura o `before`. `delta` (escolha explícita do GM após conflito) devolve só a perda de
 * PV real, limitada ao PV máximo, sem recriar PV temporário nem desfazer outras ações.
 */
export function planCompensation(input: { readonly entry: LedgerEntry; readonly current: HpState; readonly maxHp: number; readonly newOperationId: string; readonly mode: "exact" | "delta" }): CompensationResult {
  try {
    const { entry, current } = input; const newOperationId = id(input.newOperationId, "$.newOperationId"); const maxHp = integer(input.maxHp, "$.maxHp");
    if (entry.status === "compensated") return { status: "conflict", code: "already-compensated", current, expected: entry.after };
    if (entry.kind === "compensation") return { status: "conflict", code: "compensation-not-undoable", current, expected: entry.after };
    const stepId = `undo.${entry.stepId}`.slice(0, 128);
    if (input.mode === "exact") {
      if (!hpEqual(current, entry.after)) return { status: "conflict", code: "state-changed", current, expected: entry.after };
      return { status: "ok", mode: "exact", warnings: [], step: { operationId: newOperationId, stepId, before: current, after: entry.before } };
    }
    if (input.mode !== "delta") fail("undo-mode", "$.mode", "Modo de desfazer desconhecido.");
    const lost = entry.before.current - entry.after.current;
    if (lost <= 0) return { status: "conflict", code: "nothing-to-restore", current, expected: entry.after };
    const warnings: string[] = [];
    if (!hpEqual({ ...entry.before, current: 0 }, { ...entry.after, current: 0 })) warnings.push("temp-or-death-not-restored");
    const restored = Math.min(maxHp, current.current + lost); if (restored < current.current + lost) warnings.push("capped-at-max");
    return { status: "ok", mode: "delta", warnings, step: { operationId: newOperationId, stepId, before: current, after: { ...current, current: restored } } };
  } catch (e) { return { status: "invalid", diagnostics: [diagnostic(e)] }; }
}

import { canonicalBonusType, isModifierPhase, isModifierSelector, selectorPhase, type ModifierPhase, type ModifierSelector } from "./catalog.js";
import { validateModifierBatch, type ModifierContribution, type ModifierDiagnostic, type ModifierPolicyScope, type ModifierReference } from "./contracts.js";

export interface ModifierQuery { readonly selector: ModifierSelector; readonly phase: ModifierPhase }
export type ModifierDecisionState = "applied" | "suppressed" | "inactive" | "pending";
export type ModifierDecisionReason = "other-query" | "inactive" | "incomplete-group" | "policy-conflict" | "scope-overlap" |
  "group-interaction" | "policy-sign" | "mixed-signs" | "zero" | "sum" | "highest" | "lowest" | "lower-positive" | "weaker-penalty";
export interface ModifierDecision {
  readonly id: string; readonly state: ModifierDecisionState; readonly reason: ModifierDecisionReason;
  readonly contribution: ModifierContribution; readonly relatedIds: readonly string[]; readonly references: readonly ModifierReference[];
}
export interface ResolverDiagnostic extends Omit<ModifierDiagnostic, "code"> {
  readonly code: ModifierDiagnostic["code"] | "invalid-query" | "policy-conflict" | "scope-overlap" | "group-interaction" |
    "policy-sign" | "mixed-signs" | "unsafe-total";
  readonly ids: readonly string[];
}
interface ResolutionDetails {
  readonly query: ModifierQuery | null; readonly decisions: readonly ModifierDecision[]; readonly diagnostics: readonly ResolverDiagnostic[];
}
export type ModifierResolution = ResolutionDetails & (
  { readonly status: "resolved"; readonly value: number } | { readonly status: "invalid" | "pending"; readonly value: null }
);
interface Group { members: ModifierContribution[]; scope: ModifierPolicyScope | null; blocked: boolean }
const compare = (a: string, b: string): number => a < b ? -1 : a > b ? 1 : 0;
const idsOf = (members: readonly ModifierContribution[]): string[] => members.map(c => c.id).sort(compare);
const general: ModifierReference = { kind: "book", bookId: "magic-items", revision: "R09", printedPage: 5, decision: "F2-Q-01" };
const additive: ModifierReference = { kind: "book", bookId: "magic-items", revision: "R09", printedPage: 5 };
const circumstanceAC: ModifierReference = { kind: "book", bookId: "player", revision: "R95", printedPage: 11, decision: "F2-Q-02" };

/** Identidade de proveniência para coerência; nota de apresentação não define regra. */
function referenceKey(reference: ModifierReference): string {
  return reference.kind === "book" ? JSON.stringify(["book", reference.bookId, reference.revision,
    [...new Set(reference.printedPages ?? [reference.printedPage!])].sort((a, b) => a - b), reference.decision ?? null]) :
    JSON.stringify([reference.kind, reference.contentId]);
}
function scopeContains(scope: ModifierPolicyScope, c: ModifierContribution): boolean {
  return scope.definitionId === c.definitionId && (scope.instanceId === null || scope.instanceId === c.instanceId) &&
    (scope.ruleId === null || scope.ruleId === c.ruleId);
}
function scopesOverlap(a: ModifierPolicyScope, b: ModifierPolicyScope): boolean {
  return a.definitionId === b.definitionId && (a.instanceId === null || b.instanceId === null || a.instanceId === b.instanceId) &&
    (a.ruleId === null || b.ruleId === null || a.ruleId === b.ruleId);
}
function queryData(value: unknown): ModifierQuery | null {
  if (!value || typeof value !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) return null;
  const descriptors = Object.getOwnPropertyDescriptors(value);
  if (Reflect.ownKeys(descriptors).length !== 2 || !descriptors.selector || !descriptors.phase ||
      !Object.hasOwn(descriptors.selector, "value") || !Object.hasOwn(descriptors.phase, "value")) return null;
  const selector: unknown = descriptors.selector.value; const phase: unknown = descriptors.phase.value;
  return isModifierSelector(selector) && isModifierPhase(phase) && selectorPhase(selector) === phase ? { selector, phase } : null;
}

/** Resultado em memória. Não aplica efeitos, não altera F1 e não consulta Foundry. */
export function resolveModifiers(requested: unknown, input: unknown): ModifierResolution {
  let query: ModifierQuery | null = null;
  try { query = queryData(requested); } catch { /* Consulta desconhecida: falhar sem executar conteúdo. */ }
  if (!query) return { status: "invalid", value: null, query: null, decisions: [], diagnostics: [{ severity: "error", code: "invalid-query",
    path: "$.query", ids: [], message: "Informe somente seletor e fase compatíveis da allowlist F2-01A." }] };
  const validated = validateModifierBatch(input);
  if (validated.status === "invalid") return { status: "invalid", value: null, query, decisions: [],
    diagnostics: validated.diagnostics.map(d => ({ ...d, ids: [] })).sort(diagnosticOrder) };

  const diagnostics: ResolverDiagnostic[] = [];
  const decisions = new Map<string, ModifierDecision>();
  const originalOrder = validated.contributions;
  const contributions = [...originalOrder].sort((a, b) => compare(a.id, b.id));
  const matching = new Set(contributions.filter(c => c.selector === query.selector && c.phase === query.phase && c.activation.state !== "inactive").map(c => c.id));
  const incomplete = new Set<string>();
  for (const diagnostic of validated.diagnostics) {
    const match = /^\$\[(\d+)\]/.exec(diagnostic.path);
    const c = match ? originalOrder[Number(match[1])] : undefined;
    if (!c || !matching.has(c.id)) continue;
    incomplete.add(c.id);
    diagnostics.push({ ...diagnostic, path: diagnostic.path.replace(/^\$\[\d+\]/, `$[${JSON.stringify(c.id)}]`), ids: [c.id] });
  }
  const decide = (c: ModifierContribution, state: ModifierDecisionState, reason: ModifierDecisionReason,
    peers: readonly ModifierContribution[] = [], rule?: ModifierReference) => {
    const references = [c.reference, ...(c.policy.mode === "default" ? [] : [c.policy.reference]), ...(rule ? [rule] : [])];
    decisions.set(c.id, { id: c.id, state, reason, contribution: c, relatedIds: idsOf(peers.filter(other => other.id !== c.id)),
      references: references.map(reference => structuredClone(reference)) });
  };
  const groupsByKey = new Map<string, Group>();
  for (const c of contributions) {
    if (c.selector !== query.selector || c.phase !== query.phase) { decide(c, "inactive", "other-query"); continue; }
    if (c.activation.state === "inactive") { decide(c, "inactive", "inactive"); continue; }
    const scope = c.policy.mode === "default" ? null : c.policy.scope;
    const key = c.policy.mode === "default" ? JSON.stringify(["default", canonicalBonusType(c.bonusType ?? ""), (c.value ?? 0) < 0 ? "-" : "+"]) :
      JSON.stringify(["explicit", c.policy.groupId, scope!.definitionId, scope!.instanceId, scope!.ruleId]);
    let group = groupsByKey.get(key);
    if (!group) { group = { members: [], scope, blocked: false }; groupsByKey.set(key, group); }
    group.members.push(c);
  }
  const groups = [...groupsByKey.values()];
  const block = (group: Group, code: Extract<ModifierDecisionReason, "incomplete-group" | "policy-conflict" | "scope-overlap" | "group-interaction" | "policy-sign" | "mixed-signs">,
    message: string, peers: readonly ModifierContribution[] = group.members) => {
    group.blocked = true;
    for (const c of group.members) if (decisions.get(c.id)?.state !== "pending") decide(c, "pending", code, peers);
    const ids = idsOf(peers);
    if (code !== "incomplete-group" && !diagnostics.some(d => d.code === code && JSON.stringify(d.ids) === JSON.stringify(ids))) {
      diagnostics.push({ severity: "pending", code, path: "$.groups", ids, message });
    }
  };
  for (const group of groups) {
    const first = group.members[0]!;
    if (first.policy.mode !== "default") {
      const policy = first.policy;
      if (group.members.some(c => c.policy.mode === "default" || c.policy.mode !== policy.mode || referenceKey(c.policy.reference) !== referenceKey(policy.reference))) {
        block(group, "policy-conflict", "O grupo declara políticas ou proveniências incompatíveis, sem precedência auditada.");
      }
    }
    if (group.members.some(c => incomplete.has(c.id))) block(group, "incomplete-group", "O grupo contém uma contribuição necessária ainda pendente.");
  }
  // Primeira versão: grupos explícitos disjuntos. Não transformar uma exceção local em regra global.
  for (let left = 0; left < groups.length; left++) for (let right = left + 1; right < groups.length; right++) {
    const a = groups[left]!; const b = groups[right]!;
    const overlaps = a.scope && b.scope ? scopesOverlap(a.scope, b.scope) :
      a.scope ? b.members.some(c => scopeContains(a.scope!, c)) : b.scope ? a.members.some(c => scopeContains(b.scope!, c)) : false;
    const sharedType = (a.scope || b.scope) && a.members.some(x => b.members.some(y => canonicalBonusType(x.bonusType ?? "") === canonicalBonusType(y.bonusType ?? "")));
    const peers = [...a.members, ...b.members];
    if (overlaps || sharedType) {
      const code = overlaps ? "scope-overlap" : "group-interaction";
      const message = overlaps ? "Escopos de grupos distintos se sobrepõem; falta regra de precedência." :
        "Um tipo aparece em grupos distintos com exceção explícita; a interação entre eles requer regra própria.";
      block(a, code, message, peers); block(b, code, message, peers);
    }
  }

  for (const group of groups) {
    if (group.blocked) continue;
    const first = group.members[0]!;
    const explicit = first.policy.mode !== "default";
    const mode = explicit ? first.policy.mode : ["luck", "circumstance"].includes(first.bonusType!) ? "sum" : group.members.some(c => (c.value ?? 0) < 0) ? "lowest" : "highest";   // ADR-065 (Lucas): penalidade tem tipo como bônus; do mesmo tipo vale a pior, tipos diferentes somam
    const nonzero = group.members.filter(c => c.value !== 0);
    if (!explicit && nonzero.some(c => c.value! < 0) && nonzero.some(c => c.value! > 0) && first.bonusType !== "circumstance") {
      block(group, "mixed-signs", "Não há política auditada para interação de bônus e penalidade deste tipo."); continue;
    }
    if ((mode === "highest" && nonzero.some(c => c.value! < 0)) || (mode === "lowest" && nonzero.some(c => c.value! > 0))) {
      block(group, "policy-sign", "Highest seleciona bônus positivo; lowest seleciona penalidade. Esta combinação de sinais não tem política definida."); continue;
    }
    const rule = explicit ? undefined : mode === "sum" ? first.bonusType === "circumstance" && query.selector === "ac" ? circumstanceAC : additive : general;
    for (const c of group.members.filter(c => c.value === 0)) decide(c, "applied", "zero", [], rule);
    if (mode === "sum") { for (const c of nonzero) decide(c, "applied", "sum", [], rule); continue; }
    const ranked = [...nonzero].sort((a, b) => a.value === b.value ? compare(a.id, b.id) : mode === "highest" ?
      (a.value! > b.value! ? -1 : 1) : (a.value! < b.value! ? -1 : 1));
    const winner = ranked[0];
    for (const c of ranked) decide(c, c === winner ? "applied" : "suppressed", c === winner ? mode === "lowest" ? "lowest" : "highest" :
      mode === "lowest" ? "weaker-penalty" : "lower-positive", winner ? [winner] : [], rule);
  }
  const ordered = contributions.map(c => decisions.get(c.id)!);
  const detail: ResolutionDetails = { query, decisions: ordered, diagnostics: diagnostics.sort(diagnosticOrder) };
  if (ordered.some(d => d.state === "pending")) return { ...detail, status: "pending", value: null };
  // BigInt mantém intermediários exatos, inclusive cancelamentos; só o total seguro vira Number.
  const applied = ordered.filter(d => d.state === "applied");
  const total = applied.reduce((sum, d) => sum + BigInt(d.contribution.value!), 0n);
  const limit = BigInt(Number.MAX_SAFE_INTEGER);
  if (total > limit || total < -limit) {
    const overflow: ResolverDiagnostic = { severity: "error", code: "unsafe-total", path: "$.value", ids: applied.map(d => d.id),
      message: "O total excede o intervalo de inteiros seguros; nenhum valor arredondado foi retornado." };
    return { ...detail, status: "invalid", value: null, diagnostics: [...detail.diagnostics, overflow].sort(diagnosticOrder) };
  }
  return { ...detail, status: "resolved", value: Number(total) };
}
function diagnosticOrder(a: ResolverDiagnostic, b: ResolverDiagnostic): number {
  return compare(a.code, b.code) || compare(a.path, b.path) || compare(JSON.stringify(a.ids), JSON.stringify(b.ids)) || compare(a.message, b.message);
}

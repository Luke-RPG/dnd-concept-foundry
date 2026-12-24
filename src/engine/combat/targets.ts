/**
 * F3-01 — Resolução de alvos (motor puro; sem Foundry).
 * O host (adaptador) entrega um snapshot de tokens; este módulo valida, normaliza e decide
 * o que é resolvível. Não rola dados, não calcula regra de combate, não altera documentos.
 * Docs: docs/tickets/F3-01.md, ADR-037.
 */
import { object, list, id, fail, diagnostic, type Diagnostic } from "../data-validation.js";
import { subjectKey, type SubjectRef } from "../events/contracts.js";

/** Limite técnico operacional (não é regra do livro). */
export const MAX_TARGETS = 16;

export type MutationBlock = "synthetic-not-authorized" | null;

export interface TokenSnapshot {
  readonly sceneId: string;
  readonly tokenId: string;
  readonly actorId: string;
  /** true = token vinculado ao Actor do mundo; false = token sintético (Actor delta). */
  readonly linked: boolean;
  /** Revisão do Actor/token no momento da seleção; revalidada antes de qualquer commit (F3-05). */
  readonly revision: string;
}

export interface ResolvedToken {
  readonly sceneId: string;
  readonly tokenId: string;
  readonly ref: SubjectRef;
  readonly revision: string;
  /** Pode receber/gastar por operação persistente? Sintéticos ficam bloqueados (ADR-033/F2). */
  readonly mutable: boolean;
  readonly blockedReason: MutationBlock;
}
export interface ResolvedTarget extends ResolvedToken { readonly index: number; readonly isAttacker: boolean }

export type TargetResolution =
  | { readonly status: "no-target"; readonly mode: "independent-roll"; readonly damageApplicable: false; readonly attacker: ResolvedToken }
  | { readonly status: "resolved"; readonly attacker: ResolvedToken; readonly targets: readonly ResolvedTarget[]; readonly warnings: readonly Diagnostic[] }
  | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] };

function bool(value: unknown, path: string): boolean {
  if (typeof value !== "boolean") fail("invalid-boolean", path, "Informe verdadeiro ou falso, sem coerção.");
  return value;
}

function snapshot(input: unknown, path: string): TokenSnapshot {
  const t = object(input, path, ["sceneId", "tokenId", "actorId", "linked", "revision"]);
  return {
    sceneId: id(t.sceneId, `${path}.sceneId`), tokenId: id(t.tokenId, `${path}.tokenId`),
    actorId: id(t.actorId, `${path}.actorId`), linked: bool(t.linked, `${path}.linked`),
    revision: id(t.revision, `${path}.revision`),
  };
}

function toResolved(t: TokenSnapshot): ResolvedToken {
  const ref: SubjectRef = t.linked
    ? { kind: "actor", actorId: t.actorId }
    : { kind: "synthetic", actorId: t.actorId, sceneId: t.sceneId, tokenId: t.tokenId };
  return { sceneId: t.sceneId, tokenId: t.tokenId, ref, revision: t.revision, mutable: t.linked, blockedReason: t.linked ? null : "synthetic-not-authorized" };
}

const warn = (code: string, path: string, message: string): Diagnostic => ({ code, path, message });

/**
 * Entrada: `{ attacker: TokenSnapshot, targets: TokenSnapshot[] }`.
 * Regras (ver docs/tickets/F3-01.md): sem alvo = rolagem independente sem dano; alvos de outra cena
 * são rejeitados; token repetido e vários tokens do mesmo Actor vinculado colapsam no primeiro
 * (aviso); autoalvo não é rejeitado (aviso, decisão de regra pendente); sintético resolve, mas
 * vem marcado como não mutável.
 */
export function resolveTargets(input: unknown): TargetResolution {
  try {
    const root = object(input, "$", ["attacker", "targets"]);
    const attackerSnap = snapshot(root.attacker, "$.attacker");
    const attacker = toResolved(attackerSnap);
    const snaps = list(root.targets, "$.targets", MAX_TARGETS).map((entry, i) => snapshot(entry, `$.targets[${i}]`));
    if (snaps.length === 0) return { status: "no-target", mode: "independent-roll", damageApplicable: false, attacker };

    const warnings: Diagnostic[] = [];
    const seenTokens = new Set<string>();
    const seenSubjects = new Set<string>();
    const targets: ResolvedTarget[] = [];
    const attackerKey = subjectKey(attacker.ref);

    snaps.forEach((snap, i) => {
      const path = `$.targets[${i}]`;
      if (snap.sceneId !== attackerSnap.sceneId) fail("target-other-scene", path, "Alvo está em outra cena que o atacante.");
      const tokenKey = `${snap.sceneId}\u0000${snap.tokenId}`;
      if (seenTokens.has(tokenKey)) { warnings.push(warn("duplicate-target", path, "Token repetido ignorado.")); return; }
      seenTokens.add(tokenKey);
      const resolved = toResolved(snap);
      const key = subjectKey(resolved.ref);
      if (seenSubjects.has(key)) { warnings.push(warn("same-actor-multiple-tokens", path, "Vários tokens do mesmo Actor contam como um alvo.")); return; }
      seenSubjects.add(key);
      const isAttacker = key === attackerKey;
      if (isAttacker) warnings.push(warn("self-target", path, "Alvo é o próprio atacante; regra pendente de decisão."));
      targets.push({ ...resolved, index: targets.length, isAttacker });
    });
    return { status: "resolved", attacker, targets, warnings };
  } catch (error) {
    return { status: "invalid", diagnostics: [diagnostic(error)] };
  }
}

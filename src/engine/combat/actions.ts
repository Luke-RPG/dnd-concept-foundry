/**
 * F3-04b — Economia de ações e sequência de ataque total (motor puro).
 * Livro do Jogador R95: p.17 (ataques múltiplos/Ataque Extra), pp.344–346 (ações), p.354 (investida),
 * p.363 (duas armas); ADR-039 (Ataque Extra: n ataques sem penalidade, só em ataque total).
 */
import { object, integer, fail, diagnostic, type Diagnostic } from "../data-validation.js";

export type ActionKind = "standard" | "move" | "full" | "free" | "fast";
export interface TurnState { readonly standard: boolean; readonly move: boolean; readonly full: boolean; readonly fast: boolean; readonly free: readonly string[]; readonly surprised: boolean }
export const freshTurn = (surprised = false): TurnState => ({ standard: false, move: false, full: false, fast: false, free: [], surprised });
export type SpendResult = { readonly status: "ok"; readonly state: TurnState } | { readonly status: "denied"; readonly code: string; readonly message: string };
const deny = (code: string, message: string): SpendResult => ({ status: "denied", code, message });

/** Gasta uma ação. Padrão+movimento ou uma ação total (p.346); rápida 1×/rodada e nunca se surpreso; mesma ação livre não repete. */
export function spendAction(state: TurnState, kind: ActionKind, freeId?: string): SpendResult {
  switch (kind) {
    case "standard": if (state.full || state.standard) return deny("action-used", "Ação padrão indisponível nesta rodada."); return { status: "ok", state: { ...state, standard: true } };
    case "move": if (state.full || state.move) return deny("action-used", "Ação de movimento indisponível nesta rodada."); return { status: "ok", state: { ...state, move: true } };
    case "full": if (state.full || state.standard || state.move) return deny("action-used", "Ação total exige rodada sem outras ações padrão/movimento."); return { status: "ok", state: { ...state, full: true, standard: true, move: true } };
    case "fast": if (state.surprised) return deny("surprised", "Criatura surpresa não usa ação rápida."); if (state.fast) return deny("action-used", "Ação rápida já usada nesta rodada."); return { status: "ok", state: { ...state, fast: true } };
    case "free": { if (!freeId) return deny("free-id", "Informe qual ação livre."); if (state.free.includes(freeId)) return deny("free-repeated", "A mesma ação livre não repete na rodada."); return { status: "ok", state: { ...state, free: [...state.free, freeId] } }; }
  }
}

export type TwoWeaponTalent = "none" | "two-weapon" | "two-weapon-greater";
export interface PlannedAttack { readonly order: number; readonly bonus: number; readonly note: "first" | "extra" | "natural-step" | "two-weapon" }
export interface AttackPlan {
  readonly status: "ok"; readonly attacks: readonly PlannedAttack[];
  /** Penalidade de CA até o início do próximo turno do atacante (ataque total −3; investida −2). */
  readonly acPenalty: number; readonly requiresFullAction: boolean;
  /** Investida (p.354): efeitos aplicados somente à primeira jogada; o chamador soma o +2 moral ao bônus. */
  readonly charge: { readonly firstAttackMoralBonus: 2; readonly autoBrutalIfNotCrit: true; readonly critMultiplierIncrease: 1 } | null;
}
const TWO_WEAPON: Readonly<Record<TwoWeaponTalent, number>> = { none: -8, "two-weapon": -6, "two-weapon-greater": -5 };

/**
 * Entrada: {baseBonus, extraAttacks, naturalForms, twoWeapon, fullAttack, charge}.
 * - Ataque total (ação total): −3 CA. Ataque padrão único: sem penalidade.
 * - `extraAttacks` (Ataque Extra n): n ataques a mais, sem penalidade, só em ataque total (ADR-039).
 * - `naturalForms` > 1: ataques além dos 1+n primeiros sofrem −5 acumulativo (p.17: +16/+16/+16/+11/+6…).
 * - `twoWeapon` (talento ou null): duas mãos, 1+n ataques por mão, todos com a penalidade do talento (p.363).
 * - `charge`: ação total com 1 ataque. Bote (investida + ataque total) fica PENDENTE de decisão de regra.
 */
export function planAttacks(input: unknown): AttackPlan | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] } {
  try {
    const a = object(input, "$", ["baseBonus", "extraAttacks", "naturalForms", "twoWeapon", "fullAttack", "charge"]);
    const base = integer(a.baseBonus, "$.baseBonus"), n = integer(a.extraAttacks, "$.extraAttacks"), forms = integer(a.naturalForms, "$.naturalForms");
    if (n < 0 || n > 10) fail("extra-attacks", "$.extraAttacks", "Ataque Extra entre 0 e 10.");
    if (forms < 1 || forms > 12) fail("natural-forms", "$.naturalForms", "Formas de ataque entre 1 e 12.");
    const flag = (v: unknown, p: string): boolean => { if (typeof v !== "boolean") fail("invalid-boolean", p, "Informe verdadeiro ou falso."); return v; };
    const full = flag(a.fullAttack, "$.fullAttack"), charge = flag(a.charge, "$.charge");
    if (a.twoWeapon !== null && a.twoWeapon !== "none" && a.twoWeapon !== "two-weapon" && a.twoWeapon !== "two-weapon-greater") fail("two-weapon", "$.twoWeapon", "Talento de duas armas desconhecido.");
    const tw = a.twoWeapon as TwoWeaponTalent | null;
    if (tw !== null && forms > 1) fail("unsupported-combination", "$", "Duas armas não combina com múltiplas formas naturais de ataque.");
    if (charge && full) fail("charge-full-attack", "$", "Investida com ataque total (Bote) é regra pendente de decisão.");
    if (charge && (n > 0 || forms > 1 || tw !== null)) fail("charge-single", "$", "Investida é um único ataque.");
    if (!full && !charge && (n > 0 || forms > 1 || tw !== null)) fail("needs-full-attack", "$", "Ataque Extra, várias formas e duas mãos exigem ataque total.");
    const attacks: PlannedAttack[] = [];
    if (tw !== null) for (let i = 0; i < 2 * (1 + n); i++) attacks.push({ order: i, bonus: base + TWO_WEAPON[tw], note: "two-weapon" });
    else for (let i = 0; i < forms + n; i++) {
      const penalty = i < 1 + n ? 0 : -5 * (i - n);
      attacks.push({ order: i, bonus: base + penalty, note: i === 0 ? "first" : i < 1 + n ? "extra" : "natural-step" });
    }
    return { status: "ok", attacks, acPenalty: charge ? -2 : full ? -3 : 0, requiresFullAction: full || charge,
      charge: charge ? { firstAttackMoralBonus: 2, autoBrutalIfNotCrit: true, critMultiplierIncrease: 1 } : null };
  } catch (e) { return { status: "invalid", diagnostics: [diagnostic(e)] }; }
}

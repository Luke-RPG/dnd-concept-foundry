/**
 * F3-02 — Resolução de ataque (motor puro). Rolagens são INJETADAS pelo host; este módulo
 * não sorteia nada. Regras: Livro do Jogador R95 p.4, 342, 353 + ADR-039 (vantagem e
 * desvantagem simultâneas cancelam; brutal exige acertar a CA).
 * O bônus de ataque chega já resolvido (acúmulo de bônus é do resolvedor F2).
 */
import { object, list, integer, fail, diagnostic, type Diagnostic } from "../data-validation.js";

export type RollMode = "normal" | "advantage" | "disadvantage";
export interface DefenseInput { readonly kind: "normal" | "touch"; readonly value: number }
export interface CritProfile { readonly min: number; readonly multiplier: number; /** quantas faces abaixo da margem de crítico valem como brutal (padrão 2; Ataque Brutal Aprimorado 3) */ readonly brutalDepth?: number; /** dados puros somados no brutal (padrão 1; Ataque Brutal Poderoso 2) */ readonly brutalDice?: number }

export interface AttackResult {
  readonly status: "ok";
  readonly mode: RollMode;
  readonly natural: number;
  readonly rolls: readonly number[];
  readonly total: number;
  readonly defense: DefenseInput;
  readonly hit: boolean;
  readonly naturalOne: boolean;
  readonly naturalTwenty: boolean;
  /** Natural 1: candidato à tabela de erro crítico (F3-04). */
  readonly fumble: boolean;
  /** Acertou e a natural está na margem de crítico da arma (20 natural sempre acerta). */
  readonly threat: boolean;
  /** Ameaça que ainda exige nova jogada (alvo não imune a crítico). */
  readonly needsConfirmation: boolean;
  /** Acertou, natural na margem brutal (2 números abaixo da margem de crítico) e não é ameaça. */
  readonly brutal: boolean;
  readonly brutalRange: readonly [number, number] | null;
}
export interface Invalid { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] }

export function rollMode(advantage: boolean, disadvantage: boolean): RollMode {
  return advantage === disadvantage ? "normal" : advantage ? "advantage" : "disadvantage";
}
export const rollsNeeded = (mode: RollMode): 1 | 2 => (mode === "normal" ? 1 : 2);

function bool(v: unknown, path: string): boolean {
  if (typeof v !== "boolean") fail("invalid-boolean", path, "Informe verdadeiro ou falso.");
  return v;
}
function d20s(value: unknown, path: string, mode: RollMode): number[] {
  const rolls = list(value, path, 2).map((r, i) => {
    const n = integer(r, `${path}[${i}]`);
    if (n < 1 || n > 20) fail("d20-range", `${path}[${i}]`, "Resultado de d20 deve estar entre 1 e 20.");
    return n;
  });
  if (rolls.length !== rollsNeeded(mode)) fail("d20-count", path, `Este modo exige ${rollsNeeded(mode)} rolagem(ns) de d20.`);
  return rolls;
}
const pick = (rolls: readonly number[], mode: RollMode): number =>
  mode === "advantage" ? Math.max(...rolls) : mode === "disadvantage" ? Math.min(...rolls) : rolls[0]!;

function defense(input: unknown, path: string): DefenseInput {
  const d = object(input, path, ["kind", "value"]);
  if (d.kind !== "normal" && d.kind !== "touch") fail("defense-kind", `${path}.kind`, "Defesa deve ser normal ou toque.");
  return { kind: d.kind, value: integer(d.value, `${path}.value`) };
}
function crit(input: unknown, path: string): CritProfile {
  const c = object(input, path, ["min", "multiplier", "brutalDepth", "brutalDice"], ["min", "multiplier"]);
  const min = integer(c.min, `${path}.min`), multiplier = integer(c.multiplier, `${path}.multiplier`);
  if (min < 2 || min > 20) fail("crit-min", `${path}.min`, "Margem de crítico começa entre 2 e 20.");
  if (multiplier < 2) fail("crit-multiplier", `${path}.multiplier`, "Multiplicador de crítico mínimo é 2.");
  const brutalDepth = c.brutalDepth === undefined ? 2 : integer(c.brutalDepth, `${path}.brutalDepth`), brutalDice = c.brutalDice === undefined ? 1 : integer(c.brutalDice, `${path}.brutalDice`);
  if (brutalDepth < 1 || brutalDepth > 6 || brutalDice < 1 || brutalDice > 4) fail("brutal-profile", path, "Brutal: profundidade 1–6 e dados 1–4.");
  return { min, multiplier, brutalDepth, brutalDice };
}

/** Entrada: {rolls, advantage, disadvantage, attackBonus, defense, crit, critImmune}. */
export function resolveAttack(input: unknown): AttackResult | Invalid {
  try {
    const a = object(input, "$", ["rolls", "advantage", "disadvantage", "attackBonus", "defense", "crit", "critImmune"]);
    const mode = rollMode(bool(a.advantage, "$.advantage"), bool(a.disadvantage, "$.disadvantage"));
    const rolls = d20s(a.rolls, "$.rolls", mode);
    const bonus = integer(a.attackBonus, "$.attackBonus");
    const def = defense(a.defense, "$.defense");
    const profile = crit(a.crit, "$.crit");
    const immune = bool(a.critImmune, "$.critImmune");
    const natural = pick(rolls, mode), total = natural + bonus;
    const naturalOne = natural === 1, naturalTwenty = natural === 20;
    const hit = naturalTwenty ? true : naturalOne ? false : total >= def.value;
    const inThreat = natural >= profile.min || naturalTwenty;
    const threat = hit && inThreat;
    const range: readonly [number, number] = [Math.max(2, profile.min - (profile.brutalDepth ?? 2)), profile.min - 1];
    const brutal = hit && !threat && natural >= range[0] && natural <= range[1];
    return { status: "ok", mode, natural, rolls, total, defense: def, hit, naturalOne, naturalTwenty,
      fumble: naturalOne, threat, needsConfirmation: threat && !immune, brutal, brutalRange: range };
  } catch (error) { return { status: "invalid", diagnostics: [diagnostic(error)] }; }
}

export interface ConfirmationResult { readonly status: "ok"; readonly confirmed: boolean; readonly natural: number; readonly total: number; readonly mode: RollMode }

/**
 * Confirmação = nova jogada de ataque contra a mesma defesa (RULES-AUDIT-F3, Revisão 2), com
 * bônus próprio de confirmação e vantagem/desvantagem próprias. 1 natural falha, 20 natural confirma.
 */
export function resolveConfirmation(input: unknown): ConfirmationResult | Invalid {
  try {
    const a = object(input, "$", ["rolls", "advantage", "disadvantage", "attackBonus", "confirmBonus", "defense"]);
    const mode = rollMode(bool(a.advantage, "$.advantage"), bool(a.disadvantage, "$.disadvantage"));
    const rolls = d20s(a.rolls, "$.rolls", mode);
    const total = pick(rolls, mode) + integer(a.attackBonus, "$.attackBonus") + integer(a.confirmBonus, "$.confirmBonus");
    const def = defense(a.defense, "$.defense");
    const natural = pick(rolls, mode);
    const confirmed = natural === 20 ? true : natural === 1 ? false : total >= def.value;
    return { status: "ok", confirmed, natural, total, mode };
  } catch (error) { return { status: "invalid", diagnostics: [diagnostic(error)] }; }
}

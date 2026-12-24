/**
 * F3-05/F3-07 — Resolução de golpes em ETAPAS puras: ataque → (confirmação) → dano.
 * `runAttackPipeline` compõe as três etapas de uma vez (usado em testes e simulações); o runtime do Foundry
 * chama cada etapa quando o jogador clica o botão correspondente. Sem RNG interno: rolagens vêm do `roller`.
 * Nada aqui escreve em documentos: devolve dados e passos planejados.
 */
import type { SubjectRef } from "../events/contracts.js";
import { resolveAttack, resolveConfirmation, rollMode, rollsNeeded, type AttackResult, type ConfirmationResult, type CritProfile, type DefenseInput } from "./attack.js";
import { planDamageRolls, resolveDamage, resolveMassiveSave, type DamageResolution } from "./damage.js";
import type { HpState, PlannedStep } from "./ledger.js";

export interface RollRequestFull { readonly key: string; readonly count: number; readonly sides: number }
export type Roller = (request: RollRequestFull) => Promise<readonly number[]>;
export interface RollRecord { readonly key: string; readonly sides: number; readonly results: readonly number[] }

export interface PipelineAttacker { readonly attackBonuses: readonly number[]; readonly crit: CritProfile; readonly confirmBonus: number; readonly components: readonly unknown[]; readonly hp: { readonly current: number; readonly max: number }; readonly charge: boolean; /** dados tirados do dano (condição Trauma) */ readonly penaltyDice?: readonly { readonly count: number; readonly sides: number }[] }
export interface PipelineTarget {
  readonly ref: SubjectRef; readonly tokenId: string; readonly mutable: boolean; readonly revision: string;
  readonly defense: DefenseInput; readonly critImmune: boolean; readonly advantage: boolean; readonly disadvantage: boolean;
  readonly hp: HpState; readonly maxHp: number; readonly size: string; readonly con: number; readonly staminaMax: number;
  readonly flatExtra: number; readonly defenses: unknown; readonly fortitudeBonus: number;
}
export interface StrikeLog { readonly attack: AttackResult; readonly confirmation: ConfirmationResult | null; readonly critical: boolean; readonly brutal: boolean; readonly damage: DamageResolution | null; readonly massiveSurvived: boolean | null }
export interface TargetOutcome { readonly ref: SubjectRef; readonly tokenId: string; readonly revision: string; readonly strikes: readonly StrikeLog[]; readonly before: HpState; readonly after: HpState; readonly step: (PlannedStep & { readonly subject: SubjectRef; readonly expectedRevision: string }) | null; readonly blockedReason: string | null }
export type PipelineResult = { readonly status: "ok"; readonly operationId: string; readonly targets: readonly TargetOutcome[]; readonly rolls: readonly RollRecord[] } | { readonly status: "invalid"; readonly code: string; readonly message: string };

export class StageError extends Error { constructor(readonly code: string, message: string) { super(message); } }
export type RollFn = (key: string, count: number, sides: number) => Promise<number[]>;
/** Envolve um Roller validando resultados (inteiros no intervalo do dado) e registrando tudo em `rolls`. */
export function makeRollFn(roller: Roller, rolls: RollRecord[]): RollFn {
  return async (key, count, sides) => {
    const results = [...await roller({ key, count, sides })];
    if (results.length !== count || results.some(r => !Number.isSafeInteger(r) || r < 1 || r > sides)) throw new StageError("roller-invalid", `Rolagem inválida para ${key}.`);
    rolls.push({ key, sides, results }); return results;
  };
}

/** Etapa 1 — d20 de ataque contra a defesa do alvo. */
export async function rollAttackStage(attacker: PipelineAttacker, target: PipelineTarget, bonus: number, charge: boolean, roll: RollFn, key: string): Promise<AttackResult> {
  const mode = rollMode(target.advantage, target.disadvantage);
  const atk = resolveAttack({ rolls: await roll(`${key}.attack`, rollsNeeded(mode), 20), advantage: target.advantage, disadvantage: target.disadvantage, attackBonus: bonus + (charge ? 2 : 0), defense: target.defense, crit: attacker.crit, critImmune: target.critImmune });
  if (atk.status !== "ok") throw new StageError("attack-invalid", atk.diagnostics[0]?.message ?? "Ataque inválido.");
  return atk;
}
/** Etapa 2 (opcional) — jogada de confirmação de crítico. */
export async function rollConfirmStage(attacker: PipelineAttacker, target: PipelineTarget, bonus: number, charge: boolean, roll: RollFn, key: string): Promise<ConfirmationResult> {
  const mode = rollMode(target.advantage, target.disadvantage);
  const c = resolveConfirmation({ rolls: await roll(`${key}.confirm`, rollsNeeded(mode), 20), advantage: target.advantage, disadvantage: target.disadvantage, attackBonus: bonus + (charge ? 2 : 0), confirmBonus: attacker.confirmBonus, defense: target.defense });
  if (c.status !== "ok") throw new StageError("confirm-invalid", c.diagnostics[0]?.message ?? "Confirmação inválida.");
  return c;
}
export interface DamageStageResult { readonly critical: boolean; readonly brutal: boolean; readonly damage: DamageResolution; readonly massiveSurvived: boolean | null; readonly state: HpState }
/** Etapa 3 — dano de um golpe que acertou, sobre o estado ATUAL do alvo (`target.hp`). */
export async function rollDamageStage(attacker: PipelineAttacker, target: PipelineTarget, strike: { readonly attack: AttackResult; readonly confirmation: ConfirmationResult | null; readonly charge: boolean; readonly neutral?: boolean }, roll: RollFn, key: string): Promise<DamageStageResult> {
  if (!strike.attack.hit) throw new StageError("not-a-hit", "O golpe não acertou.");
  const critical = strike.confirmation?.confirmed === true;
  const brutal = !critical && (strike.attack.brutal || strike.charge);
  const state = target.hp;
  const base = { components: attacker.components, critMultiplier: critical ? attacker.crit.multiplier + (strike.charge ? 1 : 0) : 1, brutal, brutalDice: attacker.crit.brutalDice ?? 1, attackerHp: { current: attacker.hp.current, max: attacker.hp.max, temp: [] }, ...(attacker.penaltyDice?.length ? { penaltyDice: attacker.penaltyDice } : {}),
    target: { hp: { current: state.current, max: target.maxHp, temp: state.temp }, size: target.size, con: target.con, staminaMax: target.staminaMax, flatExtra: target.flatExtra, defenses: target.defenses } };
  const plan = planDamageRolls(base); if (plan.status !== "ok") throw new StageError("damage-plan-invalid", plan.diagnostics[0]?.message ?? "Dano inválido.");
  const dice: Record<string, number[]> = {}; for (const q of plan.requests) dice[q.key] = await roll(`${key}.dmg.${q.key}`, q.count, q.sides);
  const d = resolveDamage({ ...base, rolls: dice }); if (d.status !== "ok") throw new StageError("damage-invalid", d.diagnostics[0]?.message ?? "Dano inválido.");
  let dead = d.lifeState === "dead", massiveSurvived: boolean | null = null;
  if (d.massive.triggered && strike.neutral !== true) { const [nat] = await roll(`${key}.massive`, 1, 20); const s = resolveMassiveSave({ natural: nat!, bonus: target.fortitudeBonus, cd: d.massive.cd }); if (s.status !== "ok") throw new StageError("massive-invalid", "Teste de dano maciço inválido."); massiveSurvived = s.survived; if (!s.survived) dead = true; }
  return { critical, brutal, damage: d, massiveSurvived, state: { current: d.hpAfter, temp: d.tempAfter, dead: state.dead || dead } };
}

/** Composição das três etapas (alvos × ataques), sem interação — mantém o contrato e as chaves de rolagem da F3-05. */
export async function runAttackPipeline(operationId: string, attacker: PipelineAttacker, targets: readonly PipelineTarget[], roller: Roller): Promise<PipelineResult> {
  const rolls: RollRecord[] = []; const roll = makeRollFn(roller, rolls);
  try {
    if (attacker.attackBonuses.length < 1 || attacker.attackBonuses.length > 24) throw new StageError("attacks", "Sequência de ataques vazia ou excessiva.");
    const outcomes: TargetOutcome[] = [];
    for (const [ti, t] of targets.entries()) {
      let state: HpState = t.hp; const strikes: StrikeLog[] = [];
      for (const [ai, bonus] of attacker.attackBonuses.entries()) {
        if (state.dead) break;
        const k = `t${ti}.a${ai}`; const charge = attacker.charge && ai === 0;
        const attack = await rollAttackStage(attacker, t, bonus, charge, roll, k);
        const confirmation = attack.needsConfirmation ? await rollConfirmStage(attacker, t, bonus, charge, roll, k) : null;
        if (!attack.hit) { strikes.push({ attack, confirmation, critical: false, brutal: false, damage: null, massiveSurvived: null }); continue; }
        const r = await rollDamageStage(attacker, { ...t, hp: state }, { attack, confirmation, charge }, roll, k);
        state = r.state; strikes.push({ attack, confirmation, critical: r.critical, brutal: r.brutal, damage: r.damage, massiveSurvived: r.massiveSurvived });
      }
      const changed = JSON.stringify(state) !== JSON.stringify(t.hp);
      outcomes.push({ ref: t.ref, tokenId: t.tokenId, revision: t.revision, strikes, before: t.hp, after: state, blockedReason: changed && !t.mutable ? "synthetic-not-authorized" : null,
        step: changed && t.mutable ? { operationId, stepId: `hp.${t.tokenId}`.slice(0, 128), before: t.hp, after: state, subject: t.ref, expectedRevision: t.revision } : null });
    }
    return { status: "ok", operationId, targets: outcomes, rolls };
  } catch (e) {
    if (e instanceof StageError) return { status: "invalid", code: e.code, message: e.message };
    return { status: "invalid", code: "pipeline-error", message: "Falha inesperada ao resolver o ataque." };
  }
}

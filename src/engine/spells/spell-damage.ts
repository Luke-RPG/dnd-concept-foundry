/**
 * F6-04 — Dano de magia reaproveitando o motor de dano da F3 (`planDamageRolls`/`resolveDamage`): componentes tipados,
 * imunidade/vulnerabilidade/RD/resistência, PV temporário. Puro; as rolagens vêm de fora.
 * Regras (R95 p.383): o conjurador soma o modificador do atributo-chave ao dano final UMA vez; bônus extra entra uma só vez por magia.
 * Pendente (ADR-046): "reduz à metade" é aplicado ao total já mitigado (usa o percentual global do motor); crítico de magia de toque = x2 só nos dados.
 */
import { planDamageRolls, resolveDamage, type DamageResolution } from "../combat/damage.js";
import type { SpellDamage } from "./spell-data.js";
import { damageDiceAt } from "./cast.js";

/** «fogo/radiante» → "fogo:radiante" (dano de dois tipos que conta uma vez; ver damage.ts). */
const dualType = (t: string): string => t.split("/").map(x => x.trim()).filter(Boolean).join(":");
export interface SpellTargetState {
  readonly hp: { readonly current: number; readonly temp: readonly { readonly sourceId: string; readonly amount: number }[] }; readonly maxHp: number;
  readonly size: string; readonly con: number; readonly staminaMax: number; readonly flatExtra: number; readonly defenses: unknown;
}
export interface SpellHitInput { readonly damage: SpellDamage; readonly casterLevel: number; readonly minLevel?: number | null; readonly flatBonus: number; readonly extraDice?: readonly { readonly count: number; readonly sides: number }[]; readonly extraBlocks?: readonly SpellDamage[]; readonly critMultiplier: number; readonly half: boolean; readonly target: SpellTargetState }
/** Entrada do motor de dano para UM alvo. `flatBonus` já soma modificador do atributo-chave + bônus de especialista (uma única vez). */
export function spellDamageInput(i: SpellHitInput): object {
  const dice = damageDiceAt(i.damage, i.casterLevel, i.minLevel ?? null);
  const d = (i.target.defenses ?? {}) as { percent?: number } & Record<string, unknown>;
  const percent = typeof d.percent === "number" ? d.percent : 100;
  const component = { id: "spell", source: "magia", type: i.damage.type.trim() === "" ? "magia" : dualType(i.damage.type), category: i.damage.category, weapon: dice.count > 0 ? { count: dice.count, sides: dice.sides } : null, extra: i.extraDice ?? [], flat: dice.flat + i.flatBonus };
  const more = (i.extraBlocks ?? []).map((x, n) => { const dx = damageDiceAt(x, i.casterLevel, i.minLevel ?? null); return { id: `spell${n + 2}`, source: "magia", type: x.type.trim() === "" ? "magia" : dualType(x.type), category: x.category, weapon: dx.count > 0 ? { count: dx.count, sides: dx.sides } : null, extra: [], flat: dx.flat }; });
  return { components: [component, ...more], critMultiplier: i.critMultiplier, brutal: false, attackerHp: { current: 1, max: 1, temp: [] },
    target: { hp: { current: i.target.hp.current, max: i.target.maxHp, temp: i.target.hp.temp }, size: i.target.size, con: i.target.con, staminaMax: i.target.staminaMax, flatExtra: i.target.flatExtra,
      defenses: { ...d, percent: i.half ? Math.floor(percent / 2) : percent } } };
}
export type SpellPlan = { readonly status: "ok"; readonly requests: readonly { readonly key: string; readonly count: number; readonly sides: number }[] } | { readonly status: "invalid"; readonly message: string };
export function planSpellDamage(i: SpellHitInput): SpellPlan {
  const p = planDamageRolls(spellDamageInput(i)); return p.status === "ok" ? { status: "ok", requests: p.requests } : { status: "invalid", message: p.diagnostics[0]?.message ?? "Dano de magia inválido." };
}
export type SpellResolution = { readonly status: "ok"; readonly damage: DamageResolution } | { readonly status: "invalid"; readonly message: string };
export function resolveSpellDamage(i: SpellHitInput, rolls: Readonly<Record<string, readonly number[]>>): SpellResolution {
  const r = resolveDamage({ ...spellDamageInput(i), rolls });
  return r.status === "ok" ? { status: "ok", damage: r } : { status: "invalid", message: r.diagnostics[0]?.message ?? "Dano de magia inválido." };
}
/** Duração em segundos de mundo (rodada = 6 s, minuto = 60 s, hora = 3600 s). null = sem expiração automática. `perLevel` multiplica pelo nível de conjurador. */
export function durationSeconds(kind: string, value: number, perLevel: boolean, casterLevel: number): number | null {
  const unit = kind === "rounds" ? 6 : kind === "minutes" ? 60 : kind === "hours" ? 3600 : 0;
  if (unit === 0 || value <= 0) return null; return unit * value * (perLevel ? Math.max(1, casterLevel) : 1);
}

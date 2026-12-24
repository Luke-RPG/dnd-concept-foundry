import { canonicalBonusType } from "../modifiers/catalog.js";
/** AUT-3 (ADR-059) — modificadores de uma rolagem (como a janela de rolagem do print de Lucas): ligados/desligados, com acúmulo por tipo. Puro. */
export interface RollModifier { readonly id: string; readonly label: string; readonly value: number; readonly bonusType: string; readonly on: boolean }
export interface StackedModifiers { readonly total: number; readonly applied: readonly RollModifier[]; readonly suppressed: readonly RollModifier[] }
/** Tipos que somam entre si (F2-Q-01/02): sorte, circunstância e sem tipo. Nos demais vale o maior bônus do tipo. Penalidade tem tipo como o bônus (Lucas, ADR-065): do mesmo tipo vale a pior; sem tipo/sorte/circunstância somam. */
const SUMS = new Set(["luck", "circumstance", ""]);
export function stackModifiers(mods: readonly RollModifier[]): StackedModifiers {
  const applied: RollModifier[] = [], suppressed: RollModifier[] = [], best = new Map<string, RollModifier>(), worst = new Map<string, RollModifier>();
  for (const m of mods) {
    if (!m.on || !Number.isSafeInteger(m.value) || m.value === 0) continue;
    if (SUMS.has(m.bonusType)) { applied.push(m); continue; }
    if (m.value < 0) { const k = canonicalBonusType(m.bonusType), cur = worst.get(k); if (!cur) worst.set(k, m); else if (m.value < cur.value) { suppressed.push(cur); worst.set(k, m); } else suppressed.push(m); continue; }
    const cur = best.get(canonicalBonusType(m.bonusType));
    if (!cur) best.set(canonicalBonusType(m.bonusType), m);
    else if (m.value > cur.value) { suppressed.push(cur); best.set(canonicalBonusType(m.bonusType), m); } else suppressed.push(m);
  }
  const all = [...applied, ...best.values(), ...worst.values()];
  return { total: all.reduce((n, m) => n + m.value, 0), applied: all, suppressed };
}

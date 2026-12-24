/** ADR-070 — dano dividido (Partilhar a Carne): contas puras. O alvo fica com a parte que sobra; o parceiro leva metade (arredondada para baixo). */
import type { HpState } from "./ledger.js";
import { lifeState } from "./damage.js";

export const splitShares = (final: number): { readonly mine: number; readonly partner: number } => { const f = Math.max(0, Math.floor(final)), partner = Math.floor(f / 2); return { mine: f - partner, partner }; };
/** Aplica dano a um estado de PV: primeiro os temporários (na ordem), depois os PV. `dead` segue a regra de estamina do sistema. */
export function damageHp(before: HpState, damage: number, staminaMax: number): HpState {
  let left = Math.max(0, Math.floor(damage)); const temp = before.temp.map(t => ({ ...t }));
  for (const t of temp) { const take = Math.min(t.amount, left); t.amount -= take; left -= take; }
  const current = before.current - left;
  return { current, temp: temp.filter(t => t.amount > 0), dead: before.dead || lifeState(current, staminaMax) === "dead" };
}

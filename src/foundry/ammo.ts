/** Adaptador da munição: escolha por arma (flag), conferência antes de atirar e gasto depois. A matemática está em engine/combat/ammo.ts. */
import { ammoKindOf, ammoMatches, ammoQty, type AmmoKind } from "../engine/combat/ammo.js";

const NS = "dnd-concept", FLAG = "ammoId";
interface ItemLike { id: string; name: string; system: { quantity?: number | null; category?: string; gear?: { group?: string } }; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; update(d: Record<string, unknown>): Promise<unknown> }
interface ActorLike { items: { contents: ItemLike[]; get(id: string): ItemLike | undefined } }
export interface AmmoOption { readonly id: string; readonly name: string; readonly qty: number; readonly selected: boolean }
export const ammoKindOfWeapon = (weapon: { name: string }): AmmoKind | null => ammoKindOf(weapon.name);
/** Munições do inventário que servem à arma (qualquer quantidade; a escolha mostra o que há). */
function candidates(actor: ActorLike, kind: AmmoKind): ItemLike[] { return actor.items.contents.filter(i => i.system.category === "equipment" && ammoMatches(kind, i.name, i.system.gear?.group ?? "")); }
/** Lista para a aba de combate; null = a arma não usa munição. Uma única opção com estoque já vale como escolhida. */
export function ammoOptions(actor: ActorLike, weapon: ItemLike): { kind: AmmoKind; options: AmmoOption[]; chosenId: string; empty: boolean } | null {
  const kind = ammoKindOf(weapon.name); if (!kind) return null;
  const list = candidates(actor, kind), saved = String(weapon.getFlag(NS, FLAG) ?? ""), withStock = list.filter(i => ammoQty(i.system.quantity) > 0);
  const chosenId = list.some(i => i.id === saved) ? saved : withStock.length === 1 ? withStock[0]!.id : "";
  return { kind, options: list.map(i => ({ id: i.id, name: i.name, qty: ammoQty(i.system.quantity), selected: i.id === chosenId })), chosenId, empty: withStock.length === 0 };
}
/** A munição escolhida e com estoque; null = não pode atirar (o motivo vai no aviso do chamador). */
export function readyAmmo(actor: ActorLike, weapon: ItemLike): { item: ItemLike } | { reason: "none" | "empty" } | null {
  const o = ammoOptions(actor, weapon); if (!o) return null;
  const item = o.chosenId ? actor.items.get(o.chosenId) : undefined;
  if (!item) return { reason: o.empty ? "empty" : "none" };
  return ammoQty(item.system.quantity) < 1 ? { reason: "empty" } : { item };
}
export const chooseAmmo = (weapon: ItemLike, ammoId: string): Promise<unknown> => weapon.setFlag(NS, FLAG, ammoId);
/** Gasta `n` munições (nunca abaixo de zero). */
export async function consumeAmmo(item: ItemLike, n: number): Promise<number> {
  const have = ammoQty(item.system.quantity), used = Math.min(have, Math.max(0, Math.trunc(n))); if (used > 0) await item.update({ "system.quantity": have - used });
  return used;
}

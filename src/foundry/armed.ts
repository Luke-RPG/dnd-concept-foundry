/**
 * ADR-070 — munição e coberturas «armadas»: o item usado deixa regras de arma extras guardadas na ficha (flag `armed`), somadas aos próximos
 * ataques. Munição fica armada e gasta 1 unidade por ataque; cobertura vale por N ataques e/ou por tempo. Não importa o combat-runtime (evita ciclo).
 */
import { mergeRules } from "../engine/items/automation.js";
import { rulesFromText } from "../engine/items/spec.js";
import type { ItemRules } from "../engine/combat/item-rules.js";

const NS = "dnd-concept", KEY = "armed";
export interface Armed { readonly id: string; readonly itemId: string; readonly name: string; readonly rules: string; readonly left: number | null; readonly endsAt: number | null; readonly ammo: boolean; readonly spent: boolean }
interface ActorLike { id: string; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown>; items: { get(id: string): { id: string; system: Record<string, any>; update(d: Record<string, unknown>): Promise<unknown> } | undefined } }
const worldNow = () => (game as unknown as { time: { worldTime: number } }).time.worldTime;

export function armedOf(actorIn: unknown): Armed[] {
  const a = actorIn as Partial<ActorLike>; if (typeof a.getFlag !== "function") return [];
  const raw = a.getFlag(NS, KEY); if (!Array.isArray(raw)) return [];
  return raw.filter((e): e is Armed => typeof e === "object" && e !== null && typeof (e as Armed).itemId === "string" && typeof (e as Armed).rules === "string" && !!rulesFromText((e as Armed).rules)).slice(0, 8);
}
export const saveArmed = async (actorIn: unknown, list: readonly Armed[]): Promise<void> => { const a = actorIn as ActorLike; if (list.length) await a.setFlag(NS, KEY, list); else await a.unsetFlag(NS, KEY); };

/** Regras da arma + as armadas. `attack` limpa as esgotadas/expiradas antes; `damage` ainda inclui a que acabou de gastar o último ataque. */
export async function weaponRulesWithArmed(actorIn: unknown, base: ItemRules | undefined, stage: "attack" | "damage"): Promise<ItemRules | undefined> {
  const actor = actorIn as ActorLike, all = armedOf(actor); if (!all.length) return base;
  const t = worldNow();
  const live = all.filter(e => (e.endsAt === null || e.endsAt > t) && (stage === "damage" || !e.spent) && (!e.ammo || stage === "damage" || Number(actor.items.get(e.itemId)?.system.quantity ?? 0) >= 1));
  if (stage === "attack" && live.length !== all.length) await saveArmed(actor, live);
  const extras = live.map(e => rulesFromText(e.rules)).filter((r): r is ItemRules => r !== null);
  const m = mergeRules(base, extras);
  if (m.dropped) ui.notifications?.warn(game.i18n.localize("DNDCONCEPT.ItemUse.ArmedDropped"));
  return m.rules;
}
/** Depois de rolar `n` ataques: gasta munição (1 por ataque) e ataques das coberturas; marca como esgotadas. */
export async function spendArmed(actorIn: unknown, n: number): Promise<void> {
  const actor = actorIn as ActorLike, all = armedOf(actor); if (!all.length || n < 1) return;
  const next: Armed[] = [];
  for (const e of all) {
    if (e.ammo) { const it = actor.items.get(e.itemId), q = Math.max(0, Number(it?.system.quantity ?? 0) - n); if (it) await it.update({ "system.quantity": q }); next.push({ ...e, spent: q < 1 }); }
    else if (e.left !== null) { const left = e.left - n; next.push({ ...e, left: Math.max(0, left), spent: left < 1 }); }
    else next.push(e);
  }
  await saveArmed(actor, next);
}

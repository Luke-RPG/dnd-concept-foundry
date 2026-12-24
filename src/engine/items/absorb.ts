/**
 * Reservas de absorção de dano de itens (Amuleto da Proteção Corporal, Capa da Absorção Elemental, Escaravelho de Proteção…).
 * Os USOS do item são os pontos da reserva: cada ponto de dano cortado gasta 1 uso. Puro, sem Foundry.
 */
import { itemAuto } from "./automation.js";
import { usesState, type UsesCtx } from "./uses.js";

export interface AbsorbItem { readonly id: string; readonly name: string; readonly system: { readonly usesSpent?: number; readonly autoId?: string; readonly auto?: string; readonly description?: string; readonly effects?: string }; readonly flags?: Readonly<Record<string, unknown>> }
export interface AbsorbPoolView { readonly id: string; readonly pool: number; readonly types: readonly string[]; readonly sources: readonly string[]; readonly heal: boolean }
/** Reservas com saldo > 0 dos itens da ficha. «elemento» vira o elemento escolhido na ficha do item; sem escolha, a reserva fica desligada. */
export function absorbPoolsOf(items: readonly AbsorbItem[], ctx: UsesCtx): AbsorbPoolView[] {
  const out: AbsorbPoolView[] = [];
  for (const it of items) {
    const a = itemAuto(it as never); const ab = a?.use?.absorb; if (!a || !ab || !a.uses) continue;
    const st = usesState(a.uses, Number(it.system.usesSpent ?? 0), ctx); if (st.left === null || st.left <= 0) continue;
    const cid = ((it.flags?.["dnd-concept"] as { choice?: { id?: string } } | undefined)?.choice?.id) ?? "";
    const types = ab.types.flatMap(t => t === "elemento" ? (cid ? [cid] : []) : [t]);
    if (!types.length && !(ab.sources ?? []).length) continue;
    out.push({ id: it.id, pool: st.left, types, sources: [...(ab.sources ?? [])], heal: ab.heal === true });
  }
  return out;
}
/** Quanto cada item gastou (para gravar) e quanto vira cura. */
export function settleAbsorb(pools: readonly AbsorbPoolView[], absorbed: Readonly<Record<string, number>>): { spend: Record<string, number>; heal: number } {
  const spend: Record<string, number> = {}; let heal = 0;
  for (const p of pools) { const n = absorbed[p.id] ?? 0; if (n > 0) { spend[p.id] = n; if (p.heal) heal += n; } }
  return { spend, heal };
}

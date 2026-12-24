/** Espaços de talento do ator (por nível e por tipo) — liga o motor puro (engine/progression/talent-slots) à ficha. */
import { effectiveBonuses } from "../engine/progression/subtypes.js";
import { assignFeats, featKindOfGroup, freeByKind, talentSlotsUpTo, type FeatKind, type SlotState } from "../engine/progression/talent-slots.js";

interface SlotItem { id: string; system: { category: string; raceData?: { talentBonus: number }; featData?: { group?: string } }; flags?: Record<string, { grant?: { by?: string } } | undefined> }
interface SlotActor { items: { contents: SlotItem[] }; system: { identity?: { level?: number | null } } }
export interface FeatSlotInfo { readonly states: SlotState[]; readonly free: Record<FeatKind, number>; readonly extra: string[] }

/** null = sem nível válido (1–20): nada a restringir. Talento vindo de concessão da raça/classe não ocupa espaço. */
export function featSlotsOf(actorIn: unknown): FeatSlotInfo | null {
  const actor = actorIn as SlotActor, level = actor.system.identity?.level;
  if (typeof level !== "number" || !Number.isSafeInteger(level) || level < 1 || level > 20) return null;
  const feats = actor.items.contents.filter(i => i.system.category === "feat" && !i.flags?.["dnd-concept"]?.grant?.by).map(i => ({ id: i.id, kind: featKindOfGroup(i.system.featData?.group) }));
  const { states, extra } = assignFeats(talentSlotsUpTo(level, effectiveBonuses(actor.items.contents as never).total.talentBonus), feats);
  return { states, free: freeByKind(states), extra };
}
/** Tipos de talento ainda permitidos (com espaço livre). `slotKind` = espaço escolhido na ficha («choice» aceita talento comum). */
export function allowedFeatKinds(info: FeatSlotInfo, slotKind?: string): FeatKind[] {
  if (slotKind) return slotKind === "racial" ? ["racial"] : slotKind === "class" ? ["class"] : ["general"];
  return (["general", "racial", "class"] as const).filter(k => info.free[k] > 0);
}
export const featKindOf = (group: string | undefined | null): FeatKind => featKindOfGroup(group);

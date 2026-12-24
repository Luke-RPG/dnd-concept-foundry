/**
 * Espaços de talento por nível (tabela de nível, R95 p.15): cada nível dá UM tipo — talento, talento racial, talento de classe ou «ponto de atributo ou talento».
 * Puro, sem Foundry. Um talento ocupa um espaço do seu tipo; talentos comuns (gerais, de combate, de perícia, metamágicos…) podem ocupar também um espaço de «atributo ou talento».
 */
import { GENERAL_LEVEL_TABLE, CLASS_LEVELS } from "./class-table.js";

export type SlotKind = "general" | "racial" | "class" | "choice";
export interface TalentSlot { readonly level: number; readonly kind: SlotKind; /** vem do bônus de talento da raça (1º nível) */ readonly fromRace: boolean }
export type FeatKind = "general" | "racial" | "class";

/** Tipo do talento pelo grupo (featData.group): racial e de classe têm espaços próprios; o resto é talento comum. */
export const featKindOfGroup = (group: string | undefined | null): FeatKind => group === "racial" ? "racial" : group === "class" ? "class" : "general";

export function talentSlotsUpTo(level: number, raceBonus = 0): TalentSlot[] {
  const out: TalentSlot[] = [];
  for (let i = 0; i < Math.max(0, Math.trunc(raceBonus)); i++) out.push({ level: 1, kind: "general", fromRace: true });
  for (let n = 1; n <= Math.min(Math.max(0, Math.trunc(level)), CLASS_LEVELS); n++) {
    const g = GENERAL_LEVEL_TABLE[n - 1]!;
    if (g.talent) out.push({ level: n, kind: "general", fromRace: false });
    if (g.racialTalent) out.push({ level: n, kind: "racial", fromRace: false });
    if (g.classTalent) out.push({ level: n, kind: "class", fromRace: false });
    if (g.attributeOrTalent) out.push({ level: n, kind: "choice", fromRace: false });
  }
  return out;
}

export interface SlotState { readonly slot: TalentSlot; /** id do talento que ocupa o espaço (ou null = livre) */ readonly featId: string | null }
/** Distribui os talentos já escolhidos pelos espaços: primeiro o espaço do próprio tipo; talento comum que sobra ocupa um espaço de «atributo ou talento». O que não couber vai em `extra`. */
export function assignFeats(slots: readonly TalentSlot[], feats: readonly { readonly id: string; readonly kind: FeatKind }[]): { states: SlotState[]; extra: string[] } {
  const owner: (string | null)[] = slots.map(() => null), extra: string[] = [];
  const place = (f: { id: string; kind: FeatKind }, kinds: readonly SlotKind[]): boolean => { for (const k of kinds) { const i = slots.findIndex((s, j) => s.kind === k && owner[j] === null); if (i >= 0) { owner[i] = f.id; return true; } } return false; };
  for (const f of feats) if (!place(f, [f.kind])) if (!(f.kind === "general" && place(f, ["choice"]))) extra.push(f.id);
  return { states: slots.map((slot, i) => ({ slot, featId: owner[i]! })), extra };
}
/** Tipos de talento que ainda cabem (há espaço livre), com a quantidade. */
export function freeByKind(states: readonly SlotState[]): Record<FeatKind, number> {
  const free = (k: SlotKind) => states.filter(s => s.slot.kind === k && s.featId === null).length;
  return { general: free("general") + free("choice"), racial: free("racial"), class: free("class") };
}

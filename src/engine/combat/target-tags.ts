/**
 * Etiquetas de alvo derivadas da ficha (além das digitadas): «armadura-metal» / «escudo-metal» quando veste armadura ou escudo com o campo «Possui metal»
 * (ou, por compatibilidade, a etiqueta «metal»). A marca é DADO do item (tabela do Livro do Jogador, p.277+), não palavra do nome. Puro.
 */
import { normalizeTag } from "./item-rules.js";
import { isPassiveActive } from "../modifiers/from-items.js";
import { subtypeTags } from "../progression/subtypes.js";

export const METAL_ARMOR_TAG = "armadura-metal", METAL_SHIELD_TAG = "escudo-metal";
interface ItemLike { readonly name?: string; readonly system: { readonly category?: string; readonly tags?: string; readonly passive?: unknown; readonly gear?: { readonly kind?: string; readonly metal?: boolean } } }
export function derivedTargetTags(items: readonly ItemLike[]): string[] {
  const out: string[] = subtypeTags(items.filter(i => i.system.category === "subtype" && i.name).map(i => i.name!));   // ADR-076: subtipos viram etiquetas (ex.: morto-vivo)
  for (const i of items) {
    const s = i.system; if (s.gear?.kind !== "armor" && s.gear?.kind !== "shield") continue;
    if (!isPassiveActive({ category: s.category as never, passive: s.passive as never })) continue;
    if (s.gear?.metal === true || (s.tags ?? "").split(/[,;]+/).map(normalizeTag).includes("metal")) { const tag = s.gear.kind === "armor" ? METAL_ARMOR_TAG : METAL_SHIELD_TAG; if (!out.includes(tag)) out.push(tag); }
  }
  return out;
}

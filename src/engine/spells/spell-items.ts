/**
 * Pergaminho e varinha criados a partir de uma magia (decisão de Lucas, 19/12/2026). Preços e peso: tabela "Bens e Serviços" do Jogador R95 p.280 (lida da imagem; conferir na importação).
 * Pergaminho de 0º a 9º círculo; varinha de 0º a 4º círculo, sempre com 40 cargas. Só criação do item: usar o item é automação posterior.
 */
export const SCROLL_PRICE_GP: readonly number[] = [12, 25, 150, 375, 700, 1250, 1800, 2500, 3200, 4000];
export const WAND_PRICE_GP: readonly number[] = [625, 1000, 1750, 2500, 3250];
export const WAND_CHARGES = 40;
export const SCROLL_WEIGHT_KG = 0.25;
/** Varinha: 0,5 kg (decisão de Lucas, 19/12/2026; Itens Mágicos R09 diz 0,5 kg e o Jogador R95 diz 0,25 kg). */
export const WAND_WEIGHT_KG = 0.5;
export type SpellItemKind = "scroll" | "wand";
export interface SpellItemPlan { ok: true; priceGp: number; charges: number | null; weight: number } 
export interface SpellItemRefusal { ok: false; reason: "circle" | "noWand" }
export function planSpellItem(kind: SpellItemKind, circle: number): SpellItemPlan | SpellItemRefusal {
  if (!Number.isSafeInteger(circle) || circle < 0 || circle > 9) return { ok: false, reason: "circle" };
  if (kind === "scroll") return { ok: true, priceGp: SCROLL_PRICE_GP[circle]!, charges: null, weight: SCROLL_WEIGHT_KG };
  if (circle > 4) return { ok: false, reason: "noWand" };
  return { ok: true, priceGp: WAND_PRICE_GP[circle]!, charges: WAND_CHARGES, weight: WAND_WEIGHT_KG };
}

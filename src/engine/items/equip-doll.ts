/**
 * Boneco de equipamentos (pedido de Lucas, 23/12/2026): quais espaços do corpo têm item equipado. Puro, só exibição e regra de «quantos cabem por espaço».
 * Espaços = os do campo «Slot» do item (BODY_SLOTS): cabeça, face, pescoço, ombros, corpo, antebraço, pulso, mão, dedos (2), cintura, pés, vestimenta, bijuterias (3).
 * Armadura sem espaço escolhido conta como «corpo».
 */
export interface DollItem { readonly id: string; readonly name: string; readonly img: string; readonly equipped: boolean; readonly bodySlot: string; readonly gearKind: string; readonly usesText: string; readonly usesEmpty: boolean; readonly hasUses: boolean }
/** Posição do quadradinho (badge) e do ponto no corpo, em % do quadro do boneco; linha liga os dois. Corpo da imagem: x 28–72 %, y 8–92 % (coordenadas da imagem; convertidas para o quadro). */
export interface DollSpot { readonly key: string; readonly slot: string; readonly n: number; readonly x: number; readonly y: number; readonly ax: number | null; readonly ay: number | null; readonly side: "left" | "right"; readonly icon: string }
/** A imagem (manequim) é desenhada com 92 % da altura do quadro, centralizada: x do quadro = 50 + (x da imagem − 50) × este fator; y do quadro = 4 + y da imagem × 0,92. */
export const IMG_TO_FRAME_X = 1.3346;
const sp = (key: string, slot: string, n: number, side: "left" | "right", y: number, ax: number | null, ay: number | null, icon: string, x?: number): DollSpot =>
  ({ key, slot, n, side, y, x: x ?? (side === "left" ? 7 : 93), ax: ax === null ? null : Math.round((50 + (ax - 50) * IMG_TO_FRAME_X) * 10) / 10, ay: ay === null ? null : Math.round((4 + ay * 0.92) * 10) / 10, icon });
export const DOLL_SPOTS: readonly DollSpot[] = Object.freeze([
  sp("head", "head", 0, "left", 10, 50, 10.5, "crown"), sp("face", "face", 0, "right", 14, 50, 15, "mask"),
  sp("neck", "neck", 0, "left", 20, 50, 19.7, "gem"), sp("shoulders", "shoulders", 0, "right", 25, 62, 25.3, "user-shield"),
  sp("body", "body", 0, "left", 30, 45.8, 29.4, "shirt"), sp("waist", "waist", 0, "right", 36, 50, 39.1, "ellipsis"),
  sp("wrists", "wrists", 0, "left", 44, 33.2, 48.4, "ring"), sp("forearm", "forearm", 0, "right", 43, 66.3, 38.4, "hand"),
  sp("hands", "hands", 0, "right", 50, 65, 51, "mitten"), sp("fingers1", "fingers", 0, "left", 56, 35.6, 54.9, "ring"),
  sp("fingers2", "fingers", 1, "right", 57, 63.6, 55.4, "ring"), sp("garment", "garment", 0, "left", 67, 43, 50, "vest"),
  sp("feet", "feet", 0, "left", 88, 39, 87, "shoe-prints"),
  sp("trinket1", "trinket", 0, "left", 96.5, null, null, "star", 30), sp("trinket2", "trinket", 1, "left", 96.5, null, null, "star", 50), sp("trinket3", "trinket", 2, "left", 96.5, null, null, "star", 70)
]);
/** Quantos itens equipados cabem em cada espaço. */
export const slotCapacity = (slot: string): number => (slot === "fingers" ? 2 : slot === "trinket" ? 3 : 1);
/** Espaço de um item (ou "" se não ocupa espaço do corpo). */
/** 1.1.0 (pedido de Lucas): todo escudo, mágico ou não, ocupa o antebraço ao ser equipado, mesmo que o item traga outro espaço. */
export const slotOf = (i: { readonly bodySlot: string; readonly gearKind: string }): string => i.gearKind === "shield" ? "forearm" : i.bodySlot || (i.gearKind === "armor" ? "body" : "");
export interface DollSlotView { readonly spot: DollSpot; readonly item: DollItem | null }
export function dollOf(items: readonly DollItem[]): { slots: DollSlotView[]; filled: number; total: number; overflow: DollItem[] } {
  const used = new Map<string, number>(), overflow: DollItem[] = [];
  const placed = new Map<string, DollItem>();
  for (const i of items) {
    if (!i.equipped) continue; const s = slotOf(i); if (!s) continue;
    const n = used.get(s) ?? 0; if (n >= slotCapacity(s)) { overflow.push(i); continue; }
    used.set(s, n + 1); placed.set(`${s}:${n}`, i);
  }
  const slots = DOLL_SPOTS.map(spot => ({ spot, item: placed.get(`${spot.slot}:${spot.n}`) ?? null }));
  return { slots, filled: slots.filter(s => s.item).length, total: slots.length, overflow };
}
/** Itens equipados no mesmo espaço que `item`, na ordem em que aparecem (para desequipar o excedente ao equipar mais um). */
export function crowdedBy(item: { readonly id: string; readonly bodySlot: string; readonly gearKind: string }, equipped: readonly { readonly id: string; readonly bodySlot: string; readonly gearKind: string }[]): string[] {
  const s = slotOf(item); if (!s) return [];
  const same = equipped.filter(o => o.id !== item.id && slotOf(o) === s), room = slotCapacity(s) - 1;   // sobra lugar para o novo
  return same.slice(0, Math.max(0, same.length - room)).map(o => o.id);
}

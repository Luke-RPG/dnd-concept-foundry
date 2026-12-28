/**
 * 28/12/2026 — «enviar para a HUD»: cada habilidade, talento, magia e item tem um liga/desliga (flag `hud` no item) que diz se aparece na
 * HUD do personagem. Sem escolha feita vale o padrão de antes (o que dá para usar/atacar/conjurar aparece; passivas e itens comuns não).
 */
import { itemAuto } from "../engine/items/automation.js";
import { usesFor } from "./item-use.js";
const NS = "dnd-concept";
export interface HudListable { id: string; name?: string; system: { category: string; weapon?: { enabled?: boolean } }; getFlag(s: string, k: string): unknown }
/** O que aparecia na HUD antes da escolha manual. */
export function hudDefault(i: HudListable, uses: ReadonlyMap<string, unknown>): boolean {
  const c = i.system.category; if (c === "spell") return true;
  const au = itemAuto(i as never), usable = !!(au?.use || au?.uses || uses.get(i.id));
  return c === "equipment" ? !!i.system.weapon?.enabled || usable : usable;
}
export const hudShown = (i: HudListable, uses: ReadonlyMap<string, unknown>): boolean => { const f = i.getFlag(NS, "hud"); return typeof f === "boolean" ? f : hudDefault(i, uses); };
export const hudUsable = (i: HudListable, uses: ReadonlyMap<string, unknown>): boolean => { const au = itemAuto(i as never); return !!(au?.use || au?.uses || uses.get(i.id)); };
/** Categorias que ganham o botão (classe/raça/subtipo etc. não). */
export const HUD_BUTTON_CATEGORIES: readonly string[] = ["equipment", "spell", "feature", "feat"];
export { usesFor };
/** Liga/desliga a marca do item; devolve o novo valor. */
export async function toggleHudFlag(actor: unknown, itemId: string): Promise<boolean | null> {
  const a = actor as { items: { get(id: string): (HudListable & { setFlag(s: string, k: string, v: unknown): Promise<unknown> }) | undefined } }, it = a.items.get(itemId); if (!it) return null;
  const next = !hudShown(it, usesFor(actor) as ReadonlyMap<string, unknown>); await it.setFlag(NS, "hud", next); return next;
}
/** Põe o botão «enviar para a HUD» em cada linha das abas Inventário, Habilidades e Magias (à direita de Usar/Ativar/Conjurar, à esquerda de «enviar ao chat»). */
export function injectHudButtons(root: HTMLElement, actor: unknown): void {
  const a = actor as { items: { get(id: string): HudListable | undefined } }, us = usesFor(actor) as ReadonlyMap<string, unknown>;
  const send = game.i18n.localize("DNDCONCEPT.Hud.Send"), on = game.i18n.localize("DNDCONCEPT.Hud.SendOn");
  for (const chat of root.querySelectorAll<HTMLButtonElement>('section.tab[data-tab="inventory"] button[data-action="itemToChat"], section.tab[data-tab="features"] button[data-action="itemToChat"], section.tab[data-tab="spells"] button[data-action="itemToChat"]')) {
    const id = chat.dataset.itemId ?? "", it = a.items.get(id); if (!it || !HUD_BUTTON_CATEGORIES.includes(it.system.category) || chat.previousElementSibling?.matches('[data-action="toggleHud"]')) continue;
    const shown = hudShown(it, us), b = document.createElement("button");
    b.type = "button"; b.dataset.action = "toggleHud"; b.dataset.itemId = id; b.className = "concept-hud-btn" + (shown ? " is-on" : ""); b.setAttribute("aria-pressed", String(shown));
    b.setAttribute("aria-label", shown ? on : send); b.dataset.tooltip = shown ? on : send; b.innerHTML = '<i class="fa-solid fa-table-cells-large" aria-hidden="true"></i>';
    chat.before(b);
  }
}

/**
 * Recipientes no inventário (ADR-078): guardar/tirar itens da Mochila Extra-planar. A marca é uma flag no item guardado
 * (`flags.dnd-concept.container` = id do recipiente); sem mudar o modelo do item e sem apagar nada ao tirar.
 */
import { CONTAINER_FLAG, containerCapacity, contentsKg, fits } from "../engine/inventory/container.js";

const NS = "dnd-concept";
interface ItemDoc { id: string; name: string; system: { category?: string; quantity: number | null; weight: number | null; tags?: string }; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown> }
interface ActorDoc { id: string; isOwner: boolean; items: { contents: ItemDoc[]; get(id: string): ItemDoc | undefined }; createEmbeddedDocuments(t: string, d: Record<string, unknown>[]): Promise<ItemDoc[]> }
const T = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Container." + k, d) : game.i18n.localize("DNDCONCEPT.Container." + k);
const notify = (kind: "info" | "warn", m: string): void => { (ui.notifications as unknown as Record<string, (m: string) => void>)[kind]!(m); };

export const containerIdOf = (i: ItemDoc): string => String(i.getFlag(NS, CONTAINER_FLAG) ?? "");
/** Recipientes da ficha (itens com capacidade). */
export const containersOf = (a: ActorDoc): { item: ItemDoc; capacity: number }[] => a.items.contents.flatMap(i => { const c = containerCapacity(i); return c === null ? [] : [{ item: i, capacity: c }]; });
export const contentsOf = (a: ActorDoc, containerId: string): ItemDoc[] => a.items.contents.filter(i => containerIdOf(i) === containerId);

export async function stowItem(actor: ActorDoc, itemId: string, containerId: string): Promise<boolean> {
  if (!actor.isOwner) { notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission")); return false; }
  const item = actor.items.get(itemId), box = actor.items.get(containerId); if (!item || !box || item.id === box.id) return false;
  const cap = containerCapacity(box); if (cap === null) { notify("warn", T("NotContainer", { name: box.name })); return false; }
  if (item.system.category !== "equipment") { notify("warn", T("OnlyEquipment")); return false; }
  if (containerCapacity(item) !== null) { notify("warn", T("NoNesting", { name: item.name })); return false; }
  const add = contentsKg([{ quantity: item.system.quantity, weight: item.system.weight }]), now = contentsKg(contentsOf(actor, box.id).filter(i => i.id !== item.id).map(i => i.system));
  if (!fits(cap, now, add)) { notify("warn", T("Full", { name: box.name, cap })); return false; }
  await item.setFlag(NS, CONTAINER_FLAG, box.id);
  if ((item.system as unknown as { passive?: { active?: string } }).passive?.active === "on") await (item as unknown as { update(d: object): Promise<unknown> }).update({ "system.passive.active": "off" });   // 1.1.0: dentro da mochila o item nunca fica equipado
  notify("info", T("Stowed", { item: item.name, box: box.name })); return true;
}
export async function unstowItem(actor: ActorDoc, itemId: string): Promise<void> {
  if (!actor.isOwner) return notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  const item = actor.items.get(itemId); if (item) await item.unsetFlag(NS, CONTAINER_FLAG);
}
/** Botão «Guardar»: com um só recipiente guarda direto; com vários, pergunta qual. */
export async function stowPick(actor: ActorDoc, itemId: string): Promise<void> {
  const boxes = containersOf(actor); if (!boxes.length) return notify("warn", T("None"));
  let id = boxes[0]!.item.id;
  if (boxes.length > 1) {
    const f = await foundry.applications.api.DialogV2.input({ window: { title: T("Pick") }, modal: true, rejectClose: false, ok: { label: T("Stow") }, content: `<div class="form-group"><select name="box">${boxes.map(b => `<option value="${b.item.id}">${b.item.name.replace(/</g, "&lt;")} (${b.capacity} kg)</option>`).join("")}</select></div>` }) as Record<string, string> | null;
    if (!f) return; id = f["box"] ?? id;
  }
  await stowItem(actor, itemId, id);
}

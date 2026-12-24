/**
 * 0.77.0 — arrastar item da ficha (ou da HUD) para a barra de macros: cria um macro de script que faz o mesmo que o botão do item
 * (atacar, conjurar, usar/ativar) e, se o item não tem nada para ativar, manda a descrição para o chat. O macro só guarda o UUID do item.
 * Reaproveita o macro já criado para o mesmo item. Só adaptador.
 */
import { castSpell } from "./spell-runtime.js";
import { startWeaponAttack, type RuntimeActor } from "./combat-runtime.js";
import { preparedGroups, preparesSpells } from "./spell-prep.js";
import { useItem, usesFor } from "./item-use.js";
import { itemAuto } from "../engine/items/automation.js";
import { lacksProficiency, warnNoProficiency } from "./proficiency.js";
import { imagemDoItem } from "./icon-frame.js";
import { sendItemToChat } from "./item-chat.js";

const NS = "dnd-concept";
interface MItem { id: string; name: string; img?: string; uuid: string; documentName: string; parent: MActor | null; system: { category: string; weapon?: { enabled?: boolean } } }
interface MActor { id: string; isOwner: boolean; items: { contents: MItem[] } }
const warn = (k: string, d?: Record<string, unknown>): void => void ui.notifications.warn(d ? game.i18n.format(k, d as never) : game.i18n.localize(k));
const fromUuid = (u: string): Promise<unknown> => (foundry.utils as unknown as { fromUuid(u: string): Promise<unknown> }).fromUuid(u);

/** O que o macro executa. */
export async function runItem(uuid: string): Promise<void> {
  const item = await fromUuid(uuid) as MItem | null;
  if (!item || item.documentName !== "Item" || !item.parent) return warn("DNDCONCEPT.ItemMacro.Missing");
  const actor = item.parent;
  if (!actor.isOwner) return warn("DNDCONCEPT.ItemMacro.NotOwner");
  const cat = item.system.category;
  if (cat === "spell") {
    let entry = "";
    if (preparesSpells(actor as never)) { const p = preparedGroups(actor as never).flatMap(g => g.items).find(x => x.id === item.id && !x.used); if (!p) return warn("DNDCONCEPT.ItemMacro.NotPrepared", { name: item.name }); entry = p.entryId; }
    return castSpell(actor as never, item.id, entry);
  }
  if (cat === "equipment" && item.system.weapon?.enabled) {
    if (lacksProficiency(item as never, actor.items.contents as never)) warnNoProficiency(item as never);
    return startWeaponAttack(actor as unknown as RuntimeActor, item.id);
  }
  const au = itemAuto(item as never);
  if (au?.use || au?.uses || usesFor(actor as never).get(item.id)) return useItem(actor, item.id);
  return sendItemToChat(item);
}

/** Cria (ou reaproveita) o macro do item e põe no espaço da barra. */
export async function itemMacroFromDrop(data: { uuid: string }, slot: number): Promise<void> {
  const item = await fromUuid(data.uuid) as MItem | null;
  if (!item || item.documentName !== "Item" || !item.parent) return warn("DNDCONCEPT.ItemMacro.Missing");
  const macros = (game as unknown as { macros: { contents: { id: string; isOwner: boolean; getFlag(s: string, k: string): unknown }[] } }).macros;
  let macro = macros.contents.find(m => m.isOwner && m.getFlag(NS, "itemUuid") === data.uuid) as unknown;
  if (!macro) {
    const ico = imagemDoItem(item as never), img = (ico.src || item.img || "icons/svg/dice-target.svg").replace(/^\//, "");
    try {
      macro = await (foundry.documents as unknown as { Macro: { create(d: object): Promise<unknown> } }).Macro.create({
        name: item.name, type: "script", img, command: `// D&D Concept — usa «${item.name.replace(/[\r\n]/g, " ")}» (ataca, conjura, ativa ou mostra a descrição no chat).\nawait game.system.api.runItem(${JSON.stringify(data.uuid)});`,
        flags: { [NS]: { itemUuid: data.uuid } } });
    } catch { return warn("DNDCONCEPT.ItemMacro.NoPermission"); }
  }
  await (game.user as unknown as { assignHotbarMacro(m: unknown, s: number): Promise<unknown> }).assignHotbarMacro(macro, slot);
  ui.notifications.info(game.i18n.format("DNDCONCEPT.ItemMacro.Done", { name: item.name, slot }));
}

export function activateItemMacros(): void {
  Hooks.once("ready", () => { const sys = (game as unknown as { system: { api?: Record<string, unknown> } }).system; sys.api = { ...(sys.api ?? {}), runItem }; });
  Hooks.on("hotbarDrop", ((_bar: unknown, data: { type?: string; uuid?: string }, slot: number) => {
    if (data?.type !== "Item" || !data.uuid) return;
    void itemMacroFromDrop(data as { uuid: string }, slot).catch(e => ui.notifications.error(String((e as Error)?.message ?? e)));
    return false;
  }) as never);
}

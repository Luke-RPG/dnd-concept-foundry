/** Cardápio de uma habilidade (Petiscos, Cocção do Cozinheiro): o jogador escolhe o prato e o tempero da ficha ajusta o efeito. */
import type { MenuOption, UseFx } from "../data/item-automation.js";
import { slugOf } from "../engine/items/automation.js";

const NS = "dnd-concept";
type ItemLike = { name: string; getFlag(s: string, k: string): unknown };
const esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Sabor escolhido na habilidade «Tempero» da ficha (ou null). */
export function flavorOf(items: readonly ItemLike[]): string | null {
  const it = items.find(i => slugOf(i.name).startsWith("tempero")); const id = (it?.getFlag(NS, "choice") as { id?: string } | undefined)?.id;
  return id && ["salgado", "doce", "amargo", "azedo", "umami"].includes(id) ? id : null;
}
/** Prato + tempero → regra de uso final (sem o cardápio). */
export function mergeDish(base: UseFx, opt: MenuOption, flavor: string | null): UseFx {
  const { menu: _m, ...b } = base; void _m; let u: UseFx = { ...b, ...opt.u };
  const f = flavor ? opt.f?.[flavor] : undefined; if (!f) return u;
  const { sec, ...fr } = f;
  u = { ...u, ...(fr.heal ? { heal: fr.heal } : {}), ...(fr.temp !== undefined ? { temp: fr.temp } : {}), ...(fr.stamina !== undefined ? { stamina: fr.stamina } : {}) };
  const lines = [u.fx?.lines, fr.fx?.lines].filter(Boolean).join("\n"), secs = sec ?? fr.fx?.seconds ?? u.fx?.seconds ?? 60;
  if (lines) u = { ...u, fx: { lines, seconds: secs } };
  const note = [u.note, fr.note].filter(Boolean).join(" "); if (note) u = { ...u, note };
  return u;
}
export async function pickDish(actorItems: readonly ItemLike[], menu: readonly MenuOption[], base: UseFx, title: string): Promise<UseFx | null> {
  const flavor = flavorOf(actorItems), groups = [...new Set(menu.map(m => m.g ?? ""))];
  const opts = groups.map(g => { const list = menu.map((m, i) => ({ m, i })).filter(x => (x.m.g ?? "") === g).map(x => `<option value="${x.i}">${esc(x.m.n)}</option>`).join(""); return g ? `<optgroup label="${esc(g)}">${list}</optgroup>` : list; }).join("");
  const form = await foundry.applications.api.DialogV2.input({ window: { title }, modal: true, rejectClose: false, ok: { label: "OK" },
    content: `<div class="form-group"><label>${game.i18n.localize("DNDCONCEPT.ItemUse.DishWhich")}${flavor ? ` (${esc(flavor)})` : ""}</label><select name="dish">${opts}</select></div>` }) as { dish?: string } | null;
  const pick = form?.dish === undefined ? undefined : menu[Number(form.dish)]; return pick ? mergeDish(base, pick, flavor) : null;
}

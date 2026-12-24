/**
 * ADR-070 — adaptador das auras: lê os tokens da cena, mede a distância e guarda (só em memória, neste cliente) o que cada ficha recebe.
 * Nada é gravado e nada é enviado a outros clientes (ADR-041): cada cliente chega ao mesmo resultado com os mesmos dados.
 */
import { auraFor, type AuraEmitter, type AuraPoint } from "../engine/effects/aura.js";
import type { SourcedEffect } from "../engine/effects/item-effects.js";
import { setAuraIn } from "../models/aura-registry.js";

interface TokenDoc { id: string; x: number; y: number; _source?: { x: number; y: number }; width: number; height: number; disposition: number; actor?: ActorLike | null }
interface ActorLike { uuid: string; getFlag?(s: string, k: string): unknown; name?: string; system: { auraSources?: readonly SourcedEffect[] }; reset?(): void; sheet?: { rendered?: boolean; render(o?: unknown): unknown } }
interface Grid { size: number; measurePath(p: { x: number; y: number }[]): { distance: number } }
type Cv = { scene?: { tokens: { contents: TokenDoc[] } } | null; grid?: Grid };

export const ownerOf = (a: ActorLike): string | null => { const v = a.getFlag?.("dnd-concept", "owner"); return typeof v === "string" && v ? v : null; };
let timer: ReturnType<typeof setTimeout> | null = null;
/** Reaplica a ficha de cada criatura cuja aura recebida mudou (inclusive as que saíram da cena). */
function refresh(keys: Iterable<string>): void {
  for (const k of keys) { const a = (globalThis as unknown as { fromUuidSync?(u: string): ActorLike | null }).fromUuidSync?.(k); if (!a) continue; a.reset?.(); if (a.sheet?.rendered) void a.sheet.render(); }
}
export function recomputeAuras(): void {
  const cv = (globalThis as unknown as { canvas?: Cv }).canvas; if (!cv?.scene || !cv.grid) { refresh(setAuraIn(new Map())); return; }
  const grid = cv.grid, toks = cv.scene.tokens.contents.filter(t => t.actor);
  const pt = (t: TokenDoc): AuraPoint => ({ key: t.actor!.uuid, disposition: t.disposition, x: (t._source?.x ?? t.x) + (t.width * grid.size) / 2, y: (t._source?.y ?? t.y) + (t.height * grid.size) / 2, ...(ownerOf(t.actor!) ? { owner: ownerOf(t.actor!)! } : {}) });
  const emitters: AuraEmitter[] = toks.filter(t => (t.actor!.system.auraSources?.length ?? 0) > 0).map(t => ({ ...pt(t), effects: t.actor!.system.auraSources! }));
  const got = auraFor(toks.map(pt), emitters, (a, b) => grid.measurePath([{ x: a.x, y: a.y }, { x: b.x, y: b.y }]).distance);
  const changed = new Set(setAuraIn(got));
  refresh(changed);
}
const later = (): void => { if (timer) clearTimeout(timer); timer = setTimeout(recomputeAuras, 150); };

/** Janela para ligar esta criatura a um dono (companheiro, invocação, montaria): os efeitos «companheiros:» do dono passam a valer nela. */
export async function chooseOwner(actor: ActorLike & { setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown> }): Promise<void> {
  const list = (globalThis as unknown as { game: { actors: { contents: { uuid: string; name: string; type: string }[] } } }).game.actors.contents.filter(a => a.uuid !== actor.uuid && a.type === "character");
  const cur = ownerOf(actor), esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const form = await foundry.applications.api.DialogV2.input({ window: { title: game.i18n.localize("DNDCONCEPT.Owner.Title") }, modal: true, rejectClose: false, ok: { label: game.i18n.localize("DNDCONCEPT.Choice.Confirm") },
    content: `<p>${esc(game.i18n.localize("DNDCONCEPT.Owner.Help"))}</p><select name="owner"><option value="">${esc(game.i18n.localize("DNDCONCEPT.Owner.None"))}</option>${list.map(a => `<option value="${esc(a.uuid)}" ${a.uuid === cur ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select>` }) as { owner?: string } | null;
  if (!form) return;
  if (form.owner) await actor.setFlag("dnd-concept", "owner", form.owner); else await actor.unsetFlag("dnd-concept", "owner");
  recomputeAuras();
}

export function activateAuras(): void {
  for (const h of ["canvasReady", "createToken", "deleteToken", "updateToken", "createItem", "updateItem", "deleteItem", "updateActor"]) Hooks.on(h, later);
}

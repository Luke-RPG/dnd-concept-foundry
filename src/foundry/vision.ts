/**
 * Visão da ficha → token (pedido de Lucas, 21/12/2026, ADR-080). Sempre que os sentidos do personagem mudam (campo da ficha, raça, talento, item,
 * magia de visão verdadeira) ou um token novo é criado, o token passa a usar o alcance e o modo de visão da ficha (`engine/vision`).
 * Só quem fez a alteração sincroniza; sem diferença, não escreve nada. O Mestre pode forçar em todas as cenas pelo painel «Ferramentas do Mestre».
 */
import { seesColorInDark, visionChange, visionPlan, type SenseLike } from "../engine/vision/vision.js";
import { statesOf } from "../engine/spells/fx-lines.js";
import { fxTextOf } from "./combat-port.js";

type TokDoc = { id: string; actorLink?: boolean; sight?: { enabled?: boolean; range?: number | null; visionMode?: string }; detectionModes?: Record<string, { enabled?: boolean; range?: number | null } | undefined>; update(d: Record<string, unknown>): Promise<unknown>; parent?: unknown };
type VActor = { id: string; name: string; isOwner: boolean; type: string; getActiveTokens?(): { document: TokDoc }[]; prototypeToken?: TokDoc; update(d: Record<string, unknown>): Promise<unknown>; system?: { identity?: { race?: string }; traitInputs?: { sources?: { origin?: { kind?: string; name?: string } }[] }; traits?: { senses?: { sense: { id: string }; distance: number | null }[] } } };

export function planOf(actor: VActor): ReturnType<typeof visionPlan> {
  const senses: SenseLike[] = (actor.system?.traits?.senses ?? []).map(s => ({ id: s.sense.id, distance: s.distance }));
  const races = [actor.system?.identity?.race ?? "", ...(actor.system?.traitInputs?.sources ?? []).map(x => x.origin?.kind === "race" ? x.origin.name ?? "" : "")];
  return visionPlan(senses, statesOf(fxTextOf(actor as never)).includes("visao-verdadeira"), races.some(seesColorInDark));
}
/** Aplica a visão da ficha aos tokens do ator e ao token-modelo. Devolve quantos documentos mudaram. */
export async function syncVision(actor: VActor): Promise<number> {
  if (!actor.isOwner || (actor.type !== "character" && actor.type !== "creature")) return 0;
  const plan = planOf(actor); let n = 0;
  for (const t of actor.getActiveTokens?.() ?? []) { const ch = visionChange(t.document, plan); if (ch) { await t.document.update(ch); n++; } }
  const proto = actor.prototypeToken; const ch = proto ? visionChange(proto, plan, "prototypeToken.") : null;
  if (ch) { await actor.update(ch); n++; }
  return n;
}
/** Todos os atores do mundo que o usuário pode editar (usado pelo painel do Mestre) e todos os tokens de todas as cenas, inclusive sem ator vinculado. */
export async function syncAllVision(): Promise<number> {
  let n = 0;
  for (const a of game.actors.contents as unknown as VActor[]) n += await syncVision(a).catch(e => { console.error("dnd-concept visão", e); return 0; });
  for (const sc of game.scenes.contents as unknown as { tokens: { contents: (TokDoc & { actor?: VActor | null; actorLink?: boolean })[] } }[]) {
    for (const t of sc.tokens.contents) { if (t.actorLink || !t.actor || (t.actor.type !== "character" && t.actor.type !== "creature")) continue; const ch = visionChange(t, planOf(t.actor)); if (ch) { await t.update(ch); n++; } }
  }
  return n;
}
export function activateVision(): void {
  const mine = (userId: string): boolean => userId === game.user.id;
  const run = (actor: VActor | null | undefined, delay = 0): void => { if (actor) setTimeout(() => void syncVision(actor).catch(e => console.error("dnd-concept visão", e)), delay); };
  Hooks.on("updateActor", ((actor: VActor, change: { system?: Record<string, unknown>; flags?: Record<string, Record<string, unknown>> }, _o: unknown, userId: string) => {
    if (!mine(userId)) return;
    const fx = change.flags?.["dnd-concept"]; if ((change.system && ("senses" in change.system || "traitInputs" in change.system || "identity" in change.system)) || (fx && ("spellFx" in fx || "-=spellFx" in fx))) run(actor);
  }) as never);
  const onItem = ((item: { parent?: (VActor & { documentName?: string }) | null; system?: { category?: string } }, _a: unknown, _b: unknown, c?: string) => {
    const userId = typeof _b === "string" ? _b : c ?? ""; if (!mine(userId) || item.parent?.documentName !== "Actor") return; run(item.parent, 80);
  }) as never;
  Hooks.on("createItem", onItem); Hooks.on("deleteItem", onItem); Hooks.on("updateItem", onItem);
  Hooks.on("createToken", ((tok: TokDoc & { actor?: VActor | null }, _o: unknown, userId: string) => {
    if (!mine(userId) || !tok.actor) return; const ch = visionChange(tok, planOf(tok.actor)); if (ch) void tok.update(ch).catch(e => console.error("dnd-concept visão", e));
  }) as never);
}

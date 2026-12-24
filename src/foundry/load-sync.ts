/**
 * Carga (Livro do Jogador p.375, pedido de Lucas 23/12/2026): a ficha liga/desliga sozinha «Carga Média» e «Carga Pesada» conforme o peso carregado
 * e a Força, no mesmo molde dos ferimentos (foundry/vitals.ts). As penalidades vêm das regras das condições (ataque, iniciativa, Reflexo, perde Destreza na CA,
 * sem ação de rodada completa, deslocamento). Só quem fez a alteração sincroniza; idempotente (sem diferença, não escreve nada).
 * Não automatizado: o ponto de exaustão por hora com carga pesada (lembrete na condição).
 */
import { activeConditionNames, setCondition } from "./conditions.js";
import { carriedWeight, loadLimits, loadState, type LoadState } from "../engine/inventory/load.js";
import { CONTAINER_FLAG, containerCapacity } from "../engine/inventory/container.js";

export const LOAD_CONDITIONS = ["Carga Média", "Carga Pesada"] as const;
const NS = "dnd-concept";
type LDoc = { id: string; name: string; isOwner: boolean; items: { contents: { id: string; name: string; system: { category?: string; quantity: number | null; weight: number | null; tags?: string }; getFlag(s: string, k: string): unknown }[] }; system: { coins?: { cp: number; sp: number; gp: number; pp: number }; derived?: { abilities?: { str?: { score?: number | null } } } } };
const busy = new Set<string>(), again = new Set<string>();

/** Peso carregado e estado de carga de um ator (mesma conta da aba Inventário: o que está guardado num recipiente não soma). */
export function loadOf(actor: LDoc): { kg: number; state: LoadState; unknownItems: number; limits: ReturnType<typeof loadLimits> } {
  const eq = actor.items.contents.filter(i => i.system.category === "equipment");
  const caps = new Set(eq.filter(i => containerCapacity(i as never) !== null).map(i => i.id));
  const top = eq.filter(i => { const cid = String(i.getFlag(NS, CONTAINER_FLAG) ?? ""); return !(cid && cid !== i.id && caps.has(cid)); });
  const carried = carriedWeight(top.map(i => ({ quantity: i.system.quantity, weight: i.system.weight })), actor.system.coins ?? { cp: 0, sp: 0, gp: 0, pp: 0 });
  const limits = loadLimits(actor.system.derived?.abilities?.str?.score ?? null);
  return { kg: carried.kg, state: loadState(carried.kg, limits), unknownItems: carried.unknownItems, limits };
}
const WANT: Readonly<Record<LoadState, string | null>> = { light: null, unknown: null, medium: "Carga Média", heavy: "Carga Pesada" };

export async function syncLoad(actor: LDoc): Promise<void> {
  if (!actor.isOwner) return; if (busy.has(actor.id)) { again.add(actor.id); return; } busy.add(actor.id);
  try {
    const info = loadOf(actor); if (info.state === "unknown") return;   // sem Força válida não mexe em nada
    const want = WANT[info.state], active = activeConditionNames(actor as never);
    let changed = false;
    for (const n of LOAD_CONDITIONS) if (n !== want && active.includes(n)) { await setCondition(actor as never, n, false, "Carga"); changed = true; }
    if (want && !active.includes(want)) { await setCondition(actor as never, want, true, "Carga"); changed = true; }
    if (changed && want) await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({
      content: `<p>${foundry.utils.escapeHTML(game.i18n.format("DNDCONCEPT.Load.Changed", { name: actor.name, state: want, kg: String(Math.round(info.kg * 10) / 10) }))}</p>`,
      whisper: game.users.contents.filter(u => u.isGM || (actor as unknown as { testUserPermission(u: unknown, l: string): boolean }).testUserPermission(u, "OWNER")).map(u => u.id) });
  } finally { busy.delete(actor.id); if (again.delete(actor.id)) void syncLoad(actor).catch(e => console.error("dnd-concept carga", e)); }
}
export function activateLoad(): void {
  const run = (actor: LDoc | null | undefined, userId: string): void => { if (actor && userId === game.user.id) void syncLoad(actor).catch(e => console.error("dnd-concept carga", e)); };
  Hooks.on("updateActor", ((actor: LDoc, change: { system?: unknown }, _o: unknown, userId: string) => { if (change.system) run(actor, userId); }) as never);
  const onItem = ((item: { parent?: LDoc & { documentName?: string } | null }, _o: unknown, userId: string) => { if (item.parent?.documentName === "Actor") run(item.parent, userId); }) as never;
  Hooks.on("createItem", onItem); Hooks.on("deleteItem", onItem);
  Hooks.on("updateItem", ((item: { parent?: LDoc & { documentName?: string } | null }, _c: unknown, _o: unknown, userId: string) => { if (item.parent?.documentName === "Actor") run(item.parent, userId); }) as never);
}

/**
 * Armas naturais (garras, presas, chifres): quem recebe uma habilidade com a linha «natural …» ganha na ficha uma arma «<habilidade> (natural)»
 * (equipamento de arma, marcado em flags). Perder a habilidade remove a arma. Só o dono da ficha cria/remove (sem sockets). Idempotente.
 */
import { itemAuto } from "../engine/items/automation.js";
import { naturalOf } from "../engine/items/natural.js";
import { NS } from "./combat-runtime.js";

type Doc = { id: string; name: string; type?: string; parent?: ActorDoc | null; system: Record<string, unknown> & { category?: string }; getFlag(s: string, k: string): unknown };
type ActorDoc = { isOwner: boolean; items: { contents: Doc[] }; createEmbeddedDocuments(t: string, d: object[]): Promise<unknown>; deleteEmbeddedDocuments(t: string, ids: string[]): Promise<unknown> };
const me = (): string => (game.user as unknown as { id: string }).id;
const from = (i: Doc): string | undefined => i.getFlag(NS, "naturalFrom") as string | undefined;

const chain = new WeakMap<object, Promise<unknown>>();   // uma sincronização por vez em cada ficha (várias habilidades chegam juntas)
export function syncNatural(actor: ActorDoc): Promise<void> {
  const run = (chain.get(actor) ?? Promise.resolve()).catch(() => undefined).then(() => syncNow(actor)); chain.set(actor, run); return run;
}
async function syncNow(actor: ActorDoc): Promise<void> {
  if (!actor.isOwner) return;
  const feats = actor.items.contents.filter(i => i.system.category === "feature" || i.system.category === "feat");
  const wanted = new Map(feats.map(f => [f.id, naturalOf(itemAuto(f as never)?.effects ?? "")] as const).filter((e): e is [string, NonNullable<ReturnType<typeof naturalOf>>] => e[1] !== null));
  const mine = actor.items.contents.filter(i => from(i) !== undefined), have = new Set(mine.map(from));
  const drop = mine.filter(i => !wanted.has(from(i)!)).map(i => i.id); if (drop.length) await actor.deleteEmbeddedDocuments("Item", drop);
  const docs = feats.filter(f => wanted.has(f.id) && !have.has(f.id)).map(f => { const n = wanted.get(f.id)!; return {
    name: `${f.name} (natural)`, type: "basic", flags: { [NS]: { naturalFrom: f.id } },
    system: { category: "equipment", description: "", gear: { kind: "weapon", weaponClass: "simple", handed: "one", group: "Arma natural" }, weapon: { enabled: true, count: n.count, sides: n.sides, damageType: n.type, damageCategory: "physical", flat: 0, attackAbility: "str", damageAbility: "str", attackBonus: 0, critMin: n.critMin, critMultiplier: n.critMultiplier } } }; });
  if (docs.length) await actor.createEmbeddedDocuments("Item", docs);
}
export function activateNaturalWeapons(): void {
  const on = (item: unknown, userId?: string): void => { const d = item as Doc; if (userId !== undefined && userId !== me()) return; if (d.parent) void syncNatural(d.parent).catch(e => console.error("dnd-concept natural", e)); };
  Hooks.on("createItem", (...a: unknown[]) => on(a[0], a[2] as string));
  Hooks.on("deleteItem", (...a: unknown[]) => on(a[0], a[2] as string));
  Hooks.once("ready", () => { for (const a of (game as unknown as { actors: { contents: ActorDoc[] } }).actors.contents) void syncNatural(a).catch(e => console.error("dnd-concept natural", e)); });
}

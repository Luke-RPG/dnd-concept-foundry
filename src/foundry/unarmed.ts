/**
 * Golpe desarmado (decisão de Lucas, 21/12/2026): toda ficha de personagem ganha a arma «Golpe Desarmado» (1d6 + Força, concussivo, não letal).
 * Soqueiras na ficha acrescentam dano fixo (e o tipo) a ela. Só o dono da ficha cria/atualiza (sem sockets). Idempotente.
 * Também calcula se a ficha «ameaça» (pode dar ataque de oportunidade): ver engine/combat/unarmed.ts.
 */
import { UNARMED_NAME, unarmedFrom, threatOf, type Threat } from "../engine/combat/unarmed.js";
import { NS } from "./combat-runtime.js";

type Doc = { id: string; name: string; system: Record<string, any> & { category?: string }; getFlag(s: string, k: string): unknown; update(d: object): Promise<unknown> };
type ActorDoc = { isOwner: boolean; type: string; items: { contents: Doc[] }; createEmbeddedDocuments(t: string, d: object[]): Promise<unknown> };
const me = (): string => (game.user as unknown as { id: string }).id;
const isUnarmed = (i: Doc): boolean => i.getFlag(NS, "unarmed") === true;
const isKnuckle = (i: Doc): boolean => i.system.category === "equipment" && /^soqueira\b/i.test(i.name);
const slug = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function threatOfActor(actor: ActorDoc): Threat {
  const items = actor.items.contents;
  const weapons = items.filter(i => i.system.category === "equipment" && i.system.weapon?.enabled && !isKnuckle(i)).map(i => ({ name: i.name, rangeText: String(i.system.gear?.rangeText ?? ""), natural: i.getFlag(NS, "naturalFrom") !== undefined, unarmed: isUnarmed(i) }));
  const unarmedThreatens = items.some(i => (i.system.category === "class" && slug(i.name) === "monge") || ((i.system.category === "feat" || i.system.category === "feature") && /^golpe desarmado\b/.test(slug(i.name))));
  return threatOf({ weapons, unarmedThreatens });
}

const chain = new WeakMap<object, Promise<unknown>>();
export function syncUnarmed(actor: ActorDoc): Promise<void> {
  const run = (chain.get(actor) ?? Promise.resolve()).catch(() => undefined).then(() => syncNow(actor)); chain.set(actor, run); return run;
}
async function syncNow(actor: ActorDoc): Promise<void> {
  if (!actor.isOwner || actor.type !== "character") return;
  const u = unarmedFrom(actor.items.contents.filter(isKnuckle).map(k => ({ flat: Number(k.system.weapon?.flat ?? 0), damageType: String(k.system.weapon?.damageType ?? "") })));
  const have = actor.items.contents.find(isUnarmed);
  const weapon = { enabled: true, count: u.count, sides: u.sides, damageType: u.damageType, damageCategory: "physical", flat: u.flat, attackAbility: "str", damageAbility: "str", attackBonus: 0, critMin: 20, critMultiplier: 2 };
  if (!have) { await actor.createEmbeddedDocuments("Item", [{ name: UNARMED_NAME, type: "basic", flags: { [NS]: { unarmed: true } }, system: { category: "equipment", description: "<p>Soco e chute: 1d6 + Força, dano concussivo não letal. Gera ataque de oportunidade em quem o usa (exceto Monge ou com o talento Golpe Desarmado); sem outra arma na mão, quem só tem golpe desarmado não ameaça.</p>", gear: { kind: "weapon", weaponClass: "simple", handed: "one", group: "Golpe desarmado" }, weapon } }]); return; }
  const w = have.system.weapon ?? {};
  if (w.flat !== u.flat || w.damageType !== u.damageType || !w.enabled) await have.update({ "system.weapon.flat": u.flat, "system.weapon.damageType": u.damageType, "system.weapon.enabled": true });
}
export function activateUnarmed(): void {
  const on = (item: unknown, userId?: string): void => { const d = item as { parent?: ActorDoc | null }; if (userId !== undefined && userId !== me()) return; if (d.parent) void syncUnarmed(d.parent).catch(e => console.error("dnd-concept desarmado", e)); };
  Hooks.on("createItem", (...a: unknown[]) => on(a[0], a[2] as string));
  Hooks.on("deleteItem", (...a: unknown[]) => on(a[0], a[2] as string));
  Hooks.on("createActor", (...a: unknown[]) => { const d = a[0] as ActorDoc; if ((a[2] as string) === me()) void syncUnarmed(d).catch(e => console.error("dnd-concept desarmado", e)); });
  Hooks.once("ready", () => { for (const a of (game as unknown as { actors: { contents: ActorDoc[] } }).actors.contents) void syncUnarmed(a).catch(e => console.error("dnd-concept desarmado", e)); });
}

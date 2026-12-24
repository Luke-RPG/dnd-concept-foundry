/**
 * Habilidades concedidas por raça e classe (ADR-054). Ao colocar uma raça/classe numa ficha, e a cada nível novo, o dono da ficha recebe
 * cópias das habilidades listadas em `system.grants` da raça/classe, uma única vez cada (marca em flags). Remover a raça/classe remove as cópias.
 * Quem faz é só o usuário que mudou a ficha (sem sockets, sem elevar permissão). Habilidades que o dono apagou à mão não voltam sozinhas,
 * a menos que a raça/classe seja colocada de novo.
 */
import { grantsToRemove, grantsUpTo, parseGrants } from "../engine/progression/grants.js";
import { findFeature } from "./feature-lookup.js";

const NS = "dnd-concept";
type ItemDoc = { id: string; name: string; parent?: ActorDoc | null; system: { category: string; grants?: string; profile?: { subtype?: string; size?: string } }; toObject(): Record<string, unknown>; getFlag(s: string, k: string): unknown };
type ActorDoc = { id: string; type: string; isOwner: boolean; system: { identity: { level: number | null; subtype?: string; size?: string } }; update(d: Record<string, unknown>): Promise<unknown>; items: { contents: ItemDoc[]; filter(fn: (i: ItemDoc) => boolean): ItemDoc[] }; createEmbeddedDocuments(kind: string, data: Record<string, unknown>[]): Promise<unknown>; deleteEmbeddedDocuments(kind: string, ids: string[]): Promise<unknown> };
const me = (): string => (game.user as unknown as { id: string }).id;
const isSource = (i: ItemDoc): boolean => i.system.category === "class" || i.system.category === "race";
const grantFlag = (i: ItemDoc): { by: string; id: string } | undefined => i.getFlag(NS, "grant") as { by: string; id: string } | undefined;

/** Tira da ficha as habilidades concedidas por `source` que não valem mais no nível `level` (nível baixou). Devolve quantas removeu. */
export async function revokeFeatures(actor: ActorDoc, source: ItemDoc, level: number | null): Promise<number> {
  if (!actor.isOwner) return 0; const { grants } = parseGrants(source.system.grants ?? "");
  const mine = actor.items.contents.filter(i => grantFlag(i)?.by === source.id); const drop = new Set(grantsToRemove(grants, level, mine.map(i => grantFlag(i)!.id)));
  const ids = mine.filter(i => drop.has(grantFlag(i)!.id)).map(i => i.id); if (ids.length) await actor.deleteEmbeddedDocuments("Item", ids); return ids.length;
}

/** Dá ao personagem as habilidades que a raça/classe `source` concede até o nível `level` e que ele ainda não tem. Devolve quantas criou. */
export async function grantFeatures(actor: ActorDoc, source: ItemDoc, level: number | null): Promise<number> {
  const { grants } = parseGrants(source.system.grants ?? ""); if (!grants.length || !actor.isOwner) return 0;
  const have = new Set(actor.items.contents.map(grantFlag).filter(Boolean).filter(f => f!.by === source.id).map(f => f!.id));
  const docs: Record<string, unknown>[] = [];
  for (const g of grantsUpTo(grants, level)) {
    if (have.has(g.id)) continue; const template = findFeature(g.id) as unknown as ItemDoc | undefined; if (!template) continue;
    const data = template.toObject(); delete data["_id"]; delete data["folder"]; delete data["sort"]; delete data["ownership"];
    data["flags"] = { [NS]: { grant: { by: source.id, id: g.id, level: g.level } } }; docs.push(data);
  }
  if (docs.length) await actor.createEmbeddedDocuments("Item", docs);
  return docs.length;
}

export function activateGrants(): void {
  Hooks.on("preCreateActor", (...args: unknown[]) => {   // personagem novo nasce no nível 1
    const [actor, data] = args as [{ type: string; updateSource(d: Record<string, unknown>): void }, { system?: { identity?: { level?: number | null } } }];
    if (actor.type === "character" && (data.system?.identity?.level === undefined || data.system.identity.level === null)) actor.updateSource({ "system.identity.level": 1 });
  });
  Hooks.on("createItem", (...args: unknown[]) => {
    const [item, , userId] = args as [ItemDoc, unknown, string]; const actor = item.parent; if (userId !== me() || !actor || !isSource(item) || grantFlag(item)) return;
    const sub = item.system.category === "race" ? item.system.profile?.subtype?.trim() ?? "" : "", size = item.system.category === "race" ? item.system.profile?.size?.trim() ?? "" : "";
    // o tamanho da raça vira o tamanho da ficha (a ficha ainda deixa o dono trocar à mão; Forma Selvagem/magias mudam só o efetivo)
    const upd: Record<string, unknown> = { ...(sub ? { "system.identity.subtype": sub } : {}), ...(size && size !== actor.system.identity.size ? { "system.identity.size": size } : {}) };
    if (Object.keys(upd).length && actor.isOwner) void actor.update(upd).catch(e => ui.notifications.error(e instanceof Error ? e.message : String(e)));
    void grantFeatures(actor, item, actor.system.identity.level).then(n => { if (n) (ui.notifications as unknown as { info(m: string): void }).info(game.i18n.format("DNDCONCEPT.Grants.Added", { n, name: item.name })); }).catch(e => ui.notifications.error(e instanceof Error ? e.message : String(e)));
  });
  Hooks.on("updateActor", (...args: unknown[]) => {
    const [actor, changes, , userId] = args as [ActorDoc, Record<string, unknown>, unknown, string]; if (userId !== me()) return;
    const next = (changes["system"] as { identity?: { level?: unknown } } | undefined)?.identity?.level; if (typeof next !== "number") return;
    for (const src of actor.items.contents.filter(isSource)) void revokeFeatures(actor, src, next).then(() => grantFeatures(actor, src, next)).catch(e => ui.notifications.error(e instanceof Error ? e.message : String(e)));
  });
  Hooks.on("deleteItem", (...args: unknown[]) => {
    const [item, , userId] = args as [ItemDoc, unknown, string]; const actor = item.parent; if (userId !== me() || !actor || !isSource(item) || grantFlag(item) || !actor.isOwner) return;
    const sub = item.system.category === "race" ? item.system.profile?.subtype?.trim() ?? "" : "", size = item.system.category === "race" ? item.system.profile?.size?.trim() ?? "" : "";
    const undo: Record<string, unknown> = { ...(sub && actor.system.identity.subtype === sub ? { "system.identity.subtype": "" } : {}), ...(size && actor.system.identity.size === size ? { "system.identity.size": "medium" } : {}) };
    if (Object.keys(undo).length) void actor.update(undo).catch(() => undefined);
    const ids = actor.items.contents.filter(i => grantFlag(i)?.by === item.id).map(i => i.id);
    if (ids.length) void actor.deleteEmbeddedDocuments("Item", ids).catch(e => ui.notifications.error(e instanceof Error ? e.message : String(e)));
  });
}

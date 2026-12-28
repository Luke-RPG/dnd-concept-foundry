/**
 * Condições no lugar dos «efeitos de status» do Foundry (pedido de Lucas, 21/12/2026).
 * Fonte da verdade = a lista `spellFx` da ficha (a mesma das magias e da tabela de condições, ADR-069); o ícone do token é só um espelho
 * (um ActiveEffect sem alterações, com `statuses`), criado/removido por `reconcile`. Clicar no HUD liga/desliga a condição na lista.
 * Ícones próprios virão depois: hoje todas usam o ícone genérico `CONDITION_ICON`.
 */
import { conditionList, conditionOf } from "../engine/items/automation.js";
import { normalizeTag } from "../engine/combat/item-rules.js";
import { addFx, normalizeFx } from "../engine/spells/spell-fx.js";
import { implied } from "../engine/conditions/condition-rules.js";

/** ActiveEffect.showIcon = ALWAYS (2). Sem isto o efeito nasce «CONDITIONAL» e o Foundry só mostra o ícone no token se houver duração: as condições nunca apareciam no token (nem no halo). */
const SHOW_ICON_ALWAYS = 2;
const NS = "dnd-concept", CONDITION_ICON = "icons/svg/aura.svg";
/** Ícones por condição (caminho). Vazio = genérico. Lucas troca aqui quando os ícones existirem. */
export const CONDITION_ICONS: Readonly<Record<string, string>> = {};
/** 0.76.1: o ícone de cada condição vem do desenho do sistema (placa, com a imagem pronta quando existe); quem sabe resolver (icon-frame) se registra aqui. */
let resolverIcone: (nome: string) => string | null = () => null;
export function setConditionIconResolver(f: (nome: string) => string | null): void { resolverIcone = f; }
const iconeDe = (slug: string, nome: string): string => CONDITION_ICONS[slug] ?? resolverIcone(nome) ?? CONDITION_ICON;
type Doc = { id: string; name: string; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown>; isOwner?: boolean; effects: { contents: EffDoc[] }; createEmbeddedDocuments(t: string, d: object[]): Promise<unknown>; deleteEmbeddedDocuments(t: string, ids: string[]): Promise<unknown> };
type EffDoc = { id: string; img?: string; statuses: Set<string> };
const slugs = (): Map<string, string> => new Map(conditionList().map(c => [normalizeTag(c.name), c.name]));
let NAMES: Map<string, string> | null = null;
const names = (): Map<string, string> => (NAMES ??= slugs());
export const conditionSlug = (name: string): string => normalizeTag(name);

/** Lista do HUD: nossas condições + «dead» (derrotado, usado pelo rastreador de combate). */
export function registerConditionStatuses(): void {
  const keep = (CONFIG.statusEffects as { id: string; name?: string; img?: string }[]).filter(s => s.id === "dead");
  CONFIG.statusEffects = [...keep, ...conditionList().map(c => ({ id: normalizeTag(c.name), name: c.name, img: iconeDe(normalizeTag(c.name), c.name)}))] as never;
}
/** Nomes das condições ativas na ficha (a partir de `spellFx`). */
export function activeConditionNames(actor: { getFlag?(s: string, k: string): unknown; flags?: Record<string, Record<string, unknown> | undefined> }): string[] {
  const all = names(), raw = typeof actor.getFlag === "function" ? actor.getFlag(NS, "spellFx") : actor.flags?.[NS]?.["spellFx"]; return normalizeFx(raw).map(f => f.spell).filter(n => all.has(normalizeTag(n)));
}
const busy = new Set<string>();
/** Espelha a lista de condições no ícone do token (cria os que faltam, apaga os que sobram). */
export async function reconcile(actor: Doc): Promise<void> {
  if (busy.has(actor.id)) return; busy.add(actor.id);
  try {
    const want = new Set(activeConditionNames(actor).map(normalizeTag)), all = names();
    const have = new Map<string, string[]>();
    for (const e of actor.effects.contents) for (const s of e.statuses) if (all.has(s)) have.set(s, [...(have.get(s) ?? []), e.id]);
    const del = [...have.entries()].flatMap(([s, ids]) => want.has(s) ? ids.slice(1) : ids);
    const add = [...want].filter(s => !have.has(s));
    if (del.length) await actor.deleteEmbeddedDocuments("ActiveEffect", del);
    const troca = actor.effects.contents.flatMap(e => { const s = [...e.statuses].find(x => want.has(x) && all.has(x)); return s && (e.img !== iconeDe(s, all.get(s)!) || (e as { showIcon?: number }).showIcon !== SHOW_ICON_ALWAYS) && !del.includes(e.id) ? [{ _id: e.id, img: iconeDe(s, all.get(s)!), showIcon: SHOW_ICON_ALWAYS }] : []; });
    if (troca.length) await (actor as unknown as { updateEmbeddedDocuments(t: string, u: object[]): Promise<unknown> }).updateEmbeddedDocuments("ActiveEffect", troca);
    if (add.length) await actor.createEmbeddedDocuments("ActiveEffect", add.map(s => ({ name: all.get(s)!, img: iconeDe(s, all.get(s)!), statuses: [s], showIcon: SHOW_ICON_ALWAYS, flags: { [NS]: { condition: true } } })));
  } finally { busy.delete(actor.id); }
}
/** Liga/desliga uma condição pela lista da ficha. Ligar um nível (Exausto III, Trauma II…) liga também os anteriores e o que ela traz (ex.: Exausto V traz Enjoado); desligar tira o que veio junto. */
export async function setCondition(actor: Doc, name: string, on: boolean, from = "Condição", seconds: number | null = null): Promise<boolean> {
  const list = normalizeFx(actor.getFlag(NS, "spellFx")), has = list.some(f => f.spell === name);
  if (on === has) return has;
  const via = "Junto com " + name;
  if (!on) { await actor.setFlag(NS, "spellFx", list.filter(f => f.spell !== name && f.casterName !== via)); await reconcile(actor); return false; }
  if (!conditionOf(name)) return false;
  let next = list;
  for (const n of [name, ...implied(name)]) { const fx = conditionOf(n); if (!fx || next.some(f => f.spell === n)) continue; next = addFx(next, { id: foundry.utils.randomID(), spell: n, lines: fx.lines, endsAt: null, casterName: n === name ? from : via, ...(seconds ? { endsAt: (game as unknown as { time: { worldTime: number } }).time.worldTime + seconds } : {}), ...(fx.note ? { note: fx.note } : {}) }); }
  await actor.setFlag(NS, "spellFx", next);
  await reconcile(actor); return true;
}
/** Etiquetas de alvo vindas das condições (`alvo=caido` em regras de arma/magia). */
export const conditionTags = (actor: Parameters<typeof activeConditionNames>[0]): string[] => activeConditionNames(actor).map(normalizeTag);

/** Mestre: atualiza o ícone dos efeitos de condição que já existem nas fichas (depois que o desenho do sistema carrega). */
export function refreshConditionIcons(): void {
  if (!game.user.isGM) return;
  for (const a of (game as unknown as { actors: { contents: Doc[] } }).actors.contents) if (a.effects.contents.some(e => [...e.statuses].some(s => names().has(s)))) void reconcile(a).catch(e => console.error("dnd-concept condições", e));
}
export function activateConditions(): void {
  const proto = (CONFIG.Actor.documentClass as unknown as { prototype: { toggleStatusEffect(id: string, o?: { active?: boolean; overlay?: boolean }): Promise<unknown> } }).prototype;
  const orig = proto.toggleStatusEffect;
  proto.toggleStatusEffect = async function (this: Doc, id: string, o: { active?: boolean; overlay?: boolean } = {}): Promise<unknown> {
    const name = names().get(id); if (!name) return orig.call(this, id, o);
    if (this.isOwner === false) { ui.notifications?.warn(game.i18n.localize("DNDCONCEPT.Combat.NotOwner")); return false; }
    const has = activeConditionNames(this).some(n => normalizeTag(n) === id);
    return setCondition(this, name, o.active ?? !has, game.i18n.localize("DNDCONCEPT.ItemUse.CondFrom"));
  } as never;
  Hooks.on("updateActor", ((actor: Doc, change: { flags?: Record<string, unknown> }, _o: unknown, userId: string) => {
    if (userId !== game.user.id || !change.flags?.[NS]) return;
    const f = change.flags[NS] as Record<string, unknown>; if (!("spellFx" in f || "-=spellFx" in f)) return;
    void reconcile(actor).catch(e => console.error("dnd-concept condições", e));
  }) as never);
}

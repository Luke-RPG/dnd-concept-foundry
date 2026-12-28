/**
 * ADR-065 — "Rolar dado de vida": um botão sob os PV quando falta o dado de algum nível. O resultado vai ao chat com Aceitar/Rerolar;
 * aceito, entra nos PV máximos (concessão de nível). Diminuir o nível apaga os dados dos níveis perdidos. Só adaptador; regras em engine/progression/hit-dice.ts.
 */
import { dropAbove, levelGrant, levelValue, overrideFaces, pendingLevels, raceFaces, type LevelGrant } from "../engine/progression/hit-dice.js";
import { diceCountOf, effectiveBonuses } from "../engine/progression/subtypes.js";
import { sizeRule } from "../engine/rules.js";
import { g, NS, notify, t as tc } from "./combat-runtime.js";
import { resetRestFlags } from "./progression.js";
import { restHealing } from "../engine/hit-points.js";
import { conditionList, slugOf } from "../engine/items/automation.js";
import { restoreUses } from "./item-use.js";
import { SPEND_FX_PREFIX, longRestStamina } from "../engine/combat/stamina-spend.js";
import { activeConditionNames, setCondition } from "./conditions.js";
import { normalizeFx } from "../engine/spells/spell-fx.js";

const FLAG = "hitDie";
const T = (k: string, d?: Record<string, unknown>) => d ? game.i18n.format("DNDCONCEPT.HitDie." + k, d) : game.i18n.localize("DNDCONCEPT.HitDie." + k);
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
interface ItemLike { name: string; system: { category: string; description?: string; effects?: string; passive?: { active?: string }; raceData?: import("../engine/progression/class-table.js").RaceData; profile?: { subtype?: string } } }
interface ActorLike { id: string; name: string; isOwner: boolean; type: string; items: { contents: ItemLike[] }; system: { identity: { level: number | null; size?: string }; hpMode: string; hpGrants: LevelGrant[] }; update(d: Record<string, unknown>): Promise<unknown> }
export interface HitDieInfo { readonly faces: number | null; readonly pending: number[]; readonly mode: string; readonly count: number }
export function hitDieInfo(actor: ActorLike): HitDieInfo {
  const race = actor.items.contents.find(i => i.system.category === "race");
  const over = overrideFaces(actor.items.contents.filter(i => (i.system.category === "feat" || i.system.category === "feature") && i.system.passive?.active !== "off").map(i => i.system.effects ?? ""));
  const faces = over ?? (race ? raceFaces(race.system.description ?? "") : null);
  const count = diceCountOf(effectiveBonuses(actor.items.contents).total) + (sizeRule(actor.system.identity.size ?? "")?.bonusDice ?? 0);   // ADR-076: 1 + bônus «dx» de raça e subtipos; 0.87.9 (D-12, R95 p.14): + dados da categoria de tamanho (Grande +3, Enorme +8, Imenso +24, Colossal +36)
  return { faces, pending: pendingLevels(actor.system.identity.level, actor.system.hpGrants, count), mode: actor.system.hpMode, count };
}
interface Msg { id: string; flags?: Record<string, Record<string, unknown>>; update(d: Record<string, unknown>): Promise<unknown>; author?: { id: string } | null }
type HdState = { actorId: string; actorName: string; level: number; faces: number; count?: number; rolls?: number[]; rolled: number | null; closed: boolean; /** 1.1.0: vários níveis de uma vez (personagem criado direto no nível 10) */ batch?: { level: number; rolls: number[] }[] };
const stateOf = (m: Msg) => m.flags?.[NS]?.[FLAG] as HdState | undefined;
const rollsOf = (s: HdState): number[] => s.rolls ?? (s.rolled === null ? [] : [s.rolled]);
const batchHtml = (s: HdState, accepted: boolean): string => {
  const n = s.count ?? 1, rows = (s.batch ?? []).map(b => ({ level: b.level, value: levelValue(b.level, s.faces, b.rolls, n), rolls: b.rolls })), total = rows.reduce((a, r) => a + r.value, 0);
  const lines = rows.map(r => `<li>${esc(T("BatchLine", { level: r.level, dice: r.level === 1 ? T("FirstLevelShort", { faces: s.faces }) : `[${r.rolls.join(", ")}]`, value: r.value }))}</li>`).join("");
  return `<div class="concept-strike concept-hitdie"><header class="concept-strike-head"><div><strong>${esc(T("BatchTitle", { from: rows[0]?.level ?? 0, to: rows[rows.length - 1]?.level ?? 0 }))}</strong><small>${esc(s.actorName)}</small></div></header><ul>${lines}</ul><p><strong>${esc(T("BatchTotal", { total }))}</strong></p>${accepted ? `<p><strong>${esc(T("AcceptedBatch", { value: total }))}</strong></p>` : s.closed ? "" : `<p class="concept-strike-actions"><button type="button" data-hitdie="accept">${esc(T("Accept"))}</button><button type="button" data-hitdie="reroll">${esc(T("Reroll"))}</button></p>`}</div>`;
};
const cardHtml = (s: HdState, accepted: boolean) => {
  if (s.batch) return batchHtml(s, accepted);
  const n = s.count ?? 1, rolls = rollsOf(s), value = levelValue(s.level, s.faces, rolls, n), total = rolls.reduce((a, r) => a + r, 0);
  const line = (n > 1 ? `${n}d${s.faces}: ` : "") + (s.level === 1 ? T("FirstLevel", { faces: s.faces }) + (n > 1 ? ` ×${n} = ${value}` : "") : (n > 1 ? `[${rolls.join(", ")}] → ${value}` : T("Rolled", { faces: s.faces, rolled: rolls[0] ?? 0, value })) + (total !== value ? " " + T("MinHalf") : ""));
  return `<div class="concept-strike concept-hitdie"><header class="concept-strike-head"><div><strong>${esc(T("Title", { level: s.level }))}</strong><small>${esc(s.actorName)}</small></div></header><p>${esc(line)}</p>${accepted ? `<p><strong>${esc(T("Accepted", { value }))}</strong></p>` : s.closed ? "" : `<p class="concept-strike-actions"><button type="button" data-hitdie="accept">${esc(T("Accept"))}</button>${s.level === 1 ? "" : `<button type="button" data-hitdie="reroll">${esc(T("Reroll"))}</button>`}</p>`}</div>`;
};
async function post(actor: ActorLike, level: number, faces: number, count = 1): Promise<void> {
  let rolls: number[] = [];
  if (level > 1) { const r = new foundry.dice.Roll(`${count}d${faces}`, {}); await r.evaluate(); rolls = (((r as unknown as { terms: { results: { result: number }[] }[] }).terms[0])?.results ?? []).map(x => x.result); }
  const state: HdState = { actorId: actor.id, actorName: actor.name, level, faces, count, rolls, rolled: rolls[0] ?? null, closed: false };
  await g().CONFIG.ChatMessage.documentClass.create({ content: cardHtml(state, false), speaker: foundry.documents.ChatMessage.getSpeaker({ actor: actor as never }), flags: { [NS]: { [FLAG]: state } } });
}
/** Vários níveis de uma vez: um card só, com o total já somado (nível 1 vale o máximo; os outros rolam). */
async function postBatch(actor: ActorLike, levels: number[], faces: number, count: number): Promise<void> {
  const batch: { level: number; rolls: number[] }[] = [];
  for (const lv of levels) { let rolls: number[] = []; if (lv > 1) { const r = new foundry.dice.Roll(`${count}d${faces}`, {}); await r.evaluate(); rolls = (((r as unknown as { terms: { results: { result: number }[] }[] }).terms[0])?.results ?? []).map(x => x.result); } batch.push({ level: lv, rolls }); }
  const state: HdState = { actorId: actor.id, actorName: actor.name, level: levels[0]!, faces, count, rolled: null, closed: false, batch };
  await g().CONFIG.ChatMessage.documentClass.create({ content: cardHtml(state, false), speaker: foundry.documents.ChatMessage.getSpeaker({ actor: actor as never }), flags: { [NS]: { [FLAG]: state } } });
}
/** Botão "Rolar dado de vida": trata o menor nível pendente; com mais de um pendente, pergunta se rola um a um ou todos de uma vez. */
export async function rollHitDie(actor: ActorLike): Promise<void> {
  if (!actor.isOwner) return notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  const info = hitDieInfo(actor); if (info.mode !== "grants") return notify("warn", T("NotGrantsMode"));
  if (info.faces === null) return notify("warn", T("NoRace")); const level = info.pending[0]; if (level === undefined) return notify("info", T("NonePending"));
  if (info.pending.length > 1) {
    const how = await foundry.applications.api.DialogV2.wait({ window: { title: T("HowTitle") }, modal: true, rejectClose: false, content: `<p>${esc(T("HowText", { n: info.pending.length }))}</p>`, buttons: [{ action: "all", label: T("HowAll"), default: true }, { action: "one", label: T("HowOne") }] }) as string | null;
    if (!how) return;
    if (how === "all") return postBatch(actor, info.pending, info.faces, info.count);
  }
  await post(actor, level, info.faces, info.count);
}
async function onClick(m: Msg, what: "accept" | "reroll"): Promise<void> {
  const s = stateOf(m); if (!s || s.closed) return;
  const actor = (game as unknown as { actors: { get(id: string): unknown } }).actors.get(s.actorId) as ActorLike | undefined; if (!actor) return notify("error", tc("DNDCONCEPT.Combat.ActorMissing"));
  if (!actor.isOwner && !game.user?.isGM) return notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  if (what === "reroll") { await m.update({ "flags.dnd-concept.hitDie.closed": true, content: cardHtml({ ...s, closed: true }, false) }); return s.batch ? postBatch(actor, s.batch.map(b => b.level), s.faces, s.count ?? 1) : post(actor, s.level, s.faces, s.count ?? 1); }
  const info = hitDieInfo(actor), want = info.count;
  if (s.batch) {   // aceitar todos os níveis do lote de uma vez
    const still = pendingLevels(actor.system.identity.level, actor.system.hpGrants, want);
    if (!s.batch.every(b => still.includes(b.level)) || (s.count ?? 1) !== want) { await m.update({ "flags.dnd-concept.hitDie.closed": true, content: cardHtml({ ...s, closed: true }, false) }); return notify("warn", T("AlreadyDone")); }
    const grants = s.batch.map(b => levelGrant(foundry.utils.randomID(), b.level, s.faces, b.rolls, T("GrantSource", { level: b.level }), want)), lv = new Set(s.batch.map(b => b.level));
    await actor.update({ "system.hpGrants": [...actor.system.hpGrants.filter(x => !(x.origin === "level" && x.level !== null && lv.has(x.level))), ...grants] });
    await m.update({ "flags.dnd-concept.hitDie.closed": true, content: cardHtml({ ...s, closed: true }, true) });
    return;
  }
  if (!pendingLevels(actor.system.identity.level, actor.system.hpGrants, want).includes(s.level) || (s.count ?? 1) !== want) { await m.update({ "flags.dnd-concept.hitDie.closed": true, content: cardHtml({ ...s, closed: true }, false) }); return notify("warn", T("AlreadyDone")); }
  const grant = levelGrant(foundry.utils.randomID(), s.level, s.faces, rollsOf(s), T("GrantSource", { level: s.level }), want);
  await actor.update({ "system.hpGrants": [...actor.system.hpGrants.filter(x => !(x.origin === "level" && x.level === s.level)), grant] });   // trocar a quantidade de dados refaz o nível
  await m.update({ "flags.dnd-concept.hitDie.closed": true, content: cardHtml({ ...s, closed: true }, true) });
}
export function activateHitDie(): void {
  Hooks.on("renderChatMessageHTML", ((message: Msg, html: HTMLElement) => {
    if (!stateOf(message)) return;
    html.querySelectorAll<HTMLButtonElement>("button[data-hitdie]").forEach(b => b.addEventListener("click", ev => { ev.preventDefault(); b.disabled = true; void onClick(message, b.dataset.hitdie as "accept" | "reroll").catch(e => { b.disabled = false; notify("error", String((e as Error)?.message ?? e)); }); }));
  }) as never);
  // Diminuiu o nível: os dados dos níveis perdidos se vão.
  Hooks.on("preUpdateActor", ((actor: ActorLike, changes: { system?: { identity?: { level?: number | null }; hpGrants?: unknown } }) => {
    const to = changes.system?.identity?.level; if (typeof to !== "number" || changes.system?.hpGrants !== undefined) return;
    const from = actor.system.identity.level; if (from === null || to >= from) return;
    const kept = dropAbove(actor.system.hpGrants, to); if (kept.length !== actor.system.hpGrants.length) { changes.system = changes.system ?? {}; changes.system.hpGrants = kept; }
  }) as never);
}
/** Troca direta do nível pelo selo da ficha. */
export async function editLevel(actor: ActorLike): Promise<void> {
  if (!actor.isOwner) return notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  const cur = actor.system.identity.level;
  const f = await foundry.applications.api.DialogV2.input({ window: { title: game.i18n.localize("DNDCONCEPT.EditLevelTitle") }, modal: true, rejectClose: false, ok: { label: game.i18n.localize("DNDCONCEPT.Save") },
    content: `<div class="form-group"><label>${esc(game.i18n.localize("DNDCONCEPT.Level"))}</label><input type="number" name="level" min="1" max="20" step="1" value="${cur ?? 1}" autofocus></div><p class="concept-note">${esc(game.i18n.localize("DNDCONCEPT.EditLevelHelp"))}</p>` }) as { level: number } | null;
  if (!f) return; const n = Math.trunc(Number(f.level)); if (!Number.isSafeInteger(n) || n < 1 || n > 20) return notify("warn", game.i18n.localize("DNDCONCEPT.ErrorLevel"));
  if (n !== cur) await actor.update({ "system.identity.level": n });
}
/** Descanso longo (0.63.0, pedido de Lucas: o botão faz tudo): espaços de magia, recursos e usos, PV (mod. de Constituição), estamina inteira, status de Forçar, condições «até o descanso completo» e efeitos de estamina gasta. Devolve o resumo. */
export async function longRest(actor: ActorLike & { getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown>; system: ActorLike["system"] & { resources?: { id: string; max: number | null; current: number | null }[] } }, opts: { quiet?: boolean } = {}): Promise<string> {
  if (!actor.isOwner) { notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission")); return ""; }
  await resetRestFlags(actor as never); await restoreUses(actor);
  const res = actor.system.resources ?? [];
  if (res.some(r => r.max !== null && r.current !== r.max)) await actor.update({ "system.resources": res.map(r => ({ ...r, current: r.max ?? r.current })) });
  const hpMax = (actor.system as unknown as { derived?: { hpMax?: { value: number | null } } }).derived?.hpMax?.value, hpNow = (actor.system as unknown as { hp: { current: number | null } }).hp.current;
  // ADR-072 (Lucas, 20/12/2026): o descanso longo recupera só o modificador de Constituição em PV (mín. 1); Hibernar/Descanso de Urso dobram
  const conMod = (actor.system as unknown as { derived?: { abilities?: { con?: { value: number | null } } } }).derived?.abilities?.con?.value ?? 0;
  const slugs = new Set(((actor as unknown as { items?: { contents: { name: string }[] } }).items?.contents ?? []).map(i => slugOf(i.name)));
  const conScore = (actor.system as unknown as { derived?: { abilities?: { con?: { score?: number | null } } } }).derived?.abilities?.con?.score ?? null;
  const heal = typeof hpMax === "number" && typeof hpNow === "number" ? restHealing(conMod, slugs.has("descanso-de-urso"), hpNow, hpMax, slugs.has("hibernar") && typeof conScore === "number" ? conScore : null) : 0;
  if (heal > 0) await actor.update({ "system.hp.current": (hpNow as number) + heal });
  const sys = actor.system as unknown as { stamina?: { current: number | null }; derived?: { staminaMax?: { value: number | null } } };
  const stMax = sys.derived?.staminaMax?.value, stNow = sys.stamina?.current ?? 0; let stGain = 0;
  if (typeof stMax === "number" && stNow < stMax) { stGain = longRestStamina(stNow, stMax) - stNow; await actor.update({ "system.stamina.current": stMax }); }
  const untilRest = new Set(conditionList().filter(c => /até o descanso completo/i.test(c.fx.note ?? "")).map(c => c.name)), cleared: string[] = [];
  for (const n of activeConditionNames(actor as never)) if (untilRest.has(n)) { await setCondition(actor as never, n, false); cleared.push(n); }
  const fx = normalizeFx(actor.getFlag(NS, "spellFx")), keep = fx.filter(f => !f.spell.startsWith(SPEND_FX_PREFIX));
  if (keep.length !== fx.length) await actor.setFlag(NS, "spellFx", keep);
  const text = T("LongRested") + (heal > 0 ? ` (+${heal} PV)` : "") + (stGain > 0 ? ` (+${stGain} ${game.i18n.localize("DNDCONCEPT.Stamina").toLowerCase()})` : "") + (cleared.length ? ` — ${cleared.join(", ")}` : "");
  if (!opts.quiet) notify("info", text);
  return text;
}

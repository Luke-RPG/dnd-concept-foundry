/**
 * HUD do sistema (pedido de Lucas, 22/12/2026; modelo visual: pf2e-hud). Barra fixa embaixo da tela que SUBSTITUI a barra de macros do Foundry:
 * retrato com PV/estamina/CA, atributos e resistências rolláveis, efeitos ativos, botões de Ataques, Magias, Itens, Perícias, Posturas, descanso e ficha,
 * e os 10 atalhos de macro. Jogadores veem o personagem selecionado (ou o deles); o Mestre vê o token em que clicar e, na vez de um inimigo no combate,
 * a HUD troca sozinha para ele. O cadeado fixa o personagem na HUD. A HUD só chama funções que já existem; nenhuma regra é decidida aqui.
 */
import { ABILITIES } from "../data/contracts.js";
import { STANCES } from "../engine/combat/stances.js";
import { activeStances, toggleStance } from "../foundry/stances.js";
import { startWeaponAttack, type RuntimeActor } from "../foundry/combat-runtime.js";
import { castSpell, endSpellEffect } from "../foundry/spell-runtime.js";
import { preparedGroups, preparesSpells } from "../foundry/spell-prep.js";
import { rollActorCheck } from "../foundry/roll-adapter.js";
import { useItem } from "../foundry/item-use.js";
import { longRest } from "../foundry/hit-die.js";
import { openStaminaSpend } from "../foundry/stamina-spend.js";
import { lacksProficiency, warnNoProficiency } from "../foundry/proficiency.js";
import { skillLines } from "../foundry/skill-total.js";
import { skillGroupOf } from "../engine/progression/skills.js";
import { parseEffects } from "../engine/effects/item-effects.js";
import { conditionOf } from "../engine/items/automation.js";
import { openPartySheet } from "./party-sheet.js";
import { imagemDoItem } from "../foundry/icon-frame.js";
import { usesFor } from "../foundry/item-use.js";
import { itemMacroFromDrop } from "../foundry/item-macro.js";
import type { AbilityId } from "../data/contracts.js";
import { hudShown, hudUsable } from "../foundry/hud-list.js";
import { areaSpec, auraAreaOf } from "../engine/effects/aura-preview.js";
import { activateAuraPreview, hideHover, showHover, sharedOn, toggleShared } from "../foundry/aura-preview.js";

const NS = "dnd-concept", SETTING = "hud", ID = "concept-hud";
const esc = (s: string): string => foundry.utils.escapeHTML(String(s));
const T = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Hud." + k, d as never) : game.i18n.localize("DNDCONCEPT.Hud." + k);
const run = (fn: () => Promise<unknown>): void => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))); };

interface HItem { id: string; name: string; img: string; system: { category: string; quantity?: number; weapon?: { enabled?: boolean }; spellData?: { circle?: number; areaShape?: string; areaMeters?: number } }; getFlag(s: string, k: string): unknown }
interface HActor {
  id: string; name: string; img: string; type: string; isOwner: boolean; hasPlayerOwner?: boolean; sheet?: { render(o: object): unknown };
  items: { contents: HItem[]; get(id: string): HItem | undefined };
  system: { auraSources?: readonly { itemId?: string; aura?: { radius: number } }[]; hp?: { current: number | null }; stamina?: { current: number | null }; skills?: { id: string; name: string }[]; spellFx?: { id: string; spell: string; lines?: string; note?: string; casterName?: string }[];
    derived?: Record<string, { value?: number | null } | undefined> & { abilities?: Record<string, { value?: number | null } | undefined>; hpMax?: { value: number | null }; staminaMax?: { value: number | null } } };
}
type Pop = "" | "attacks" | "spells" | "items" | "abilities" | "skills";
let lockedId: string | null = null, currentId: string | null = null, pop: Pop = "", page = 1;
const BASE_WIDTH = 745, RESERVED = 360;
/** Tamanho pedido no ajuste, reduzido (até 1×) só se a janela for estreita demais para a HUD caber de uma linha. */
const scale = (): number => { let want = 1.1; try { const n = Number(game.settings.get(NS, "hudScale")); if (Number.isFinite(n)) want = Math.min(2, Math.max(1, n)); } catch { /* ajuste ainda não registrado */ } return Math.round(Math.min(want, Math.max(1, (window.innerWidth - RESERVED) / BASE_WIDTH)) * 100) / 100; };
const hudOn = (): boolean => { try { return game.settings.get(NS, SETTING) === true; } catch { return false; } };

const actorById = (id: string | null): HActor | null => id ? ((game.actors as unknown as { get(id: string): HActor | undefined }).get(id) ?? null) : null;
const controlledActor = (): HActor | null => {
  const list = (canvas as unknown as { tokens?: { controlled: { actor?: HActor | null }[] } }).tokens?.controlled ?? [];
  return list.map(t => t.actor ?? null).filter((a): a is HActor => !!a).at(-1) ?? null;
};
/** Quem aparece na HUD: o fixado; senão o token selecionado; senão (Mestre) o combatente da vez se não for de jogador; senão o personagem do jogador; senão o último mostrado. */
function resolveActor(): HActor | null {
  const locked = actorById(lockedId); if (locked) return locked;
  const sel = controlledActor(); if (sel && (game.user.isGM || sel.isOwner)) return sel;
  if (game.user.isGM) {
    const c = (game as unknown as { combat?: { started?: boolean; combatant?: { actor?: HActor | null } | null } }).combat;
    const turn = c?.started ? c.combatant?.actor ?? null : null; if (turn && !turn.hasPlayerOwner) return turn;
  }
  const mine = (game.user as unknown as { character?: HActor | null }).character ?? null; if (mine) return mine;
  const own = (game.actors.contents as unknown as HActor[]).find(a => a.isOwner && a.type === "character" && !game.user.isGM);
  return actorById(currentId) ?? own ?? null;
}

const sgn = (n: number | null | undefined): string => typeof n === "number" ? (n >= 0 ? "+" : "−") + Math.abs(n) : "—";
const meter = (cur: number | null | undefined, max: number | null | undefined, cls: string, icon: string): string => {
  const pct = typeof cur === "number" && typeof max === "number" && max > 0 ? Math.max(0, Math.min(100, Math.round(cur / max * 100))) : 0;
  return `<div class="hud-meter ${cls}" title="${cur ?? "—"} / ${max ?? "—"}"><i class="fa-solid ${icon}"></i><div class="hud-mbar"><span style="width:${pct}%"></span><b>${cur ?? "—"}<small> / ${max ?? "—"}</small></b></div></div>`;
};
const btn = (act: string, label: string, icon: string, extra = "", cls = ""): string => `<button type="button" class="hud-btn ${cls}" data-hud="${act}" ${extra} title="${esc(label)}" aria-label="${esc(label)}"><i class="fa-solid ${icon}"></i></button>`;

function popHtml(a: HActor): string {
  if (!pop) return "";
  const row = (act: string, id: string, img: string, name: string, sub = "", extra = ""): string => { const doc = a.items.contents.find(x => x.id === id), ico = doc ? imagemDoItem(doc as never) : { src: img, attrs: "" }; const uuid = (doc as unknown as { uuid?: string } | undefined)?.uuid, ar = doc && act !== "attack" && act !== "skill" ? auraAreaOf(doc, a.system.auraSources ?? []) : null, rad = ar?.meters ?? 0, spec = ar ? areaSpec(ar) : "", on = rad > 0 && sharedOn(a.id, id); const btn = `<button type="button" class="hud-row" data-hud="${act}" data-id="${esc(id)}" ${rad > 0 ? `data-aura="${spec}"` : ""} ${uuid ? `draggable="true" data-drag-uuid="${esc(uuid)}"` : ""} ${extra}><img src="${esc(ico.src || img)}"${ico.attrs} alt=""><span>${esc(name)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</button>`; return rad > 0 ? `<div class="hud-rowwrap"><button type="button" class="hud-aurabtn${on ? " on" : ""}" data-hud="auraShare" data-id="${esc(id)}" data-r="${spec}" aria-pressed="${on}" title="${esc(T("AuraShare", { r: rad }))}" aria-label="${esc(T("AuraShare", { r: rad }))}"><i class="fa-solid fa-bullseye"></i></button>${btn}</div>` : btn; };
  let rows = "";
  const hudUs = usesFor(a as never);   // 28/12: só entra na HUD o que está ligado em «enviar para a HUD» (padrão: o que já aparecia)
  if (pop === "attacks") rows = a.items.contents.filter(i => i.system.category === "equipment" && i.system.weapon?.enabled && hudShown(i as never, hudUs)).map(i => row("attack", i.id, i.img, i.name)).join("");
  else if (pop === "spells") {
    if (preparesSpells(a as never)) rows = preparedGroups(a as never).map(g => `<h4>${esc(T("Circle", { n: g.circle }))} <small>${g.left}/${g.total}</small></h4>` + g.items.filter(i => { const d = a.items.get(i.id); return !d || hudShown(d as never, hudUs); }).map(i => row("cast", i.id, i.img, i.name, i.used ? T("Used") : "", `data-entry="${esc(i.entryId)}" ${i.used ? "disabled" : ""}`)).join("")).join("");
    else { const sp = a.items.contents.filter(i => i.system.category === "spell").sort((x, y) => (x.system.spellData?.circle ?? 0) - (y.system.spellData?.circle ?? 0)); let last = -1; rows = sp.filter(i => hudShown(i as never, hudUs)).map(i => { const c = i.system.spellData?.circle ?? 0, head = c !== last ? `<h4>${esc(T("Circle", { n: c }))}</h4>` : ""; last = c; return head + row("cast", i.id, i.img, i.name, "", `data-entry=""`); }).join(""); }
  } else if (pop === "items" || pop === "abilities") {
    const us = usesFor(a as never);
    const usos = (i: HItem): string => { const u = us.get(i.id); return u ? `${u.left}/${u.max ?? "?"}` : ""; };
    const isItem = (i: HItem): boolean => i.system.category === "equipment", isAbility = (i: HItem): boolean => !["spell", "equipment", "class", "race", "subtype", "background", "language", "deity", "social", "reference"].includes(i.system.category);
    rows = a.items.contents.filter(i => (pop === "items" ? isItem(i) : isAbility(i)) && hudShown(i as never, us)).map(i => row(hudUsable(i as never, us) ? "use" : "info", i.id, i.img, i.name, pop === "items" ? [`×${i.system.quantity ?? 1}`, usos(i)].filter(Boolean).join(" · ") : usos(i))).join("");
  }
  else if (pop === "skills") {
    const lines = skillLines(a), icons: Record<string, string> = { physical: "fa-dumbbell", mental: "fa-brain", social: "fa-comments", other: "fa-ellipsis" };
    rows = (["physical", "mental", "social", "other"] as const).map(g => { const items = lines.filter(x => (skillGroupOf(x.name) ?? "other") === g); return items.length ? `<h4 class="hud-sg" data-g="${g}"><i class="fa-solid ${icons[g]}"></i>${esc(game.i18n.localize("DNDCONCEPT.Progress.Group." + g))}</h4>` + items.map(x => `<button type="button" class="hud-row hud-skill${x.trained ? " trained" : ""}" data-g="${g}" data-hud="skill" data-id="${esc(x.id)}"><span>${esc(x.name)}</span><b>${sgn(x.total)}</b></button>`).join("") : ""; }).join("");
  }
  return `<div class="hud-pop" data-pop="${pop}"><header><strong>${esc(T("Pop_" + pop))}</strong><button type="button" class="hud-x" data-hud="closePop" aria-label="${esc(T("Close"))}"><i class="fa-solid fa-xmark"></i></button></header><div class="hud-pop-body">${rows || `<p class="hud-empty">${esc(T("PopEmpty"))}</p>`}</div></div>`;
}

function macrosHtml(): string {
  const user = game.user as unknown as { getHotbarMacros?(p: number): { slot: number; macro: { id: string; name: string; img: string } | null }[] };
  const list = user.getHotbarMacros?.(page) ?? [];
  const slots = Array.from({ length: 10 }, (_, i) => { const n = i + 1, m = list.find(x => x.slot === n)?.macro ?? null, key = String(n % 10); return `<button type="button" class="hud-slot${m ? " full" : ""}" data-hud="macro" data-slot="${n}" title="${esc(m?.name ?? T("EmptySlot"))}"><kbd>${key}</kbd>${m ? `<img src="${esc(m.img)}" alt="">` : ""}</button>`; }).join("");
  return `<div class="hud-macros">${slots}<div class="hud-page"><button type="button" data-hud="page" data-d="-1" aria-label="↑"><i class="fa-solid fa-caret-up"></i></button><b>${page}</b><button type="button" data-hud="page" data-d="1" aria-label="↓"><i class="fa-solid fa-caret-down"></i></button></div></div>`;
}

/** Cor de cada efeito na HUD: manobra = roxo (sempre primeiro); habilidade/talento da ficha = azul; só bônus = verde; só penalidade = vermelho; os dois (ou nenhum número) = amarelo. */
function fxKind(a: HActor, f: { spell: string; lines?: string }): "stance" | "ability" | "buff" | "pen" | "neu" {
  if (STANCES.some(s => s.condition === f.spell)) return "stance";
  if (a.items.contents.some(i => i.name === f.spell && !["spell", "equipment", "class", "race", "subtype", "background", "language", "deity", "social"].includes(i.system.category))) return "ability";
  let pos = false, neg = false;
  for (const e of parseEffects(f.lines ?? "").effects) { const v = Number((e as { value?: unknown }).value); if (v > 0) pos = true; else if (v < 0) neg = true; }
  if (!pos && !neg && conditionOf(f.spell)) neg = true;   // condição sem número é, por natureza, uma penalidade
  return pos && neg ? "neu" : pos ? "buff" : neg ? "pen" : "neu";
}
const FX_ORDER = { stance: 0, ability: 1, buff: 2, neu: 3, pen: 4 } as const;
function fxChips(a: HActor, mine: boolean): string {
  return (a.system.spellFx ?? []).map(f => ({ f, kind: fxKind(a, f) })).sort((x, y) => FX_ORDER[x.kind] - FX_ORDER[y.kind])
    .map(({ f, kind }) => `<span class="hud-fx fx-${kind}" data-fx="${esc(f.id)}" title="${esc([f.spell, f.note, f.lines, f.casterName].filter(Boolean).join(" · "))}${mine ? "\n" + esc(T("FxRemove")) : ""}">${esc(STANCES.find(x => x.condition === f.spell)?.label ?? f.spell)}</span>`).join("");
}
function buildHtml(a: HActor | null): string {
  if (!a) return `<div class="hud-empty-state">${esc(T("NoActor"))}</div>${macrosHtml()}`;
  const d = a.system.derived ?? {}, ab = d.abilities ?? {}, mine = a.isOwner, locked = lockedId === a.id, st = activeStances(a as never);
  const fx = fxChips(a, mine);
  const abilities = ABILITIES.map(id => `<button type="button" class="hud-stat" data-hud="ability" data-id="${id}" ${mine ? "" : "disabled"} title="${esc(game.i18n.localize("DNDCONCEPT.Ability." + id))}"><small>${esc(game.i18n.localize("DNDCONCEPT.AbilityShort." + id))}</small><b>${sgn(ab[id]?.value)}</b></button>`).join("");
  const saves = (["fortitude", "reflex", "will"] as const).map(id => `<button type="button" class="hud-stat hud-save hud-save-${id}" data-hud="save" data-id="${id}" ${mine ? "" : "disabled"} title="${esc(game.i18n.localize("DNDCONCEPT.Stat." + id))}"><small>${esc(T("Save_" + id))}</small><b>${sgn(d[id]?.value)}</b></button>`).join("");
  const stances = STANCES.map(s => `<button type="button" class="hud-btn stance${st.includes(s.id) ? " on" : ""}" data-hud="stance" data-id="${s.id}" ${mine ? "" : "disabled"} title="${esc(game.i18n.localize("DNDCONCEPT.Stance.Hint_" + s.id))}">${esc(s.label)}</button>`).join("");
  const lockBtn = `<button type="button" class="hud-btn${locked ? " on" : ""}" data-hud="lock" title="${esc(T(locked ? "Unlock" : "Lock"))}" aria-pressed="${locked}"><i class="fa-solid ${locked ? "fa-lock" : "fa-lock-open"}"></i></button>`;
  const arch = `<div class="hud-pic"><img src="${esc(a.img)}" alt=""><span class="hud-pframe" aria-hidden="true"></span></div>`;
  const defs = `<div class="hud-defs"><span class="hud-tile hud-t-ca" title="${esc(T("AC"))}"><small>${esc(game.i18n.localize("DNDCONCEPT.Stat.ac"))}</small><b>${d.ac?.value ?? "—"}</b></span><span class="hud-tile hud-t-touch" title="${esc(T("Touch"))}"><small>${esc(T("TouchShort"))}</small><b>${d.touchAC?.value ?? "—"}</b></span><button type="button" class="hud-tile hud-t-init" data-hud="initiative" ${mine ? "" : "disabled"} title="${esc(T("Initiative"))}"><small>${esc(game.i18n.localize("DNDCONCEPT.Stat.initiative"))}</small><b><i class="fa-solid fa-dice-d20"></i> ${sgn(d.initiative?.value)}</b></button></div>`;
  const vitals = `<strong class="hud-name">${esc(a.name)}</strong><div class="hud-bars">${meter(a.system.hp?.current, d.hpMax?.value, "hp", "fa-heart")}${meter(a.system.stamina?.current, d.staminaMax?.value, "st", "fa-bolt")}</div>`;
  const actionBtns = mine ? `${btn("pop", T("Pop_attacks"), "fa-sword", 'data-pop="attacks"', pop === "attacks" ? "on" : "")}${btn("pop", T("Pop_spells"), "fa-wand-magic-sparkles", 'data-pop="spells"', pop === "spells" ? "on" : "")}${btn("pop", T("Pop_items"), "fa-flask", 'data-pop="items"', pop === "items" ? "on" : "")}${btn("pop", T("Pop_abilities"), "fa-star", 'data-pop="abilities"', pop === "abilities" ? "on" : "")}${btn("pop", T("Pop_skills"), "fa-list-check", 'data-pop="skills"', pop === "skills" ? "on" : "")}${btn("stamina", T("Stamina"), "fa-bolt")}` : "";
  const stanceRow = mine ? `<div class="hud-stances">${stances}</div>` : "";
  const sideBtns = `${btn("sheet", T("Sheet"), "fa-id-card")}${btn("party", T("Party"), "fa-users")}${lockBtn}${mine ? btn("rest", T("Rest"), "fa-bed") : ""}`;
  return `<div class="hud-fxrow">${fx}</div><div class="hud-main"><div class="hud-card hud-id">${arch}<div class="hud-info">${vitals}${defs}</div><div class="hud-side">${sideBtns}</div></div><div class="hud-card hud-stats">${mine ? `<div class="hud-actions">${actionBtns}</div>` : ""}<div class="hud-statrow hud-abilities">${abilities}</div><div class="hud-saves">${saves}</div>${stanceRow}</div>${macrosHtml()}</div>${popHtml(a)}`;
}

let root: HTMLElement | null = null, timer: ReturnType<typeof setTimeout> | undefined;
function draw(): void {
  if (!root) return;
  if (!hudOn()) { root.remove(); root = null; document.body.classList.remove("concept-hud-on"); return; }
  hideHover();
  root.style.setProperty("--hud-scale", String(scale()));
  const a = resolveActor(); if (a) currentId = a.id; if (!a) pop = "";
  root.innerHTML = buildHtml(a);
}
const schedule = (): void => { clearTimeout(timer); timer = setTimeout(draw, 60); };
function mount(): void {
  if (!hudOn() || root?.isConnected) return;
  root = document.createElement("div"); root.id = ID; document.body.append(root); document.body.classList.add("concept-hud-on");
  root.addEventListener("click", onClick);
  root.addEventListener("mouseover", onAuraHover); root.addEventListener("mouseout", onAuraHover);
  root.addEventListener("contextmenu", onContext);
  root.addEventListener("dragover", ev => { if ((ev.target as HTMLElement).closest(".hud-slot")) ev.preventDefault(); });
  root.addEventListener("drop", onDrop);
  root.addEventListener("dragstart", ev => { const t = (ev.target as HTMLElement).closest<HTMLElement>("[data-drag-uuid]"); if (!t) return; ev.dataTransfer?.setData("text/plain", JSON.stringify({ type: "Item", uuid: t.dataset.dragUuid })); });
  draw();
}
const current = (): HActor | null => actorById(currentId);
function onClick(ev: MouseEvent): void {
  const t = (ev.target as HTMLElement).closest<HTMLElement>("[data-hud]"); if (!t || (t as HTMLButtonElement).disabled) return;
  const a = current(), act = t.dataset.hud, id = t.dataset.id ?? "";
  if (act === "macro") { const m = (game.user as unknown as { getHotbarMacros(p: number): { slot: number; macro: { execute(): unknown } | null }[] }).getHotbarMacros(page).find(x => x.slot === Number(t.dataset.slot))?.macro; if (m) run(async () => m.execute()); return; }
  if (act === "page") { page = Math.min(5, Math.max(1, page + Number(t.dataset.d))); schedule(); return; }
  if (act === "party") return openPartySheet();
  if (act === "closePop") { pop = ""; return schedule(); }
  if (!a) return;
  if (act === "lock") { lockedId = lockedId === a.id ? null : a.id; return schedule(); }
  if (act === "sheet") return void a.sheet?.render({ force: true });
  if (act === "pop") { pop = pop === t.dataset.pop ? "" : (t.dataset.pop as Pop); return schedule(); }
  if (!a.isOwner) return;
  const check = (d: object): void => run(() => rollActorCheck(a as never, d as never, () => true));
  if (act === "ability") check({ kind: "ability", ability: id as AbilityId });
  else if (act === "save") check({ kind: "save", save: id });
  else if (act === "initiative") check({ kind: "initiative" });
  else if (act === "skill") { check({ kind: "skill", skillId: id }); pop = ""; schedule(); }
  else if (act === "stance") run(() => toggleStance(a as never, id as never));
  else if (act === "stamina") run(() => openStaminaSpend(a as never));
  else if (act === "rest") run(async () => { if (await foundry.applications.api.DialogV2.confirm({ window: { title: T("Rest") }, content: `<p>${esc(T("RestConfirm", { name: a.name }))}</p>`, rejectClose: false })) await longRest(a as never); });
  else if (act === "attack") { const w = a.items.get(id); if (w && lacksProficiency(w as never, a.items.contents as never)) warnNoProficiency(w as never); pop = ""; schedule(); run(() => startWeaponAttack(a as unknown as RuntimeActor, id)); }
  else if (act === "cast") { pop = ""; schedule(); run(() => castSpell(a as never, id, t.dataset.entry ?? "")); }
  else if (act === "auraShare") run(() => toggleShared(a.id, id, t.dataset.r ?? ""));
  else if (act === "use") { pop = ""; schedule(); run(() => useItem(a, id)); }
}
/** Passar o mouse numa habilidade/magia com aura mostra o raio no mapa, só para quem está com a HUD (dono da ficha). */
function onAuraHover(ev: MouseEvent): void {
  const r = (ev.target as HTMLElement).closest<HTMLElement>("[data-aura],[data-hud=\"auraShare\"]"), a = current();
  if (ev.type === "mouseout" || !r || !a?.isOwner) return hideHover();
  const spec = r.dataset.aura ?? r.dataset.r ?? ""; if (spec) showHover(a.id, spec); else hideHover();
}
function onContext(ev: MouseEvent): void {
  const fx = (ev.target as HTMLElement).closest<HTMLElement>("[data-fx]"), slot = (ev.target as HTMLElement).closest<HTMLElement>("[data-slot]"), a = current();
  if (fx && a?.isOwner) { ev.preventDefault(); run(() => endSpellEffect(a, fx.dataset.fx ?? "")); }
  else if (slot) { ev.preventDefault(); run(async () => { await (game.user as unknown as { assignHotbarMacro(m: null, s: number, o: object): Promise<unknown> }).assignHotbarMacro(null, Number(slot.dataset.slot), { fromSlot: undefined }); schedule(); }); }
}
function onDrop(ev: DragEvent): void {
  const slot = (ev.target as HTMLElement).closest<HTMLElement>(".hud-slot"); if (!slot) return; ev.preventDefault();
  let data: { type?: string; uuid?: string } = {}; try { data = JSON.parse(ev.dataTransfer?.getData("text/plain") ?? "{}"); } catch { return; }
  if (data.type === "Item" && data.uuid) { run(async () => { await itemMacroFromDrop(data as never, Number(slot.dataset.slot) + (page - 1) * 10); schedule(); }); return; }
  if (data.type !== "Macro" || !data.uuid) return;
  run(async () => { const m = await (foundry.utils as unknown as { fromUuid(u: string): Promise<unknown> }).fromUuid(data.uuid!); if (m) await (game.user as unknown as { assignHotbarMacro(m: unknown, s: number): Promise<unknown> }).assignHotbarMacro(m, Number(slot.dataset.slot) + (page - 1) * 10 > 50 ? Number(slot.dataset.slot) : Number(slot.dataset.slot)); schedule(); });
}

export function registerHud(): void {
  game.settings.register(NS, "hudScale", { name: "DNDCONCEPT.Hud.ScaleName", hint: "DNDCONCEPT.Hud.ScaleHint", scope: "client", config: true, type: Number, default: 1.1, range: { min: 1, max: 2, step: 0.1 }, onChange: () => draw() } as never);
  game.settings.register(NS, SETTING, { name: "DNDCONCEPT.Hud.SettingName", hint: "DNDCONCEPT.Hud.SettingHint", scope: "client", config: true, type: Boolean, default: true, onChange: () => { if (hudOn()) mount(); draw(); } } as never);
}
export function activateHud(): void {
  Hooks.once("ready", () => mount());
  activateAuraPreview();
  Hooks.on("controlToken", (() => { if (!lockedId) pop = ""; schedule(); }) as never);
  for (const h of ["updateActor", "updateItem", "createItem", "deleteItem", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect", "updateCombat", "deleteCombat", "createCombat", "updateUser", "updateToken", "canvasReady", "updateMacro"]) Hooks.on(h, schedule as never);
  Hooks.on("renderHotbar", schedule as never);
  window.addEventListener("resize", schedule);
}

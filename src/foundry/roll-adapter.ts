import { ABILITIES, type AbilityId } from "../data/contracts.js";
import { forceAdjust, ineptAdjust } from "./progression.js";
import { spendUse, usesFor } from "./item-use.js";
import { BONUS_TYPE_IDS } from "../engine/modifiers/catalog.js";
import { stackModifiers, type RollModifier } from "../engine/rolls/modifiers.js";
import { catalogSkill } from "../engine/progression/skills.js";
import { postBonusDice } from "./bonus-dice.js";
import { dailySkillBonus, bumpDailySkill, type DailySkillCounter } from "../engine/effects/daily-skill.js";
import { slugOf } from "../engine/items/automation.js";
import { splitPicks, optionId } from "../engine/choices/choices.js";
import { SKILL_CATALOG } from "../engine/progression/skills.js";
import { effectsFor } from "../engine/effects/item-effects.js";
import { rollEffects } from "../engine/conditions/condition-rules.js";
import { activeConditionNames } from "./conditions.js";
import { skillEffects, situationLabel } from "../engine/situations/catalog.js";
import { checkFormula, makeCheck, resolveCheck, safeInteger, type CheckDescriptor, type CheckMode, type CheckSpec } from "../engine/checks.js";
export const MESSAGE_MODES = ["public", "gm", "blind", "self"] as const;
export type MessageMode = typeof MESSAGE_MODES[number];
const snapshot = (actor: ConceptActorDocument): string => JSON.stringify({ name: actor.name, system: actor.system.toObject() });
function requireOwner(actor: ConceptActorDocument): void {
  if (!actor.isOwner) throw new Error("DNDCONCEPT.ErrorPermission");
}
function assertUnchanged(actor: ConceptActorDocument, previous: string): void {
  requireOwner(actor);
  if (snapshot(actor) !== previous) throw new Error("DNDCONCEPT.ErrorRollConflict");
}
function integerInput(value: unknown, optional = false): number | null {
  if (value == null || value === "") return optional ? null : 0;
  if (typeof value !== "number" && (typeof value !== "string" || !/^-?\d+$/.test(value.trim()))) throw new TypeError("DNDCONCEPT.ErrorInteger");
  const number = Number(value); safeInteger(number); return number;
}
function checkLabel(kind: CheckDescriptor["kind"], label: string): string {
  if (kind === "d20") return game.i18n.localize("DNDCONCEPT.RollD20");
  if (kind === "initiative") return game.i18n.localize("DNDCONCEPT.Stat.initiative");
  const name = kind === "ability" ? game.i18n.localize("DNDCONCEPT.Ability." + label) :
    kind === "save" ? game.i18n.localize("DNDCONCEPT.Stat." + label) : label;
  return game.i18n.format("DNDCONCEPT.RollTest", { name });
}

/** Rola somente para o Actor que originou a ficha; não atualiza recursos, Combat ou outros Documents. */
export async function rollActorCheck(actor: ConceptActorDocument, requested: CheckDescriptor, canContinue: () => boolean = () => true, preset?: { title: string; label: string; value: number }): Promise<unknown> {
  const checkSession = () => { requireOwner(actor); if (!canContinue()) throw new Error("DNDCONCEPT.ErrorPermission"); };
  checkSession();
  requireOwner(actor);
  const previous = snapshot(actor);
  const data = actor.system.toObject();
  const initialSkill = requested.kind === "skill" ? data.skills.find(row => row.id === requested.skillId) : null;
  if (requested.kind === "skill" && !initialSkill) throw new Error("DNDCONCEPT.ErrorSkillMissing");
  const sysAny = actor.system as unknown as { armor?: { checkPenalty: number }; bookEffects?: readonly import("../engine/situations/catalog.js").BookEffect[]; activeSituations?: ReadonlySet<string> };
  const skillAbility = requested.kind === "skill" ? requested.ability ?? initialSkill!.ability : null;
  const initialSpec = makeCheck(data, requested.kind === "skill" ? { ...requested, ability: skillAbility! } : requested, { mode: "normal", dc: null, situational: 0 }, actor.system.derived);
  const label = preset?.title ?? checkLabel(requested.kind, initialSkill?.name ?? initialSpec.label);
  // Modificadores da rolagem (ligados/desligados na janela): penalidade de armadura, efeitos do livro por graduação/talento/situação.
  const rows: (RollModifier & { situation: string | null })[] = [];
  let advSources: string[] = [];
  if (preset) rows.push({ id: "preset", label: preset.label, value: preset.value, bonusType: "", on: true, situation: null });   // ex.: Agarrar = d20 + bônus de agarrar (calculado na ficha)
  if (requested.kind === "skill") {
    const skillId = catalogSkill(initialSkill!.name)?.id ?? null;
    const armorPenalty = sysAny.armor?.checkPenalty ?? 0;
    if (armorPenalty !== 0 && (skillAbility === "str" || skillAbility === "dex")) rows.push({ id: "armor-penalty", label: game.i18n.localize("DNDCONCEPT.RollUi.ArmorPenalty"), value: armorPenalty, bonusType: "", on: true, situation: null });
    const fx = skillEffects(sysAny.bookEffects ?? [], skillId, sysAny.activeSituations ?? new Set());
    for (const m of fx.mods) rows.push({ id: m.id, label: m.label, value: m.value, bonusType: m.bonusType, on: m.defaultOn, situation: m.situation });
    advSources = fx.advantage.filter(a => a.defaultOn).map(a => a.label);
  }
  // AUT-5 (ADR-061): efeitos escritos nas habilidades/talentos. Sem condição: ligados (em resistência o bônus positivo já está no valor derivado). Com condição: desligados, o jogador liga.
  const fxAll = (actor.system as unknown as { itemEffects?: readonly import("../engine/effects/item-effects.js").SourcedEffect[] }).itemEffects ?? [];
  const fxHere = requested.kind === "skill" ? effectsFor(fxAll, { skillId: catalogSkill(initialSkill!.name)?.id ?? null }) : requested.kind === "save" ? effectsFor(fxAll, { save: requested.save }) : [];
  // Condições ativas (ADR-074): desvantagem, falha automática e penalidades de teste de atributo.
  const condFx = rollEffects(activeConditionNames(actor as never), requested.kind === "skill" ? { kind: "skill", skillId: catalogSkill(initialSkill!.name)?.id ?? null } : requested.kind === "save" ? { kind: "save", save: requested.save } : requested.kind === "ability" ? { kind: "ability", ability: requested.ability } : { kind: "d20" });
  if (condFx.fail.length) {
    const text = game.i18n.format("DNDCONCEPT.Conditions.AutoFail", { name: actor.name, check: label, list: condFx.fail.join(", ") });
    return await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<foundry.documents.ChatMessage> } } }).ChatMessage.documentClass.create({ content: `<p>${text}</p>`, speaker: foundry.documents.ChatMessage.getSpeaker({ actor }) });
  }
  const disSources = [...condFx.dis]; for (const m of condFx.mods) rows.push({ id: "cond-" + m.label, label: m.label, value: m.value, bonusType: "", on: true, situation: null });
  // Obsessão Gnômica: contador diário por perícia escolhida (+1 no 1º teste, +2 no 2º … +6)
  let obsessionSkill: string | null = null;
  const fl = actor as unknown as { getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; items?: { contents: { name: string; getFlag(s: string, k: string): unknown }[] } };
  if (requested.kind === "skill") {
    const sid = catalogSkill(initialSkill!.name)?.id ?? null, it = (fl.items?.contents ?? []).find(i => slugOf(i.name).startsWith("obsessao-gnomica"));
    const cid = (it?.getFlag("dnd-concept", "choice") as { id?: string } | undefined)?.id;
    if (sid && cid && splitPicks(cid).flat().some(p => SKILL_CATALOG.some(s => s.id === sid && optionId(s.name) === p))) {
      obsessionSkill = sid;
      const n = ((fl.getFlag?.("dnd-concept", "dailySkill") ?? {}) as DailySkillCounter)[sid] ?? 0, v = dailySkillBonus(n);
      rows.push({ id: "obsessao", label: `Obsessão Gnômica (teste ${Math.min(n + 1, 6)} do dia)`, value: v, bonusType: "racial", on: true, situation: null });
    }
  }
  const advHints: string[] = [], diceRows: { id: string; label: string; dice: string }[] = [];
  const itemUses = usesFor(actor), rowItem = new Map<string, string>();
  fxHere.forEach((e, n) => {
    const us = e.itemId && e.when ? itemUses.get(e.itemId) : undefined;
    const label = e.source + (e.when ? " · " + e.when : "") + (us ? ` (${us.left ?? "?"}/${us.max ?? "?"})` : "");
    if (e.advantage) { if (e.when) advHints.push(label); else advSources.push(e.source); return; }
    if (e.dice) { diceRows.push({ id: "fx" + n, label: e.source, dice: e.dice }); rows.push({ id: "fx" + n, label: `${label} (+${e.dice})`, value: 0, bonusType: e.bonusType, on: e.when === "", situation: null }); return; }
    if (requested.kind === "save" && e.when === "" && e.value > 0) return;
    if (us && e.itemId) rowItem.set("fx" + n, e.itemId);
    rows.push({ id: "fx" + n, label, value: e.value, bonusType: e.bonusType, on: e.when === "", situation: null });
  });
  // F5-02: Forçar acumulado (−2 por falha no grupo) e inépcia entram como parte visível da rolagem (já preparados, não desligáveis aqui).
  const force = requested.kind === "skill" ? [...forceAdjust(actor, "skill", initialSpec.label), ...ineptAdjust(actor, requested.skillId)] : requested.kind === "save" ? forceAdjust(actor, "save", initialSpec.label) : [];
  const baseParts = [...initialSpec.parts, ...force].map(p => ({ label: p.labelKey, typeLabel: "DNDCONCEPT.RollUi.TypeBase", value: p.value, valueText: (p.value >= 0 ? "+" : "") + p.value }));
  const baseTotal = initialSpec.base + force.reduce((n, p) => n + p.value, 0);
  const typeName = (id: string): string => id ? game.i18n.localize("DNDCONCEPT.BonusType." + id) : game.i18n.localize("DNDCONCEPT.RollUi.TypeUntyped");
  const configured = game.settings.get("core", "messageMode");
  const defaultMessageMode = MESSAGE_MODES.includes(configured as MessageMode) ? configured : "public";
  const content = await foundry.applications.handlebars.renderTemplate("systems/dnd-concept/templates/ui/roll-dialog.hbs", {
    label, isSkill: requested.kind === "skill", baseTotal, baseParts, advSelected: advSources.length > 0 && disSources.length === 0, disSelected: disSources.length > 0 && advSources.length === 0, disSources: disSources.join(", "), condWarn: condFx.warn.join(" "), advSources: advSources.join(", "), advHints: advHints.join("; "),
    mods: rows.map(r => ({ id: r.id, label: r.label, value: r.value, valueText: (r.value >= 0 ? "+" : "") + r.value, bonusType: r.bonusType, typeLabel: typeName(r.bonusType), on: r.on, situationLabel: r.situation ? situationLabel(r.situation) : "" })),
    bonusTypes: [{ id: "", label: typeName("") }, ...BONUS_TYPE_IDS.map(id => ({ id, label: typeName(id) }))],
    messages: MESSAGE_MODES.map(id => ({ id, label: "DNDCONCEPT.MessageMode." + id, selected: id === defaultMessageMode })),
    abilities: ABILITIES.map(id => ({ id, label: "DNDCONCEPT.Ability." + id, selected: id === skillAbility }))
  });
  checkSession();
  const values = await foundry.applications.api.DialogV2.input({
    window: { title: label }, classes: ["dnd-concept", "concept-roll-dialog"], position: { width: 440 },
    content, modal: true, rejectClose: false, ok: { label: game.i18n.localize("DNDCONCEPT.Roll") + " (" + (baseTotal >= 0 ? "+" : "") + baseTotal + ")" },
    render: (_event: Event, dialog: { element: HTMLElement }) => wireRollDialog(dialog.element)
  });
  if (!values) return null;
  if (obsessionSkill && values["mod_obsessao"] === true) await (actor as unknown as { setFlag(s: string, k: string, v: unknown): Promise<unknown>; getFlag(s: string, k: string): unknown }).setFlag("dnd-concept", "dailySkill", bumpDailySkill(((actor as unknown as { getFlag(s: string, k: string): unknown }).getFlag("dnd-concept", "dailySkill") ?? {}) as DailySkillCounter, obsessionSkill));
  checkSession();
  assertUnchanged(actor, previous);
  const messageMode = values.messageMode as MessageMode;
  if (!MESSAGE_MODES.includes(messageMode)) throw new Error("DNDCONCEPT.ErrorMessageMode");
  if (["gm", "blind"].includes(messageMode) && !game.users.contents.some(user => user.isGM)) throw new Error("DNDCONCEPT.ErrorNoGmRecipient");
  const descriptor: CheckDescriptor = requested.kind === "skill" ? { ...requested, ability: values.ability as AbilityId } : requested;
  const extra = integerInput(values.situational)!;   // campo oculto herdado; também validado
  // Condicionais de item com usos: ligar gasta 1 uso (uma vez por item); sem uso restante, o modificador não vale.
  const blocked = new Set<string>(), spentItems = new Set<string>();
  for (const [rid, iid] of rowItem) if (values["mod_" + rid] === true) {
    if (spentItems.has(iid)) continue;
    const st = usesFor(actor).get(iid); if (!st || st.left === null || st.left < 1) { blocked.add(rid); continue; }
    spentItems.add(iid); await spendUse(actor, iid);
  }
  const stacked = stackModifiers([...(extra !== 0 ? [{ id: "situational", label: game.i18n.localize("DNDCONCEPT.Situational"), value: extra, bonusType: "", on: true }] : []), ...rows.map(r => ({ id: r.id, label: r.label, value: r.value, bonusType: r.bonusType, on: values["mod_" + r.id] === true && !blocked.has(r.id) })), ...customModifiers(values)]);
  const spec: CheckSpec = makeCheck(actor.system.toObject(), descriptor, {
    mode: values.mode as CheckMode, dc: integerInput(values.dc, true), situational: 0
  }, actor.system.derived);   // valores já calculados com classe, raça e itens (F4/F5); os dados crus ignorariam esses bônus
  if (force.length) { spec.base += force.reduce((n, p) => n + p.value, 0); spec.parts = [...spec.parts, ...force]; }
  spec.situational = stacked.total; spec.parts = [...spec.parts, ...stacked.applied.map(m => ({ labelKey: m.label, value: m.value }))];
  const roll = new foundry.dice.Roll(checkFormula(spec.mode), { base: spec.base, situational: spec.situational });
  await roll.evaluate({ allowInteractive: messageMode !== "blind" });
  checkSession();
  assertUnchanged(actor, previous);
  if (roll.dice.length !== 1 || roll.dice[0]!.faces !== 20) throw new Error("DNDCONCEPT.ErrorDiceResult");
  const result = resolveCheck(spec, roll.dice[0]!.results.map(die => die.result));
  if (result.total !== roll.total) throw new Error("DNDCONCEPT.ErrorRollMismatch");
  const diceHTML = await roll.render();
  const chat = await foundry.applications.handlebars.renderTemplate("systems/dnd-concept/templates/ui/check-chat.hbs", {
    title: preset?.title ?? (spec.kind === "skill" ? spec.label : checkLabel(spec.kind, spec.label)), actorName: actor.name, canForce: spec.kind === "skill", diceHTML, dice: result.dice.join(", "), kept: result.kept, total: result.total,
    modeLabel: "DNDCONCEPT.RollMode." + spec.mode, dc: spec.dc, hasDc: spec.dc !== null,
    hasOutcome: result.outcome !== null,
    outcomeLabel: "DNDCONCEPT.Outcome." + (result.automatic ? "auto" + result.outcome : result.outcome),
    parts: spec.parts,
    reference: game.i18n.format("DNDCONCEPT.RollReference", { pages: spec.reference.pages.join(", ") }), manualSkill: spec.manualSkill
  });
  checkSession();
  assertUnchanged(actor, previous);
  const flags = descriptor.kind === "skill" ? { "dnd-concept": { check: { actorId: actor.id, skillId: descriptor.skillId } } } : {};
  const sent = await roll.toMessage({ content: chat, speaker: foundry.documents.ChatMessage.getSpeaker({ actor }), flags }, { messageMode });
  await postBonusDice(actor, diceRows.filter(d => values["mod_" + d.id] === true).map(d => ({ label: d.label, dice: d.dice })), label);
  return sent;
}

/** Modificadores digitados na janela ("+ADICIONAR"): campos cm_N_label/value/type/on. Validados aqui; nada vindo do cliente é confiado sem checar. */
function customModifiers(values: Record<string, unknown>): RollModifier[] {
  const out: RollModifier[] = [];
  for (const key of Object.keys(values)) {
    const m = /^cm_(\d{1,2})_label$/.exec(key); if (!m) continue;
    const n = m[1]!, value = Number(values["cm_" + n + "_value"]), type = String(values["cm_" + n + "_type"] ?? "");
    if (!Number.isSafeInteger(value) || value < -99 || value > 99) throw new TypeError("DNDCONCEPT.ErrorInteger");
    if (type !== "" && !(BONUS_TYPE_IDS as readonly string[]).includes(type)) throw new TypeError("DNDCONCEPT.ErrorInteger");
    out.push({ id: "cm" + n, label: String(values[key] ?? "").trim().slice(0, 40) || game.i18n.localize("DNDCONCEPT.RollUi.Custom"), value, bonusType: type, on: values["cm_" + n + "_on"] === true || values["cm_" + n + "_on"] === "on" });
  }
  return out.slice(0, 20);
}
/** Liga os controles da janela: soma ao vivo no botão Rolar e linhas extras (+ADICIONAR). */
function wireRollDialog(root: HTMLElement): void {
  const box = root.querySelector<HTMLElement>(".concept-rolldlg"); if (!box) return;
  const okBtn = root.querySelector<HTMLElement>("[data-action=ok]");
  const base = Number(box.dataset.base ?? 0);
  const custom = box.querySelector<HTMLElement>(".concept-roll-custom")!;
  let next = 1;
  const refresh = (): void => {
    const mods: RollModifier[] = [];
    box.querySelectorAll<HTMLElement>("tr.concept-roll-mod").forEach(tr => {
      const on = tr.querySelector<HTMLInputElement>("input[type=checkbox]")?.checked === true;
      mods.push({ id: tr.dataset.id ?? "", label: "", value: Number(tr.dataset.value), bonusType: tr.dataset.type ?? "", on });
    });
    custom.querySelectorAll<HTMLElement>("tr").forEach(tr => {
      const on = tr.querySelector<HTMLInputElement>("input[type=checkbox]")?.checked === true;
      mods.push({ id: tr.dataset.id ?? "", label: "", value: Number(tr.dataset.value), bonusType: tr.dataset.type ?? "", on });
    });
    const total = base + stackModifiers(mods).total;
    if (okBtn) okBtn.textContent = game.i18n.localize("DNDCONCEPT.Roll") + " (" + (total >= 0 ? "+" : "") + total + ")";
  };
  box.addEventListener("change", refresh);
  box.querySelector(".concept-add-btn")?.addEventListener("click", ev => {
    ev.preventDefault();
    const label = box.querySelector<HTMLInputElement>(".concept-add-label")!, value = box.querySelector<HTMLInputElement>(".concept-add-value")!, type = box.querySelector<HTMLSelectElement>(".concept-add-type")!;
    const v = Number(value.value); if (!Number.isSafeInteger(v) || v === 0 || custom.children.length >= 20) return;
    const n = next++, tr = document.createElement("tr"); tr.dataset.id = "cm" + n; tr.dataset.value = String(v); tr.dataset.type = type.value;
    const esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    const name = label.value.trim().slice(0, 40) || game.i18n.localize("DNDCONCEPT.RollUi.Custom");
    tr.innerHTML = `<td>${esc(name)}<input type="hidden" name="cm_${n}_label" value="${esc(name)}"><input type="hidden" name="cm_${n}_value" value="${v}"><input type="hidden" name="cm_${n}_type" value="${esc(type.value)}"></td><td><span class="concept-roll-tag">${esc(type.selectedOptions[0]?.textContent ?? "")}</span></td><td class="concept-roll-val">${v >= 0 ? "+" : ""}${v}</td><td><label class="concept-switch"><input type="checkbox" name="cm_${n}_on" checked><span>${esc(game.i18n.localize("DNDCONCEPT.RollUi.On"))}</span></label></td>`;
    custom.append(tr); label.value = ""; refresh();
  });
  refresh();
}

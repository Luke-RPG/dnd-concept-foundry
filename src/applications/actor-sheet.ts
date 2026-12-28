import { ABILITIES } from "../data/contracts.js";
import { changedFields, formObject } from "./form.js";
import { SIZES } from "../engine/rules.js";
import type { ActorDerived, Calculation } from "../engine/stats.js";
import { parseDieResults } from "../data/form-input.js";
import { browseItems, type BrowseKind } from "../foundry/browser.js";
import { sendItemToChat } from "../foundry/item-chat.js";
import { openPreparation, preparedGroups, preparesSpells, prepareIntoSlot } from "../foundry/spell-prep.js";
import { linkToken, canLinkToken } from "../foundry/token-link.js";
import { rollHitDie, editLevel, longRest, hitDieInfo } from "../foundry/hit-die.js";
import { openStaminaSpend } from "../foundry/stamina-spend.js";
import { forceStateOf, levelUp, seedBookSkills, restFully, forceSkill } from "../foundry/progression.js";
import { NO_PROGRESSION, type ProgressionInfo } from "../engine/progression/derive.js";
import { effectiveBonuses, subtypeBonusesOf } from "../engine/progression/subtypes.js";
import { featKindOf, featSlotsOf } from "../foundry/feat-slots.js";
import { assignFeats, featKindOfGroup, talentSlotsUpTo } from "../engine/progression/talent-slots.js";
import { grantTotals, featuresUpTo, classSkillKeys, extraAttacksAt, skillKey, type ClassData } from "../engine/progression/class-table.js";
import { auditSkills, ineptPenaltyFor, skillGroupOf, FORCE_SAVE, FORCE_STATUS } from "../engine/progression/skills.js";
import { rollActorCheck } from "../foundry/roll-adapter.js";
import { applyCondition, poolsFor, reloadUses, spendPool, useItem, usesFor } from "../foundry/item-use.js";
import { itemAuto } from "../engine/items/automation.js";
import { injectHudButtons, toggleHudFlag } from "../foundry/hud-list.js";
import { castSpell, editSlots, recoverSlots, concentrationCheck, endActiveSpell, endSpellEffect, spellSheetData } from "../foundry/spell-runtime.js";
import type { CheckDescriptor } from "../engine/checks.js";
import type { AbilityId, SkillData } from "../data/contracts.js";
import type { ActorData } from "../data/contracts.js";
import { choosePortrait, confirmSheetClose, discardSheetDraft, lockWhileSaving, resourceMeter, SheetState } from "./sheet-state.js";
import { skillCalculation, abilityParts } from "../engine/checks.js";
import { BONUS_TYPE_LABELS } from "../engine/modifiers/from-items.js";
import { startWeaponAttack, type RuntimeActor } from "../foundry/combat-runtime.js";
import { esc } from "../foundry/combat-card.js";
import { inventoryGroup } from "../engine/content/gear.js";
import { activeConditionNames } from "../foundry/conditions.js";
import { crowdedBy, dollOf, type DollItem } from "../engine/items/equip-doll.js";
import { carriedWeight, grapple, kgText, loadLimits, loadState } from "../engine/inventory/load.js";
import { editSenses, sensesText } from "./senses-dialog.js";
import { editDefenses } from "./defenses-dialog.js";
import { autoDefenseRows } from "../foundry/combat-port.js";
import { containerIdOf, stowItem, stowPick, unstowItem } from "../foundry/container.js";
import { containerCapacity, contentsKg } from "../engine/inventory/container.js";
import { addLanguage, chooseAlignment, chooseDeity, chooseSocial, editBackground, editSubtypes, openLanguage } from "./library-dialogs.js";
import { languageStatus } from "../foundry/library.js";
import { benefitsText } from "../engine/progression/subtypes.js";
import { lacksProficiency, warnNoProficiency } from "../foundry/proficiency.js";
import { relevantSituations } from "../engine/situations/catalog.js";
import { STANCES } from "../engine/combat/stances.js";
import { buildDetailBank } from "./detail-bank.js";
import { bindDetailPanes, selectDetail } from "./detail-pane.js";
import { activeStances, toggleStance } from "../foundry/stances.js";
import { PROVOKING } from "../engine/combat/opportunity.js";
import { announceProvocation } from "../foundry/opportunity.js";
import { poisonWeaponDialog } from "../foundry/hazards.js";
import { effectiveHands } from "../engine/combat/weapon-grip.js";
import { effectsFor } from "../engine/effects/item-effects.js";
import { stackModifiers } from "../engine/rolls/modifiers.js";
import { catalogSkill } from "../engine/progression/skills.js";
import { needsChoice } from "../engine/choices/choices.js";
import { threatOfActor } from "../foundry/unarmed.js";
import { ammoOptions, chooseAmmo } from "../foundry/ammo.js";
import { chooseOwner } from "../foundry/aura-runtime.js";
import { fxMax } from "../foundry/fx-sum.js";
import { chooseOption, currentChoice } from "../foundry/choices.js";
import { EMPTY_TRAITS } from "../engine/traits/collect.js";
import { acPatch, abilityKeepPatch, levelKeepPatch, bbaPatch, hpPatch, initiativePatch, rmPatch, savePatch, skillPatch, touchPatch, type Patch } from "../engine/npc/overrides.js";
import { skillLines } from "../foundry/skill-total.js";
import { SKILL_CATALOG } from "../engine/progression/skills.js";

const BaseSheet = foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2);
/** Efeitos de magia sobre o personagem para a aba Efeitos: nome, origem, tempo restante, linhas e estado de supressão (vermelho = suprimido por inteiro, laranja = em parte). */
interface FlagDoc { getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown> }
function fxRows(sys: { spellFx?: readonly { id: string; spell: string; lines: string; endsAt: number | null; casterName: string; suppressedUntil?: number | null; note?: string }[]; derived?: Record<string, unknown> }) {
  const decisions: { state: string; label: string }[] = [];
  for (const k of ["ac", "touchAC", "bba", "fortitude", "reflex", "will", "initiative"]) {
    const res = (sys.derived?.[k] as { modifierResolution?: { decisions?: { state: string; contribution: { label: string } }[] } } | undefined)?.modifierResolution;
    for (const d of res?.decisions ?? []) decisions.push({ state: d.state, label: d.contribution.label });
  }
  const now = (game as unknown as { time?: { worldTime: number } }).time?.worldTime ?? 0;
  return (sys.spellFx ?? []).map(f => {
    const mine = decisions.filter(d => d.label === f.spell), supp = mine.filter(d => d.state === "suppressed").length;
    const left = f.endsAt === null ? null : Math.max(0, f.endsAt - now);
    const suppressed = typeof f.suppressedUntil === "number" && f.suppressedUntil > now;
    const state = suppressed || (mine.length && supp === mine.length) ? "full" : supp > 0 ? "partial" : "active";
    return { id: f.id, name: f.spell, from: f.casterName, state, stateLabel: game.i18n.localize("DNDCONCEPT.SpellFx.State." + state), lines: f.lines.split(/\n/).map(l => l.trim()).filter(Boolean), note: f.note ?? "", left: left === null ? null : left >= 60 ? `${Math.ceil(left / 60)} min` : `${left} s` };
  });
}
import { statesOf } from "../engine/spells/fx-lines.js";
import { fxTextOf } from "../foundry/combat-port.js";
import { itemDisplayName } from "../foundry/upgrade-ui.js";
import { bonusLines, statTipLines, tipHtml, UNTYPED_LABEL, type TipLine } from "../engine/modifiers/breakdown.js";
/** Só exibição: perícias agrupadas por tipo (Físicas, Mentais, Sociais, Outras), mantendo a ordem de dentro de cada grupo; marca onde começa cada grupo para o título. */
function groupSkills<T extends { name: string }>(rows: T[]): Array<T & { groupStart: string; groupKey: string; groupIcon: string }> {
  const order = ["physical", "mental", "social", "other"], key = (r: T): string => skillGroupOf(r.name) ?? "other";
  const sorted = rows.map((r, n) => ({ r, n, g: order.indexOf(key(r)) })).sort((x, y) => x.g - y.g || x.n - y.n);
  return sorted.map((s, i) => ({ ...s.r, groupStart: i === 0 || sorted[i - 1]!.g !== s.g ? "DNDCONCEPT.Progress.Group." + order[s.g] : "", groupKey: order[s.g] ?? "other", groupIcon: ({ physical: "fa-dumbbell", mental: "fa-brain", social: "fa-comments" } as Record<string, string>)[order[s.g] ?? ""] ?? "fa-ellipsis" }));
}
/** PV temporários para a barra lateral: total, primeira fonte e fatias da barra (largura = parte dos PV máximos, no máximo 100 % no total). */
function tempHpView(temp: readonly { sourceId: string; amount: number }[], hpMax: number | null): { tempTotal: number; tempFirst: string; tempSegs: { sourceId: string; amount: number; pct: number }[] } {
  const total = temp.reduce((s, r) => s + r.amount, 0), base = Math.max(hpMax ?? 0, total, 1);
  return { tempTotal: total, tempFirst: temp[0]?.sourceId ?? "", tempSegs: temp.map(r => ({ sourceId: r.sourceId, amount: r.amount, pct: Math.round(r.amount / base * 1000) / 10 })) };
}
export class ConceptActorSheet extends BaseSheet {
  static override DEFAULT_OPTIONS = {
    classes: ["dnd-concept", "concept-actor"],
    viewPermission: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER,
    position: { width: 1180, height: 860 }, window: { resizable: true },
    form: { submitOnChange: false, closeOnSubmit: false }
  };
  static override PARTS = { body: { template: "systems/dnd-concept/templates/ui/actor.hbs", scrollable: [".concept-content", ".concept-sidebar"] } };
  static override TABS = { primary: { initial: "general", tabs: [
    { id: "general", label: "DNDCONCEPT.TabGeneral" }, { id: "combat", label: "DNDCONCEPT.TabCombat" },
    { id: "skills", label: "DNDCONCEPT.TabSkills" }, { id: "inventory", label: "DNDCONCEPT.TabInventory" },
    { id: "features", label: "DNDCONCEPT.TabFeatures" }, { id: "spells", label: "DNDCONCEPT.TabSpells" },
    { id: "effects", label: "DNDCONCEPT.TabEffects" }, { id: "biography", label: "DNDCONCEPT.TabBiography" }
  ] } };
  #snapshot: Record<string, unknown> = {};
  #state = new SheetState();
  readonly #detailSelected = new Map<string, string>();   // 0.79.0: qual linha está aberta no painel de detalhes de cada aba (só tela)
  #busy = false;
  #saving = false;
  #closing = false;

  override async close(options: Record<string, unknown> = {}): Promise<this> {
    if (this.#closing) return this;
    if (this.#saving) { ui.notifications.warn(game.i18n.localize("DNDCONCEPT.ErrorSaving")); return this; }
    this.#closing = true;
    try {
      if (!await confirmSheetClose(this.#state, () => this.isEditable, () => this.submit(), () => this.render({ force: true }))) return this;
      const result = await super.close(options);
      this.#state.reset(); this.#snapshot = {};
      return result;
    } finally { this.#closing = false; }
  }

  override changeTab(tab: string, group: string, options: Record<string, unknown> = {}): void {
    super.changeTab(tab, group, options);
    // A API V14 atualiza aria-pressed; role=tab exige também aria-selected.
    this.element?.querySelectorAll<HTMLButtonElement>('.concept-tabs [role="tab"]')
      .forEach(button => button.setAttribute("aria-selected", String(button.classList.contains("active"))));
  }

  /** Soltar magia num espaço vazio prepara ali; soltar talento sem espaço livre do tipo é bloqueado (o Mestre não é restringido). */
  protected async _onDropItem(event: DragEvent, item: unknown): Promise<unknown> {
    const it = item as { id: string; name: string; parent?: { id: string } | null; system: { category: string; featData?: { group?: string }; spellData?: { circle: number } }; toObject(): Record<string, unknown> };
    const box = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-container-id]");
    if (box && it.system.category === "equipment") {   // soltar sobre a Mochila Extra-planar (ou outro recipiente) guarda lá dentro
      let id = it.parent?.id === this.actor.id ? it.id : "";
      if (!id) { const made = await (this.actor as unknown as { createEmbeddedDocuments(t: string, d: Record<string, unknown>[]): Promise<{ id: string }[]> }).createEmbeddedDocuments("Item", [it.toObject()]); id = made[0]?.id ?? ""; }
      if (id) await stowItem(this.actor as never, id, box.dataset.containerId ?? "");
      return null;
    }
    const slot = (event.target as HTMLElement | null)?.closest<HTMLElement>(".concept-prep-empty[data-circle]");
    if (slot && it.system.category === "spell") { await prepareIntoSlot(this.actor as never, it, Number(slot.dataset.circle)); return null; }
    if (it.system.category === "feat" && it.parent?.id !== this.actor.id && !game.user?.isGM) {
      const info = featSlotsOf(this.actor), kind = featKindOf(it.system.featData?.group);
      if (info && info.free[kind] <= 0) { ui.notifications?.warn(game.i18n.format("DNDCONCEPT.Slots.Blocked", { name: it.name, kind: game.i18n.localize("DNDCONCEPT.Slots.Kind." + kind).toLowerCase(), free: (["general", "racial", "class"] as const).filter(x => info.free[x] > 0).map(x => game.i18n.localize("DNDCONCEPT.Slots.Kind." + x).toLowerCase()).join(", ") || "—" })); return null; }
    }
    return (Object.getPrototypeOf(ConceptActorSheet.prototype) as { _onDropItem(this: unknown, e: DragEvent, i: unknown): Promise<unknown> })._onDropItem.call(this, event, item);
  }
  protected override async _onRender(context: Record<string, unknown>, options: Record<string, unknown>): Promise<void> {
    await super._onRender(context, options);
    injectHudButtons(this.element, this.actor);   // 28/12: botão «enviar para a HUD» em habilidades, magias e itens
    if (!this.#saving) this.#state.bind(this.element, () => this.isEditable);
    else lockWhileSaving(this.element);
    bindDetailPanes(this.element, this.#detailSelected);
    this.element.querySelectorAll<HTMLSelectElement>("select[data-ammo-for]").forEach(sel => sel.addEventListener("change", () => { const w = this.actor.items.get(sel.dataset.ammoFor ?? ""); if (w) void chooseAmmo(w as never, sel.value); }));   // 0.87.9: munição por arma
    if (!this.isEditable) {
      this.element.querySelectorAll<HTMLInputElement | HTMLButtonElement>('.concept-shell input:not([data-filter-target]), .concept-shell select, .concept-shell textarea, .concept-shell button:not([data-action="tab"])')
        .forEach(control => { control.disabled = true; });
    }
    for (const btn of this.element.querySelectorAll<HTMLButtonElement>("button[data-inv-cat]")) btn.addEventListener("click", () => {
      const cat = btn.dataset.invCat ?? "all";
      this.element.querySelectorAll<HTMLButtonElement>("button[data-inv-cat]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      this.element.querySelectorAll<HTMLElement>("[data-inv-group]").forEach(s => { s.toggleAttribute("data-cat-off", cat !== "all" && s.dataset.invGroup !== cat); });
    });
    for (const box of this.element.querySelectorAll<HTMLInputElement>("input[data-filter-target]")) {
      box.addEventListener("input", () => { const term = box.value.trim().toLowerCase(); const scope = box.dataset.filterTarget ?? ""; this.element.querySelectorAll<HTMLElement>(`[data-filter-scope="${scope}"]`).forEach(group => { let shown = 0; group.querySelectorAll<HTMLElement>("li[data-search]").forEach(row => { const match = !term || (row.dataset.search ?? "").includes(term); row.hidden = !match; if (match) shown++; }); group.hidden = !!term && shown === 0; }); });
    }
    for (const input of this.element.querySelectorAll<HTMLInputElement>("input[data-skill-field]")) {
      input.addEventListener("change", () => { void this.#patchSkill(input.dataset.rowId ?? "", input.dataset.skillField === "ranks" ? "ranks" : "base", input.value); });
    }
    const nav = this.element.querySelector<HTMLElement>(".concept-tabs");
    const bbaMode = this.element.querySelector<HTMLSelectElement>('[name="system.bbaMode"]');
    const hpMode = this.element.querySelector<HTMLSelectElement>('[name="system.hpMode"]');
    const syncModeInputs = () => {
      for (const name of ["system.bases.bba", "system.direct.bbaSubtype", "system.direct.bbaOther", "system.bases.hp", "system.bases.hitDice"]) {
        const control = this.element.querySelector<HTMLInputElement>('[name="' + name + '"]');
        if (control) control.readOnly = name === "system.bases.bba" ? bbaMode?.value === "auto" :
          name.startsWith("system.direct.bba") ? bbaMode?.value === "total" : hpMode?.value !== "manual";
      }
    };
    bbaMode?.addEventListener("change", syncModeInputs);
    hpMode?.addEventListener("change", syncModeInputs);
    syncModeInputs();
    nav?.addEventListener("keydown", event => {
      const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
      if (!keys.includes(event.key)) return;
      const buttons = [...nav.querySelectorAll<HTMLButtonElement>('button[role="tab"]')];
      const current = buttons.indexOf(event.target as HTMLButtonElement);
      if (current < 0) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 :
        (current + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
      buttons[next]?.click();
    });
  }

  /** Edição direta de graduações/ajuste na lista de perícias (grava na hora; só dono). */
  async #patchSkill(id: string, field: "ranks" | "base", raw: string): Promise<void> {
    if (!this.isEditable) return; const value = raw.trim() === "" ? null : Number(raw);
    if (value !== null && (!Number.isSafeInteger(value) || (field === "ranks" && value < 0))) { ui.notifications.warn(game.i18n.localize("DNDCONCEPT.ErrorInteger")); return void this.render({ force: true }); }
    const skills = this.actor.system.toObject().skills; const row = skills.find(s => s.id === id); if (!row) return;
    if (field === "ranks") row.ranks = value; else row.base = value ?? 0;
    await this.actor.update({ "system.skills": skills });
  }

  protected override async _prepareContext(options: Record<string, unknown>): Promise<Record<string, unknown>> {
    const context = await super._prepareContext(options);
    const current = this.actor.toObject();
    this.#snapshot = this.#state.sync(current, this.isEditable);
    const data = this.#snapshot.system as ActorData;
    const saved = current.system as ActorData;
    const derived = this.actor.system.derived;
    const prog = progressionContext(this.actor, saved, derived);
    const usesMap = usesFor(this.actor);
    const items = this.actor.items.contents.map(item => { const auto = itemAuto(item as never), us = usesMap.get(item.id) ?? null; return ({ usable: !!(auto?.use || auto?.uses || us), activatable: !!(auto?.uses || us), usesText: us ? (us.max === null ? "?" : `${us.left}/${us.max}`) + " " + game.i18n.localize("DNDCONCEPT.ItemUse.Per." + us.per) : "", usesEmpty: us?.left === 0, hasUses: !!us, id: item.id, name: itemDisplayName(item as never), baseName: item.name, img: item.img, quantity: item.system.quantity ?? 1, category: item.system.category, isWeapon: item.system.weapon.enabled, twoHands: effectiveHands(item.system.weapon.grip, item.system.gear?.handed) === "two", weaponLarge: item.system.weapon.size === "large", circle: item.system.spellData?.circle ?? 0, descText: String(item.system.description ?? "").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").trim().slice(0, 6000),
      asksChoice: (item.system.category === "feature" || item.system.category === "feat" || item.system.category === "equipment") && needsChoice(item.system.choices ?? ""), choicePending: needsChoice(item.system.choices ?? "") && currentChoice(item as never) === null,
      gearKind: item.system.gear?.kind ?? "", bodySlot: item.system.gear?.bodySlot ?? "", equippable: ["armor", "shield"].includes(item.system.gear?.kind ?? "") || (item.system.gear?.kind === "accessory" && (!!auto?.effects || !!item.system.gear?.bodySlot)), equipped: (item.system as unknown as { passive?: { active?: string } }).passive?.active === "on", enhancement: item.system.gear?.enhancement ?? 0, weight: item.system.weight, weightText: item.system.weight === null ? "—" : `${kgText((item.system.weight ?? 0) * (item.system.quantity ?? 1))} kg`, tagsText: [item.system.gear?.group, item.system.gear?.material, item.system.gear?.enhancement ? `+${item.system.gear.enhancement}` : "", item.system.tags].filter(Boolean).join(" · "), search: `${item.name} ${item.system.tags}`.toLowerCase(),
      damageText: item.system.weapon.enabled ? `${item.system.weapon.count}d${item.system.weapon.sides}${item.system.weapon.flat ? (item.system.weapon.flat > 0 ? "+" : "−") + Math.abs(item.system.weapon.flat) : ""} ${item.system.weapon.damageType}`.trim() : "" }); });
    const spellInfo = spellSheetData(this.actor);
    const actorItems = this.actor.items.contents as unknown as Parameters<typeof lacksProficiency>[1];
    const noProf = new Set(actorItems.filter(i => i.system.category === "equipment" && lacksProficiency(i, actorItems)).map(i => (i as unknown as { id: string }).id));
    const eqAll = items.filter(item => item.category === "equipment").map(item => ({ ...item, noProf: noProf.has(item.id), containerId: containerIdOf(this.actor.items.get(item.id) as never) })), capOf = new Map(eqAll.flatMap(e => { const c = containerCapacity(this.actor.items.get(e.id) as never); return c === null ? [] : [[e.id, c] as const]; }));
    const packed = eqAll.filter(e => e.containerId && e.containerId !== e.id && capOf.has(e.containerId)), equipmentItems = eqAll.filter(e => !packed.includes(e)).map(e => { const cap = capOf.get(e.id), inside = cap === undefined ? [] : packed.filter(p => p.containerId === e.id), kg = contentsKg(inside); return { ...e, isContainer: cap !== undefined, canStow: cap === undefined && capOf.size > 0, capacityText: cap === undefined ? "" : `${kgText(kg)} / ${kgText(cap)} kg`, packedItems: inside.map(p => ({ id: p.id, name: p.name, img: p.img, quantity: p.quantity ?? 1, weightText: p.weightText })) }; });
    const coins = saved.coins ?? { cp: 0, sp: 0, gp: 0, pp: 0 };
    const strScore = derived?.abilities.str.score ?? null, limits = loadLimits(strScore);
    const carried = carriedWeight(equipmentItems.map(item => ({ quantity: item.quantity, weight: item.weight })), coins);
    const state = loadState(carried.kg, limits);
    const load = { state, stateLabel: game.i18n.localize(`DNDCONCEPT.Load.State.${state}`), kgText: kgText(carried.kg), limits: limits !== null, mediumText: limits ? kgText(limits.medium) : "", heavyText: limits ? kgText(limits.heavy) : "", unknownItems: carried.unknownItems };
    const doll = dollOf(items.filter(i => i.category === "equipment").map((i): DollItem => ({ id: i.id, name: i.name, img: i.img, equipped: i.equipped, bodySlot: i.bodySlot, gearKind: i.gearKind, usesText: i.usesText, usesEmpty: i.usesEmpty, hasUses: i.hasUses })));
    const dollSlots = doll.slots.map(s => ({ key: s.spot.key, x: s.spot.x, y: s.spot.y, ax: s.spot.ax, ay: s.spot.ay, icon: s.spot.icon, side: s.spot.side, label: game.i18n.localize(`DNDCONCEPT.Gear.SlotOption.${s.spot.slot}`) + (s.spot.slot === "fingers" || s.spot.slot === "trinket" ? " " + ["I", "II", "III"][s.spot.n] : ""), item: s.item }));
    const dollView = { filled: doll.filled, total: doll.total, overflow: doll.overflow.length, slots: dollSlots, lines: dollSlots.filter(s => s.ax !== null) };
    const grappleValue = grapple(derived?.bba.value ?? null, derived?.abilities.str.value ?? null);
    const circles = [...new Set([...spellInfo.slots.map(s => s.circle), ...items.filter(i => i.category === "spell").map(i => i.circle)])].sort((a, b) => a - b);
    const spellGroups = circles.map(circle => { const slot = spellInfo.slots.find(s => s.circle === circle); return { circle, hasSlots: !!slot, left: slot?.left ?? 0, total: slot?.total ?? 0, items: items.filter(i => i.category === "spell" && i.circle === circle) }; });
    const invGroups = (["weapons", "armor", "accessories", "consumables", "treasure", "other"] as const).map(id => ({ id, label: { weapons: "DNDCONCEPT.Inventory.Weapons", armor: "DNDCONCEPT.Inventory.Armor", accessories: "DNDCONCEPT.Inventory.Accessories", consumables: "DNDCONCEPT.Inventory.Consumables", treasure: "DNDCONCEPT.Inventory.Treasure", other: "DNDCONCEPT.Inventory.Other" }[id], items: equipmentItems.filter(i => inventoryGroup(i.gearKind, i.isWeapon) === id) }));   // 0.77.0: os seis tipos aparecem sempre (mesmo vazios) para dar para navegar e adicionar
    const coinKeys = ["pp", "gp", "sp", "cp"] as const;
    const stat = (id: "ac" | "touchAC" | "bba" | "fortitude" | "reflex" | "will" | "initiative" | "speed", signed = false) => ({
      id, label: `DNDCONCEPT.Stat.${id}`, value: numberText(derived?.[id].value ?? null, signed),
      pending: (derived?.[id].pending.length ?? 1) > 0, initiative: id === "initiative",
      tip: tipHtml(game.i18n.localize(`DNDCONCEPT.Stat.${id}`), statTipLines(derived?.[id], { plain: id === "speed" }), numberText(derived?.[id].value ?? null, signed))   // 1.1.0: dica com cada parcela e cada bônus com o tipo
    });
    const icons: Record<string, string> = { general: "fa-user", combat: "fa-shield-halved", skills: "fa-list-check", inventory: "fa-suitcase",
      features: "fa-star", spells: "fa-wand-magic-sparkles", effects: "fa-sun", biography: "fa-book-open" };
    const tabs = Object.fromEntries(Object.entries(context.tabs as Record<string, object> ?? {}).map(([id, tab]) => [id, { ...tab, icon: icons[id] }]));
    const preparedSkill = (skill: SkillData) => {
      const modifier = derived.abilities[skill.ability];
      const result = skillCalculation(skill, modifier);
      const reasons = result.pending.flatMap(id => id === "attribute" ?
        modifier.inputs.filter(entry => entry.value === null && entry.id !== "attribute").map(entry => entry.id === "size" ?
          game.i18n.localize("DNDCONCEPT.SkillMissingSize") : game.i18n.format("DNDCONCEPT.SkillMissingAttribute", { ability: game.i18n.localize(`DNDCONCEPT.Ability.${skill.ability}`) })) :
        [game.i18n.localize(id === "ranks" ? "DNDCONCEPT.SkillMissingRanks" : "DNDCONCEPT.SkillMissingAdjustments")]);
      const fxBonus = stackModifiers(effectsFor(this.actor.system.itemEffects ?? [], { skillId: catalogSkill(skill.name)?.id ?? null }).filter(e => !e.advantage && e.when === "").map((e, n) => ({ id: "fx" + n, label: e.source, value: e.value, bonusType: e.bonusType, on: true }))).total;
      const force = skillGroupOf(skill.name);
      const fxStack = stackModifiers(effectsFor(this.actor.system.itemEffects ?? [], { skillId: catalogSkill(skill.name)?.id ?? null }).filter(e => !e.advantage && e.when === "").map((e, n) => ({ id: "fx" + n, label: e.source, value: e.value, bonusType: e.bonusType, on: true })));
      const tipLines: TipLine[] = [...(skill.ranks ? [{ label: game.i18n.localize("DNDCONCEPT.Ranks"), value: skill.ranks }] : []), ...abilityParts(skill.ability, modifier).map(p => ({ label: game.i18n.localize(p.labelKey) + (p.typeLabel ? ` [${p.typeLabel}]` : ""), value: p.value })), ...(skill.base ? [{ label: game.i18n.localize("DNDCONCEPT.ManualBonus"), value: skill.base }] : []), ...(ineptPenaltyFor(saved.inept, skillGroupOf(skill.name), skill.ranks) ? [{ label: game.i18n.localize("DNDCONCEPT.Progress.Inept"), value: ineptPenaltyFor(saved.inept, skillGroupOf(skill.name), skill.ranks) }] : []), ...fxStack.applied.map(m => ({ label: `${m.bonusType ? BONUS_TYPE_LABELS[m.bonusType] ?? m.bonusType : UNTYPED_LABEL} — ${m.label}`, value: m.value })), ...fxStack.suppressed.map(m => ({ label: `${m.bonusType ? BONUS_TYPE_LABELS[m.bonusType] ?? m.bonusType : UNTYPED_LABEL} — ${m.label}`, value: m.value, note: "não soma (outro do mesmo tipo é maior)", muted: true }))];
      const isClassSkill = prog.classKeys.includes(skillKey(skill.name));
      return { ...skill, isClassSkill, isTrained: isClassSkill || skill.trained === true, ranksShown: skill.ranks !== null, isInept: ineptPenaltyFor(saved.inept, skillGroupOf(skill.name), skill.ranks) !== 0, ineptValue: ineptPenaltyFor(saved.inept, skillGroupOf(skill.name), skill.ranks), forceGroup: force ? `DNDCONCEPT.Progress.Group.${force}` : "", abilityLabel: `DNDCONCEPT.AbilityShort.${skill.ability}`, abilityModifier: numberText(modifier.value, true),
        total: numberText(result.value === null ? null : result.value + fxBonus + ineptPenaltyFor(saved.inept, skillGroupOf(skill.name), skill.ranks), true), pendingReasons: [...new Set(reasons)], tip: result.value === null ? "" : tipHtml(skill.name, tipLines, numberText(result.value + fxBonus + ineptPenaltyFor(saved.inept, skillGroupOf(skill.name), skill.ranks), true)) };
    };
    const slotItems = this.actor.items.contents.map(item => ({ id: item.id, name: itemDisplayName(item as never), img: item.img, category: item.system.category }));
    const classItem = slotItems.find(i => i.category === "class") ?? null, raceItems = slotItems.filter(i => i.category === "race");
    // ADR-076: subtipos (vários, bônus somam), antecedente e idiomas como itens da ficha
    const subtypeItems = this.actor.items.contents.filter(i => i.system.category === "subtype").map(i => ({ id: i.id, name: i.name, img: i.img, benefits: benefitsText(subtypeBonusesOf(i.name, (i.system as unknown as { raceData?: never }).raceData)), fromRace: !!(i as unknown as { getFlag(s: string, k: string): unknown }).getFlag("dnd-concept", "subtypeFrom") }));
    const bgDoc = this.actor.items.contents.find(i => i.system.category === "background"), backgroundItem = bgDoc ? { id: bgDoc.id, name: bgDoc.name, img: bgDoc.img } : null;
    const slotOf = (cat: string) => { const d = this.actor.items.contents.find(i => i.system.category === cat); return d ? { id: d.id, name: d.name, img: d.img } : null; }, deityItem = slotOf("deity"), socialItem = slotOf("social");
    const langs = languageStatus(this.actor as never), languageChips = (this.actor.system.traits?.languages ?? []).map(l => ({ name: l.name }));
    return { ...context, tabs, subtypeItems, backgroundItem, deityItem, socialItem, alignmentLabel: String(this.actor.system.identity.alignment ?? "").trim(), alignmentShort: String(this.actor.system.identity.alignment ?? "").split("—")[0]!.trim(), languageChips, langFree: langs.free, langBlink: langs.free > 0, classItem, raceItems, raceLabel: raceItems.length ? raceItems.map(i => i.name).join(" · ") : saved.identity.race, classLabel: classItem?.name ?? saved.identity.className,
      extraAttacksNow: extraAttacksAt(saved.identity.level), actor: { name: current.name, img: current.img }, formActor: { name: this.#snapshot.name, img: this.#snapshot.img }, system: data, saved,
      editing: this.isEditable && this.#state.editing, creature: this.actor.type === "creature", canLink: canLinkToken(this.actor), canInspect: game.user?.isGM === true && this.actor.isOwner && !this.actor.isToken,
      sizeLabel: game.i18n.localize(`DNDCONCEPT.SizeLabel.${saved.identity.size || "unknown"}`),
      hpMeter: resourceMeter(data.hp.current, derived?.hpMax.value ?? null),
      staminaMeter: resourceMeter(data.stamina.current, derived?.staminaMax.value ?? null),
      hpMaximum: derived?.hpMax.value, staminaMaximum: derived?.staminaMax.value,
      resourceCards: data.resources.map((resource, index) => ({ ...resource, index, meter: resourceMeter(resource.current, resource.max) })),
      defenses: [stat("ac"), stat("touchAC")],
      saves: [stat("fortitude", true), stat("reflex", true), stat("will", true)],
      sidebarStats: [stat("bba", true), stat("initiative", true), stat("speed")],
      autoDefenses: autoDefenseRows(this.actor as never).map(r => ({ label: `${r.kind === "rd" ? "RD" : r.kind === "resist" ? "Resist." : "Imune"} ${r.text}`, source: r.source })),
      typeLabel: game.i18n.localize(`TYPES.Actor.${this.actor.type}`),
      abilities: ABILITIES.map(id => ({ id, label: `DNDCONCEPT.Ability.${id}`, short: `DNDCONCEPT.AbilityShort.${id}`, base: data.abilities[id].base, savedBase: saved.abilities[id].base,
        sizeAdjustment: numberText(derived?.abilities[id].sizeAdjustment ?? null, true), effective: numberText(derived?.abilities[id].score ?? null),
        modifier: numberText(derived?.abilities[id].value ?? null, true),
        cap: derived?.abilities[id].cap, aboveCap: derived?.abilities[id].aboveCap,
        pending: (derived?.abilities[id].pending.length ?? 1) > 0,
        // 1.1.0: valor base separado dos bônus (cada um com o seu tipo) e o total
        grantAdjust: data.abilities[id].base !== null && saved.abilities[id].base !== null && data.abilities[id].base !== saved.abilities[id].base ? numberText(data.abilities[id].base! - saved.abilities[id].base!, true) : "",
        baseScore: numberText(derived?.abilities[id].baseScore ?? null), baseModifier: numberText(derived?.abilities[id].baseValue ?? null, true),
        bonuses: bonusLines(derived?.abilities[id]).map(b => ({ source: b.source, typeLabel: b.typeLabel, valueText: (b.value >= 0 ? "+" : "") + b.value, counted: b.counted })),
        hasBonuses: bonusLines(derived?.abilities[id]).length > 0 })),
      sizeOptions: ["", ...SIZES].map(id => ({ id, label: game.i18n.localize(`DNDCONCEPT.SizeLabel.${id || "unknown"}`), selected: data.identity.size === id })),
      hpTip: tipHtml(game.i18n.localize("DNDCONCEPT.HP") + " · " + game.i18n.localize("DNDCONCEPT.Maximum"), statTipLines(derived?.hpMax, { plain: true }), numberText(derived?.hpMax.value ?? null)),
      staminaTip: tipHtml(game.i18n.localize("DNDCONCEPT.Stamina") + " · " + game.i18n.localize("DNDCONCEPT.Maximum"), statTipLines(derived?.staminaMax, { plain: true, inputs: false }), numberText(derived?.staminaMax.value ?? null), game.i18n.localize("DNDCONCEPT.StaminaTipNote")),
      hpMax: numberText(derived?.hpMax.value ?? null), staminaMax: numberText(derived?.staminaMax.value ?? null),
      hpCon: numberText(derived?.hpCon.value ?? null, true), hpConExtra: numberText(derived?.hpConExtra.value ?? null, true),
      hitDiceCount: numberText(derived?.hitDice.value ?? null), hpSizePending: derived?.hpMax.warnings?.includes("sizeConPending"),
      hpManual: data.hpMode === "manual", bbaAuto: data.bbaMode === "auto", bbaTotal: data.bbaMode === "total",
      bbaOptions: ["auto", "base", "total"].map(id => ({ id, label: `DNDCONCEPT.BbaMode.${id}`, selected: data.bbaMode === id })),
      hpModeOptions: ["grants", "manual"].map(id => ({ id, label: `DNDCONCEPT.HpMode.${id}`, selected: data.hpMode === id })),
      hpGrants: data.hpGrants.map((grant, index) => ({ ...grant, index, resultsText: grant.results.join(", "),
        resolved: numberText(derived?.hpGrants[saved.hpGrants.findIndex(row => row.id === grant.id)]?.value ?? null),
        originOptions: ["level", "race", "size", "special"].map(id => ({ id, label: `DNDCONCEPT.GrantOrigin.${id}`, selected: grant.origin === id })),
        policyOptions: ["explicit", "first", "subsequent"].map(id => ({ id, label: `DNDCONCEPT.GrantPolicy.${id}`, selected: grant.policy === id })) })),
      resistanceAdjustments: ["fortitude", "reflex", "will"].map(id => ({ id, label: `DNDCONCEPT.Direct.${id}`, value: data.direct[id as "fortitude" | "reflex" | "will"] })),
      statistics: ["ac", "touchAC", "bba", "fortitude", "reflex", "will", "initiative", "speed"].map(id => {
        const result = derived?.[id as keyof Omit<typeof derived, "abilities">] as Calculation | undefined;
        return { id, label: `DNDCONCEPT.Stat.${id}`, value: numberText(result?.value ?? null),
          reference: result ? `R95 · p. ${result.rule.pages.join(", ")}` : "",
          pending: (result?.pending.length ?? 1) > 0 };
      }),
      baseFields: Object.entries(data.bases).filter(([id]) => !["bba", "hp", "hitDice", "hitDie"].includes(id))
        .map(([id, value]) => ({ id, value, label: `DNDCONCEPT.Base.${id}`, text: false })),
      skills: data.skills.map((skill, index) => ({ ...skill, index, abilityLabel: `DNDCONCEPT.AbilityShort.${skill.ability}`,
        abilityModifier: numberText(derived?.abilities[skill.ability].value ?? null, true), abilityOptions: ABILITIES.map(id => ({
        id, label: game.i18n.localize(`DNDCONCEPT.Ability.${id}`), selected: skill.ability === id
      })) })),
      preparedSkills: groupSkills(saved.skills.map(preparedSkill)),
      doll: dollView, canGM: game.user?.isGM === true, tempHp: saved.combat.temp, ...tempHpView(saved.combat.temp, derived?.hpMax.value ?? null), woundLabel: (["Ferido Gravemente", "Ferido", "Machucado"] as const).find(n => activeConditionNames(this.actor as never).includes(n)) ?? "", ...itemBonusContext(this.actor), ...prog,
      twoWeaponOptions: ["off", "none", "two-weapon", "two-weapon-greater"].map(id => ({ id, label: "DNDCONCEPT.Combat.TwoWeaponOption." + id, selected: data.combat.twoWeapon === id })),
      slotRings: spellInfo.slots.map(s => ({ circle: s.circle, left: s.left, total: s.total, pct: s.total > 0 ? Math.round(100 * s.left / s.total) : 0 })),
      detailBank: buildDetailBank(this.actor, items.filter(i => i.category === "spell" || i.category === "equipment" || i.category === "feat" || i.category === "feature")),
      equipment: equipmentItems, threatText: game.i18n.localize("DNDCONCEPT.Threat." + threatOfActor(this.actor as never).reason), invGroups, spellGroups, load, attacks: equipmentItems.filter(i => i.isWeapon).map(w => { const it = this.actor.items.get(String(w.id)); return { ...w, ammo: it ? ammoOptions(this.actor as never, it as never) : null }; }),
      coinFields: coinKeys.map(id => ({ id, label: `DNDCONCEPT.Coins.${id}`, value: data.coins?.[id] ?? 0, saved: saved.coins?.[id] ?? 0 })),
      grappleText: grappleValue === null ? game.i18n.localize("DNDCONCEPT.Pending") : numberText(grappleValue, true), rmText: String(this.actor.system.traits?.rm ?? saved.magicResistance ?? 0), rmTitle: (this.actor.system.traits?.rmParts ?? []).map(p => `${p.origin.name}: ${p.value}`).join(" + "), sensesLabel: sensesText(this.actor.system.traits ?? EMPTY_TRAITS), languagesLabel: (this.actor.system.traits?.languages ?? []).map(l => l.name).join(", "),
      features: items.filter(item => ["feature", "feat", "reference"].includes(item.category)),
      featureSections: featureSections(this.actor, items.filter(item => ["feature", "feat", "reference"].includes(item.category))),
      spells: items.filter(item => item.category === "spell"),
      spellInfo,
      provokeRows: PROVOKING,
      stanceRows: STANCES.map(st => ({ id: st.id, label: st.label, on: activeStances(this.actor as never).includes(st.id), hint: game.i18n.localize("DNDCONCEPT.Stance.Hint_" + st.id) })),
      situationRows: relevantSituations(this.actor.system.bookEffects ?? []).map(sit => ({ id: sit.id, label: sit.label, on: this.actor.system.activeSituations?.has(sit.id) === true })),
      spellFxRows: fxRows(this.actor.system as never),
      stateChips: statesOf(fxTextOf(this.actor as never)).map(id => ({ id, label: ((k: string) => k === `DNDCONCEPT.State.${id}` ? id.replace(/-/g, " ") : k)(game.i18n.localize(`DNDCONCEPT.State.${id}`)), title: ((k: string) => k === `DNDCONCEPT.StateHelp.${id}` ? "" : k)(game.i18n.localize(`DNDCONCEPT.StateHelp.${id}`)) })),
      runMult: fxMax(this.actor, "runMult"),
      poolRows: poolsFor(this.actor).map(p => ({ slug: p.slug, name: p.name, text: `${p.state.max === null ? "?" : `${p.state.left}/${p.state.max}`} ${game.i18n.localize("DNDCONCEPT.ItemUse.Per." + p.state.per)}`, empty: p.state.left === 0 })),
      ownerName: (() => { const u = (this.actor as unknown as Partial<FlagDoc>).getFlag?.("dnd-concept", "owner"); return typeof u === "string" && u ? ((game as unknown as { actors: { contents: { uuid: string; name: string }[] } }).actors.contents.find(a => a.uuid === u)?.name ?? "?") : ""; })(),
      condRows: (() => { const on = new Set<string>((((this.actor as unknown as Partial<FlagDoc>).getFlag?.("dnd-concept", "condOn") as string[] | undefined) ?? [])); return (this.actor.system.itemEffects ?? []).filter(e => e.when !== "" && e.target.kind === "stat").map(e => { const key = (e.itemId ?? e.source) + "|" + e.line; return { key, label: `${e.source} · ${e.when} (${e.line.split("|")[0]!.trim()})`, on: on.has(key), itemId: e.itemId ?? "", source: e.source }; }); })(),
      spellPrep: preparesSpells(this.actor as never) ? preparedGroups(this.actor as never) : null,
      hitDie: (() => { const i = hitDieInfo(this.actor as never); return i.mode === "grants" && i.pending.length ? { level: i.pending[0], noRace: i.faces === null, faces: i.faces, count: i.count } : null; })(),
      armorLines: armorLines(this.actor.system.armor),
      effects: this.actor.effects.contents.map(effect => ({ name: effect.name, disabled: effect.disabled, itemId: String((effect as unknown as { origin?: unknown }).origin ?? "").match(/Item\.([^.]+)$/)?.[1] ?? "" }))
    };
  }

  protected override _processFormData(_event: SubmitEvent | null, form: HTMLFormElement,
    data: foundry.applications.api.FormDataExtended): Record<string, unknown> {
    const flat = formObject(form, data);
    // Arrays mantêm IDs; campos de linha são reconstruídos antes da validação nativa.
    for (const key of ["skills", "resources", "hpGrants"] as const) {
      const rows = (this.#snapshot.system as ActorData)[key].map((row, index) => {
        const copy: Record<string, unknown> = { ...row };
        for (const path of Object.keys(flat).filter(path => path.startsWith(`system.${key}.${index}.`))) {
          const field = path.split(".").at(-1)!;
          if (field === "resultsText") {
            try { copy.results = parseDieResults(flat[path]); }
            catch (error) { throw new Error(game.i18n.localize(error instanceof Error ? error.message : "DNDCONCEPT.ErrorHitDie")); }
          }
          else copy[field] = flat[path];
          delete flat[path];
        }
        return copy;
      });
      flat[`system.${key}`] = rows;
    }
    return expandForm(flat);
  }

  protected override async _processSubmitData(event: SubmitEvent, form: HTMLFormElement,
    data: Record<string, unknown>, options: Record<string, unknown> = {}): Promise<unknown> {
    if (!this.#state.allow(this.isEditable)) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorPermission"));
    if (this.#saving) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorSaving"));
    const changes = changedFields(this.#snapshot, this.actor.toObject(), data);
    this.#saving = true;
    const generation = this.#state.generation;
    lockWhileSaving(this.element);
    try {
      const result = await super._processSubmitData(event, form, changes, options);
      if (!this.#state.allow(this.isEditable) || generation !== this.#state.generation) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorPermissionChanged"));
      this.#state.clear();
      return result;
    } finally {
      this.#saving = false;
      // Reobtém os valores salvos; em falha, conserva rascunho e snapshot para revisão.
      await this.render({ force: true });
    }
  }

  protected override _onClickAction(event: PointerEvent, target: HTMLElement): void {
    void this.#action(event, target).catch(error => ui.notifications.error(game.i18n.localize(error.message)));
  }
  async #action(event: PointerEvent, target: HTMLElement): Promise<void> {
    event.preventDefault();
    if (target.dataset.action === "inspectCalculation") {
      if (!game.user?.isGM || !this.actor.isOwner || this.actor.isToken) return;
      const { openActorInspector } = await import("../foundry/inspector-source.js");
      await openActorInspector(this.actor, target.dataset.selector ?? "ac"); return;
    }
    // Só tela (sem gravar nada): fica fora da trava de «ocupado»/duplo clique para responder a cada clique.
    if (target.dataset.action === "toggleExpand") { const row = target.closest("li"); if (row && selectDetail(this.element, row as HTMLElement, this.#detailSelected)) return; row?.classList.toggle("concept-expanded"); return; }
    if (!this.#state.allow(this.isEditable) || this.#busy || this.#saving || this.#closing || event.detail > 1) return;
    this.#busy = true;
    try {
      if (target.dataset.action === "toggleEdit") {
        this.#state.toggle(this.element, this.isEditable); return;
      }
      if (target.dataset.action === "choosePortrait") {
        const generation = this.#state.generation;
        await choosePortrait(this.element, this.actor, () => this.#state.allow(this.isEditable) && generation === this.#state.generation && !this.#saving); return;
      }
      if (target.dataset.action === "discardChanges") {
        await discardSheetDraft(this.#state, () => this.isEditable, () => this.render({ force: true })); return;
      }
      if (target.dataset.action === "openCombatPanel") { (await import("./combat-panel.js")).openCombatPanel(); return; }
      if (target.dataset.action === "toggleSkillEdit") {
        const box = target.closest(".concept-skill")?.querySelector<HTMLElement>(".concept-skill-edit"); if (!box) return;
        const open = box.hidden; for (const other of this.element.querySelectorAll<HTMLElement>(".concept-skill-edit")) { other.hidden = true; other.closest(".concept-skill")?.querySelector(".concept-skill-more")?.setAttribute("aria-expanded", "false"); }
        box.hidden = !open; target.setAttribute("aria-expanded", String(open)); return;
      }
      if (target.dataset.action === "toggleTrained") {
        if (!this.isEditable) return; const skills = this.actor.system.toObject().skills; const row = skills.find(s => s.id === target.dataset.rowId); if (!row) return;
        row.trained = !row.trained; await this.actor.update({ "system.skills": skills }); return;
      }
      if (target.dataset.action === "itemQty" || target.dataset.action === "deleteItem") {
        const item = this.actor.items.get(target.dataset.itemId ?? "");
        if (!item?.isOwner || !this.isEditable) return;
        if (target.dataset.action === "itemQty") { const next = Math.max(0, (item.system.quantity ?? 1) + Number(target.dataset.delta ?? 0)); if (Number.isSafeInteger(next)) await item.update({ "system.quantity": next }); return; }
        const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: game.i18n.localize("DNDCONCEPT.Inventory.Delete") }, content: `<p>${esc(game.i18n.format("DNDCONCEPT.Inventory.DeleteConfirm", { name: item.name }))}</p>`, rejectClose: false, modal: true });
        if (ok) await item.delete(); return;
      }
      if (target.dataset.action === "editItem") {
        const item = this.actor.items.get(target.dataset.itemId ?? "");
        if (item?.isOwner) await item.sheet?.render({ force: true });
        return;
      }
      await this.submit();
      if (!this.#state.allow(this.isEditable)) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorPermission"));
      const action = target.dataset.action;
      if (["rollAbility", "rollSave", "rollSkill", "rollInitiative", "rollD20", "rollGrapple"].includes(action ?? "")) {
        const descriptor: CheckDescriptor = action === "rollAbility" ? { kind: "ability", ability: target.dataset.ability as AbilityId } :
          action === "rollSave" ? { kind: "save", save: target.dataset.save as "fortitude" | "reflex" | "will" } :
          action === "rollSkill" ? { kind: "skill", skillId: target.dataset.rowId ?? "" } :
          action === "rollInitiative" ? { kind: "initiative" } : { kind: "d20" };
        const generation = this.#state.generation;
        const dv = (this.actor.system as unknown as { derived?: { bba?: { value: number | null }; abilities?: { str?: { value: number | null } } } }).derived, gv = action === "rollGrapple" ? grapple(dv?.bba?.value ?? null, dv?.abilities?.str?.value ?? null) : null;
        if (action === "rollGrapple" && gv === null) return void ui.notifications?.warn(game.i18n.localize("DNDCONCEPT.Pending"));
        const gname = game.i18n.localize("DNDCONCEPT.Stat.grapple");
        await rollActorCheck(this.actor, descriptor, () => this.#state.allow(this.isEditable) && generation === this.#state.generation, gv === null ? undefined : { title: gname, label: gname, value: gv });
      } else if (action === "levelUp") { await levelUp(this.actor as unknown as never);
      } else if (action === "seedSkills") { await seedBookSkills(this.actor as unknown as never);
      } else if (action === "restFully") { await restFully(this.actor as unknown as never);
      } else if (action === "openFullSheet") { void new (ConceptActorSheet as unknown as new (o: object) => { render(o: object): unknown })({ document: this.actor }).render({ force: true });
      } else if (action === "linkToken") { await linkToken(this.actor);
      } else if (action === "longRest") { await longRest(this.actor as never);
      } else if (action === "spendStamina") { await openStaminaSpend(this.actor as never);
      } else if (action === "rollHitDie") { await rollHitDie(this.actor as never);
      } else if (action === "editLevel") { await editLevel(this.actor as never);
      } else if (action === "forceSkill") { await forceSkill(this.actor as unknown as never, target.dataset.rowId ?? "");
      } else if (action === "castSpell") { await castSpell(this.actor, target.dataset.itemId ?? "", target.dataset.entryId ?? "");
      } else if (action === "toggleHud") { await toggleHudFlag(this.actor, target.dataset.itemId ?? "");
      } else if (action === "itemToChat") { await sendItemToChat(this.actor.items.get(target.dataset.itemId ?? ""));
      } else if (action === "browseItems") { await browseItems(this.actor, (target.dataset.kind ?? "") as BrowseKind, target.dataset.slotKind);
      } else if (action === "openPreparation") { await openPreparation(this.actor as never);
      } else if (action === "recoverSlot") { const c = target.dataset.circle ?? "all"; await recoverSlots(this.actor, c === "all" ? null : Number(c), target.dataset.mode === "all" || c === "all");
      } else if (action === "editSlots") { await editSlots(this.actor);
      } else if (action === "concentration") { await concentrationCheck(this.actor);
      } else if (action === "spendPool") { await spendPool(this.actor, target.dataset.slug ?? "");
      } else if (action === "reloadPool") { const sp = { ...(((this.actor as unknown as FlagDoc).getFlag("dnd-concept", "poolSpent") ?? {}) as Record<string, number>) }; delete sp[target.dataset.slug ?? ""]; if (Object.keys(sp).length) await (this.actor as unknown as FlagDoc).setFlag("dnd-concept", "poolSpent", sp); else await (this.actor as unknown as FlagDoc).unsetFlag("dnd-concept", "poolSpent");
      } else if (action === "chooseOwner") { await chooseOwner(this.actor as never);
      } else if (action === "toggleCond") { const key = target.dataset.condKey ?? ""; const cur = new Set<string>((((this.actor as unknown as FlagDoc).getFlag("dnd-concept", "condOn") as string[] | undefined) ?? [])); if (cur.has(key)) cur.delete(key); else cur.add(key); if (cur.size) await (this.actor as unknown as FlagDoc).setFlag("dnd-concept", "condOn", [...cur]); else await (this.actor as unknown as FlagDoc).unsetFlag("dnd-concept", "condOn");
      } else if (action === "reloadUses") { await reloadUses(this.actor, target.dataset.itemId ?? "");
      } else if (action === "useItem") { await useItem(this.actor, target.dataset.itemId ?? "");
      } else if (action === "addCondition") { await applyCondition(this.actor);
      } else if (action === "endSpellFx") { await endSpellEffect(this.actor, target.dataset.fxId ?? "");
      } else if (action === "endSpell") { await endActiveSpell(this.actor, target.dataset.spellId ?? "");
      } else if (action === "attackWeapon") {
        const weapon = this.actor.items.get(target.dataset.itemId ?? "") as unknown as Parameters<typeof lacksProficiency>[0] | undefined;
        if (weapon && lacksProficiency(weapon, this.actor.items.contents as unknown as Parameters<typeof lacksProficiency>[1])) warnNoProficiency(weapon);
        await startWeaponAttack(this.actor as unknown as RuntimeActor, target.dataset.itemId ?? "");
      } else if (action === "chooseOption") {
        const it = this.actor.items.get(target.dataset.itemId ?? ""); if (it) await chooseOption(it as never);
      } else if (action === "provoke") { if (!(await announceProvocation(this.actor as never, target.dataset.provoke ?? ""))) ui.notifications.info(game.i18n.format("DNDCONCEPT.Opportunity.NoOne", { name: this.actor.name }));
      } else if (action === "toggleGrip" || action === "toggleWeaponSize") {
        const it = this.actor.items.get(target.dataset.itemId ?? ""); if (it) { const w = it.system.weapon; await it.update(action === "toggleGrip" ? { "system.weapon.grip": effectiveHands(w.grip, it.system.gear?.handed) === "two" ? "one" : "two" } : { "system.weapon.size": w.size === "large" ? "medium" : "large" }); }
      } else if (action === "poisonWeapon") { await poisonWeaponDialog(this.actor as never, target.dataset.itemId ?? "");
      } else if (action === "toggleStance") { await toggleStance(this.actor as never, (target.dataset.stance ?? "") as never);
      } else if (action === "toggleSituation") {
        const id = target.dataset.situationId ?? "", cur = new Set(this.actor.system.activeSituations ?? []);
        if (!relevantSituations(this.actor.system.bookEffects ?? []).some(sit => sit.id === id)) return;
        if (cur.has(id)) cur.delete(id); else cur.add(id);
        await this.actor.update({ "system.situations": [...cur].join(" ") });
      } else if (action === "toggleEquip") {
        const item = this.actor.items.get(target.dataset.itemId ?? "");
        if (!item) return;
        const kind = item.system.gear?.kind, on = (item.system as unknown as { passive?: { active?: string } }).passive?.active === "on";
        if (!on && String((item as unknown as { getFlag(s: string, k: string): unknown }).getFlag("dnd-concept", "container") ?? "")) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Container.NoEquipStowed"));   // 1.1.0: item guardado na mochila não se equipa
        if (!on && (kind === "armor" || kind === "shield")) {   // equipar uma armadura/escudo desequipa os outros do mesmo tipo (bônus do mesmo tipo não se somam)
          const others = this.actor.items.contents.filter(o => o.id !== item.id && o.system.gear?.kind === kind && (o.system as unknown as { passive?: { active?: string } }).passive?.active === "on");
          for (const o of others) await o.update({ "system.passive.active": "off" });
        }
        if (!on) {   // espaço do corpo cheio: sai o primeiro equipado da lista naquele espaço (dedos 2, bijuterias 3, demais 1)
          const view = (o: { id: string; system: { gear?: { bodySlot?: string; kind?: string } } }) => ({ id: o.id, bodySlot: o.system.gear?.bodySlot ?? "", gearKind: o.system.gear?.kind ?? "" });
          const eqd = this.actor.items.contents.filter(o => (o.system as unknown as { passive?: { active?: string } }).passive?.active === "on").map(view);
          for (const id of crowdedBy(view(item as never), eqd)) await this.actor.items.get(id)?.update({ "system.passive.active": "off" });
        }
        await item.update({ "system.passive.active": on ? "off" : "on" });
      } else if (action === "itemInfo") {
        const item = this.actor.items.get(target.dataset.itemId ?? ""); if (!item) return;
        const body = esc(String(item.system.description ?? "")).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>"), us = usesFor(this.actor).get(item.id);
        void foundry.applications.api.DialogV2.wait({ window: { title: item.name }, classes: ["dnd-concept"], position: { width: 460 }, modal: false, rejectClose: false,
          content: `<div class="concept-iteminfo"><img src="${esc(item.img ?? "")}" alt=""><div>${us ? `<p class="concept-iteminfo-uses">${esc(game.i18n.localize("DNDCONCEPT.ItemUse.UsesTitle").replace("{name}", item.name))}: <b>${us.max === null ? "?" : `${us.left}/${us.max}`}</b></p>` : ""}<div class="concept-iteminfo-body">${body || esc(game.i18n.localize("DNDCONCEPT.Detail.Empty"))}</div></div></div>`,
          buttons: [{ action: "open", label: game.i18n.localize("DNDCONCEPT.Doll.OpenItem"), default: false, callback: () => { void item.sheet?.render({ force: true }); } }, { action: "close", label: game.i18n.localize("DNDCONCEPT.Doll.Close"), default: true }] as never });
      } else if (action === "openSenses") { await editSenses(this.actor as unknown as never);
      } else if (action === "openDefenses") { await editDefenses(this.actor as unknown as never);
      } else if (action === "openSubtypes") { await editSubtypes(this.actor as never);
      } else if (action === "stowItem") { await stowPick(this.actor as never, target.dataset.itemId ?? "");
      } else if (action === "unstowItem") { await unstowItem(this.actor as never, target.dataset.itemId ?? "");
      } else if (action === "chooseAlignment") { await chooseAlignment(this.actor as never);
      } else if (action === "clearAlignment") { await this.actor.update({ "system.identity.alignment": "" });
      } else if (action === "openBackgrounds") { await editBackground(this.actor as never);
      } else if (action === "chooseDeity") { await chooseDeity(this.actor as never);
      } else if (action === "chooseSocial") { await chooseSocial(this.actor as never);
      } else if (action === "addLanguage") { await addLanguage(this.actor as never);
      } else if (action === "openLanguage") { openLanguage(this.actor as never, target.dataset.name ?? "");
      } else if (action === "grantTempHp") {
        const values = await foundry.applications.api.DialogV2.input({ window: { title: game.i18n.localize("DNDCONCEPT.Combat.GrantTempHp") }, modal: true, rejectClose: false,
          content: `<label>${esc(game.i18n.localize("DNDCONCEPT.Combat.TempSource"))}<input name="source" type="text" required></label><label>${esc(game.i18n.localize("DNDCONCEPT.Combat.TempAmount"))}<input name="amount" type="number" step="1" min="1" required></label>` });
        if (!values) return;
        const sourceId = String(values.source ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
        const amount = Number(values.amount);
        if (!sourceId || !Number.isSafeInteger(amount) || amount < 1) throw new Error("DNDCONCEPT.Combat.TempInvalid");
        const current = this.actor.system.combat.temp;
        if (current.some(row => row.sourceId === sourceId)) throw new Error("DNDCONCEPT.Combat.TempDuplicate");
        await this.actor.update({ "system.combat.temp": [...current, { sourceId, amount }] });
      } else if (action === "editHpMax") {   // 1.1.0: editar o PV máximo direto (vira um ajuste manual com origem; os dados de vida continuam valendo)
        if (!this.actor.isOwner) return;
        const dv = this.actor.system.derived, now = dv?.hpMax?.value ?? null, raw0 = this.actor.system.toObject() as unknown as ActorData;
        const f = await foundry.applications.api.DialogV2.input({ window: { title: game.i18n.localize("DNDCONCEPT.HpMaxEditTitle") }, modal: true, rejectClose: false, ok: { label: game.i18n.localize("DNDCONCEPT.Save") },
          content: `<div class="form-group"><label>${game.i18n.localize("DNDCONCEPT.HpMaxEditLabel")}</label><input type="number" name="max" step="1" min="1" value="${now ?? ""}" autofocus></div><p class="concept-note">${game.i18n.localize("DNDCONCEPT.HpMaxEditHelp")}</p>` }) as { max?: number | string } | null;
        if (!f || dv === undefined) return;
        const typed = Math.trunc(Number(f.max)); if (!Number.isSafeInteger(typed) || typed < 1) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.ErrorInteger"));
        const patch = hpPatch(dv, raw0, typed); if (raw0.hp.current === null) patch["system.hp.current"] = typed;
        await this.actor.update(patch);
      } else if (action === "editTempHp") {
        const temp = this.actor.system.combat.temp; if (!temp.length) return;
        const pick = temp.find(r => r.sourceId === target.dataset.sourceId) ?? temp[0]!;
        const sel = temp.length > 1 ? `<label>${esc(game.i18n.localize("DNDCONCEPT.Combat.TempSource"))}<select name="source">${temp.map(r => `<option value="${esc(r.sourceId)}" data-amount="${r.amount}" ${r.sourceId === pick.sourceId ? "selected" : ""}>${esc(r.sourceId)} (${r.amount})</option>`).join("")}</select></label>` : `<input type="hidden" name="source" value="${esc(pick.sourceId)}"><p><strong>${esc(pick.sourceId)}</strong></p>`;
        const values = await foundry.applications.api.DialogV2.input({ window: { title: game.i18n.localize("DNDCONCEPT.Combat.TempEditTitle") }, modal: true, rejectClose: false, content: `${sel}<label>${esc(game.i18n.localize("DNDCONCEPT.Combat.TempAmount"))}<input name="amount" type="number" step="1" min="0" value="${pick.amount}" required autofocus></label><div class="concept-temp-steps" role="group" aria-label="${esc(game.i18n.localize("DNDCONCEPT.Combat.TempAmount"))}">${[-10, -5, -1, 1, 5, 10].map(d => `<button type="button" data-step="${d}">${d > 0 ? "+" : "−"}${Math.abs(d)}</button>`).join("")}</div><p class="concept-note">${esc(game.i18n.localize("DNDCONCEPT.Combat.TempEditHelp"))}</p>`,
          render: (_e: Event, dialog: { element: HTMLElement }) => {   // contadores e troca de fonte: só preenchem o campo; quem grava é o botão Confirmar
            const root = dialog.element, amt = root.querySelector<HTMLInputElement>("input[name=amount]"), src = root.querySelector<HTMLSelectElement>("select[name=source]");
            root.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(b => b.addEventListener("click", () => { if (amt) amt.value = String(Math.max(0, (Number(amt.value) || 0) + Number(b.dataset["step"]))); }));
            src?.addEventListener("change", () => { if (amt) amt.value = src.selectedOptions[0]?.dataset["amount"] ?? amt.value; });
          } } as never);
        if (!values) return;
        const amount = Number(values.amount), sid = String(values.source ?? pick.sourceId);
        if (!Number.isSafeInteger(amount) || amount < 0) throw new Error("DNDCONCEPT.Combat.TempInvalid");
        await this.actor.update({ "system.combat.temp": amount === 0 ? temp.filter(r => r.sourceId !== sid) : temp.map(r => r.sourceId === sid ? { ...r, amount } : r) });
      } else if (action === "removeTempHp") {
        await this.actor.update({ "system.combat.temp": this.actor.system.combat.temp.filter(row => row.sourceId !== target.dataset.sourceId) });
      } else if (action === "addSkill") {
        await this.actor.update({ "system.skills": [...this.actor.system.skills, {
          id: foundry.utils.randomID(), name: game.i18n.localize("DNDCONCEPT.NewSkill"), ability: "str", ranks: 0, base: 0, notes: "", trained: false
        }] });
      } else if (action === "addResource") {
        await this.actor.update({ "system.resources": [...this.actor.system.resources, {
          id: foundry.utils.randomID(), name: game.i18n.localize("DNDCONCEPT.NewResource"), current: null, max: null
        }] });
      } else if (action === "addHitDieGrant") {
        await this.actor.update({ "system.hpGrants": [...this.actor.system.hpGrants, {
          id: foundry.utils.randomID(), source: "", origin: "special", level: this.actor.system.identity.level,
          count: null, faces: null, results: [], policy: "explicit"
        }] });
      } else if (["removeSkill", "removeResource", "removeHitDieGrant"].includes(action ?? "")) {
        const key = action === "removeSkill" ? "skills" : action === "removeResource" ? "resources" : "hpGrants";
        const id = target.dataset.rowId;
        const previous = this.actor.system[key].find(row => row.id === id);
        if (!previous) return;
        const before = JSON.stringify(previous);
        const generation = this.#state.generation;
        const accepted = await foundry.applications.api.DialogV2.confirm({
          window: { title: game.i18n.localize("DNDCONCEPT.RemoveRow") },
          content: game.i18n.localize("DNDCONCEPT.RemoveRowConfirm"), modal: true, rejectClose: false
        });
        if (!accepted || !this.#state.allow(this.isEditable) || generation !== this.#state.generation) return;
        const current = this.actor.system[key];
        if (JSON.stringify(current.find(row => row.id === id)) !== before) {
          throw new Error(game.i18n.localize("DNDCONCEPT.ErrorConflict"));
        }
        await this.actor.update({ [`system.${key}`]: current.filter(row => row.id !== id) });
      }
    } finally { this.#busy = false; }
  }
}

function numberText(value: number | null, signed = false): string {
  return value === null ? "—" : new Intl.NumberFormat("pt-BR", { signDisplay: signed ? "always" : "auto" }).format(value);
}

function expandForm(flat: Record<string, unknown>): Record<string, unknown> {
  return foundry.utils.expandObject(flat);
}

/** F4-02: de onde vêm os bônus de itens e o que está impedindo algum (valor manual no mesmo tipo, etc.). */
/** F5: painel de Progressão (classe/raça, tabela geral por nível) e auditoria de perícias — só leitura do que o motor já calculou. */
function progressionContext(actor: ConceptActorDocument, saved: ActorData, derived: ActorDerived | undefined) {
  const p = (actor.system as unknown as { progression?: ProgressionInfo }).progression ?? NO_PROGRESSION;
  const items = actor.items.contents as unknown as { name: string; system: { category: string; classData?: ClassData; raceData?: { talentBonus: number } } }[], races = items;
  const cls = items.find(i => i.system.category === "class"), level = saved.identity.level;
  const totals = level !== null && level >= 1 && level <= 20 ? grantTotals(level, { talentBonus: effectiveBonuses(races as never).total.talentBonus }) : null;
  const abilityId = cls?.system.classData?.skillPointsAbility ?? "int";
  const audit = auditSkills({ level, skills: saved.skills, classData: cls?.system.classData, abilityMod: derived?.abilities[abilityId]?.baseValue ?? null });   // 1.1.0: graduações por nível só pelo valor base
  const nameOf = (id: string) => saved.skills.find(s => s.id === id)?.name ?? id;
  const force = forceStateOf(actor);
  const t = (k: string, d?: Record<string, unknown>) => d ? game.i18n.format("DNDCONCEPT.Progress." + k, d) : game.i18n.localize("DNDCONCEPT.Progress." + k);
  const feats = cls?.system.classData && level !== null ? featuresUpTo(cls.system.classData, level).map(f => `${f.level}º: ${f.text}`) : [];
  const lines: string[] = [];
  if (totals) lines.push(t("Totals", { talents: totals.talents, trainings: totals.trainings, points: totals.attributePoints, attacks: totals.extraAttack }));
  if (audit.budget !== null) lines.push(t("SkillBudget", { spent: audit.spent, budget: audit.budget, remaining: audit.remaining ?? 0 }));
  if (audit.maxRank !== null) lines.push(t("SkillMax", { max: audit.maxRank }));
  const issues = [...p.warnings, ...audit.pending, ...(audit.remaining !== null && audit.remaining < 0 ? [t("OverBudget", { n: -audit.remaining })] : []),
    ...audit.overRank.map(id => t("OverRank", { name: nameOf(id), max: audit.maxRank ?? 0 })),
    ...(audit.picksOver > 0 ? [t("OverPicks", { n: audit.picksOver, allowed: audit.picksAllowed })] : [])];
  const forceLines = (["physical", "mental", "social"] as const).filter(g => force[g] > 0).map(g => t("ForceLine", { group: t("Group." + g), status: t("Status." + FORCE_STATUS[g]), n: force[g], penalty: force[g] * 2, save: game.i18n.localize("DNDCONCEPT.Stat." + FORCE_SAVE[g]) }));
  return { progShow: p.hasClass || p.hasRace || issues.length > 0 || forceLines.length > 0, progClass: p.className, progRace: p.raceName, progLevel: level, progFeatures: feats,
    progLines: lines, skillBudget: audit.budget !== null ? t("SkillBudget", { spent: audit.spent, budget: audit.budget, remaining: audit.remaining ?? 0 }) : "", skillPending: (audit.remaining ?? 0) > 0, skillMax: audit.maxRank !== null ? t("SkillMax", { max: audit.maxRank }) : "", skillIssues: issues, classKeys: classSkillKeys(cls?.system.classData), progIssues: issues, progReplaced: p.replaced.map(r => t("Replaced", { what: r })), progForce: forceLines, progCanLevel: !!cls && level !== null && level < 20,
    };
}
function itemBonusContext(actor: unknown): { itemBonuses: string[]; itemBonusIssues: string[] } {
  const sys = (actor as { system?: { passiveSources?: readonly import("../engine/modifiers/from-items.js").PassiveSource[]; passiveError?: string; passiveReplaced?: readonly { type: string; manual: number; direct?: boolean }[]; derived?: Record<string, { integrationIssues?: readonly { code: string; message: string }[] } | undefined> } }).system;
  const f = (key: string, data: Record<string, unknown> = {}) => game.i18n.format("DNDCONCEPT.Passive." + key, data);
  const itemBonuses = (sys?.passiveSources ?? []).map(s => {
    const type = s.bonusType ? game.i18n.localize("DNDCONCEPT.BonusType." + s.bonusType) : "?";
    const line = f("Line", { item: s.itemName, type, value: s.value, stat: game.i18n.localize("DNDCONCEPT.Stat." + s.stat) });
    return s.status === "applied" ? line : line + " — " + f(s.reason === "item-off" ? "ItemOff" : s.reason === "bad-type" ? "BadType" : "BadValue");
  });
  const itemBonusIssues: string[] = [];
  for (const stat of ["ac", "touchAC", "bba", "fortitude", "reflex", "will", "initiative"]) {
    for (const issue of sys?.derived?.[stat]?.integrationIssues ?? []) {
      const key = "Issue." + issue.code, translated = f(key), text = translated === "DNDCONCEPT.Passive." + key ? issue.message : translated;
      itemBonusIssues.push(game.i18n.localize("DNDCONCEPT.Stat." + stat) + ": " + text);
    }
  }
  for (const r of sys?.passiveReplaced ?? []) itemBonuses.push(f("Replaced", { type: game.i18n.localize((r.direct ? "DNDCONCEPT.Stat." : "DNDCONCEPT.BonusType.") + r.type), manual: r.manual }));
  if (sys?.passiveError) itemBonusIssues.push(f("Error", { message: sys.passiveError }));
  return { itemBonuses, itemBonusIssues };
}

/** Resumo das penalidades das armaduras/escudos equipados (R95 p.275–276), mostrado na aba Efeitos. */
function armorLines(a: { checkPenalty: number; speedFrom: number | null; speedTo: number | null; spellFailure: readonly string[]; weak: readonly string[] } | undefined): string[] {
  if (!a) return [];
  const t = (k: string, d: Record<string, string | number> = {}): string => game.i18n.format("DNDCONCEPT.ArmorFx." + k, d), out: string[] = [];
  if (a.checkPenalty !== 0) out.push(t("Check", { n: a.checkPenalty }));
  if (a.speedTo !== null && a.speedFrom !== null) out.push(t("Speed", { from: a.speedFrom, to: a.speedTo }));
  if (a.spellFailure.length) out.push(t("Spell", { names: a.spellFailure.join(", ") }));
  if (a.weak.length) out.push(t("Weak", { names: a.weak.join(", ") }));
  return out;
}

/** Aba Habilidades e talentos (estilo de seções): características da raça/classe (pelo vínculo das concessões), talentos com espaços vazios e o resto. */
function featureSections<T extends { id: string; category: string }>(actor: unknown, feats: T[]) {
  const a = actor as { items: { contents: { id: string; system: { category: string; raceData?: { talentBonus: number }; featData?: { group?: string } }; flags?: Record<string, { grant?: { by?: string } }> }[] }; system: { identity: { level: number | null } } };
  const race = a.items.contents.find(i => i.system.category === "race"), cls = a.items.contents.find(i => i.system.category === "class");
  const by = (id: string): string | undefined => a.items.contents.find(i => i.id === id)?.flags?.["dnd-concept"]?.grant?.by;
  const level = a.system.identity.level;
  const taken = new Set<string>(), pick = (fn: (i: T) => boolean) => { const out = feats.filter(i => !taken.has(i.id) && fn(i)); out.forEach(i => taken.add(i.id)); return out; };
  const fromRace = pick(i => i.category !== "feat" && !!race && by(i.id) === race.id), fromClass = pick(i => i.category !== "feat" && !!cls && by(i.id) === cls.id);
  const talents = pick(i => i.category === "feat"), other = pick(() => true);
  // Espaços por nível: cada nível dá UM tipo (talento, racial, de classe ou «atributo ou talento»); talento que veio de concessão (raça/classe) não ocupa espaço.
  const own = talents.filter(i => !by(i.id)), groupOf = (id: string) => a.items.contents.find(x => x.id === id)?.system.featData?.group;
  const slotList = level !== null && level >= 1 && level <= 20 ? talentSlotsUpTo(level, effectiveBonuses(a.items.contents as never).total.talentBonus) : [];
  const { states } = assignFeats(slotList, own.map(i => ({ id: i.id, kind: featKindOfGroup(groupOf(i.id)) })));
  const kindName = (k: string) => game.i18n.localize("DNDCONCEPT.Slots.Kind." + k);
  const empty = states.filter(s => s.featId === null).map(s => ({ kind: s.slot.kind, label: game.i18n.format("DNDCONCEPT.Slots.Empty", { level: s.slot.level, kind: kindName(s.slot.kind) }) }));
  const sum = (k: "general" | "racial" | "class") => { const kinds = k === "general" ? ["general", "choice"] : [k], all = states.filter(s => kinds.includes(s.slot.kind)); return { k, total: all.length, used: all.filter(s => s.featId !== null).length }; };
  const slotSummary = slotList.length ? (["general", "racial", "class"] as const).map(sum).filter(x => x.total > 0).map(x => `${kindName(x.k)} ${x.used}/${x.total}`).join(" · ") : "";
  const slots = slotList.length;
  const sec = (id: string, items: T[], extra: Record<string, unknown> = {}) => ({ id, title: "DNDCONCEPT.FeatureSection." + id, items, ...extra });
  return [sec("race", fromRace, { browse: "feature", hide: !fromRace.length && !race }), sec("class", fromClass, { browse: "feature", hide: !fromClass.length && !cls }),
    sec("talents", talents, { browse: "feat", empty, slots, taken: talents.length, slotSummary }), sec("other", other, { hide: !other.length })].filter(x => !(x as { hide?: boolean }).hide);
}

/** Ficha de NPC (Lucas, 0.88.0): no estilo da ficha de NPC do PF2e — tudo numa tela, e toda caixa aceita o valor final digitado pelo Mestre (o sistema grava só o ajuste). */
export class ConceptNpcSheet extends ConceptActorSheet {
  static override DEFAULT_OPTIONS = { ...ConceptActorSheet.DEFAULT_OPTIONS, classes: ["dnd-concept", "concept-actor", "concept-npc-app"], position: { width: 880, height: 760 } };
  static override PARTS = { body: { template: "systems/dnd-concept/templates/ui/npc.hbs", scrollable: [".concept-npc-panes", ".concept-npc-side"] } };
  static override TABS = { primary: { initial: "main", tabs: [
    { id: "main", label: "DNDCONCEPT.Npc.Tab.main" }, { id: "inventory", label: "DNDCONCEPT.TabInventory" }, { id: "spells", label: "DNDCONCEPT.TabSpells" },
    { id: "effects", label: "DNDCONCEPT.TabEffects" }, { id: "notes", label: "DNDCONCEPT.Npc.Tab.notes" }
  ] } };

  #allSkills = false;
  protected override async _prepareContext(options: Record<string, unknown>): Promise<Record<string, unknown>> {
    const context = await super._prepareContext(options);
    const d = this.actor.system.derived as ActorDerived | undefined, raw = this.actor.system.toObject() as unknown as ActorData;
    const num = (v: number | null | undefined, signed = false): string => v === null || v === undefined ? "" : (signed && v > 0 ? "+" : "") + String(v).replace("-", "−");
    const sk = skillLines(this.actor), skillRows = new Map(raw.skills.map(r => [r.id, r]));
    const isShown = (id: string): boolean => { const r = skillRows.get(id); return !!r && (r.trained === true || (r.ranks ?? 0) !== 0 || (r.base ?? 0) !== 0); };
    const abilityName = (a: string): string => game.i18n.localize(`DNDCONCEPT.Ability.${a}`);
    const npc = {
      level: raw.identity.level ?? "", ac: num(d?.ac.value), touch: num(d?.touchAC.value), hp: num(raw.hp.current), hpMax: num(d?.hpMax.value),
      initiative: num(d?.initiative.value, true), bba: num(d?.bba.value, true), speed: num(d?.speed.value), rm: String(this.actor.system.traits?.rm ?? raw.magicResistance ?? 0),
      saves: (["fortitude", "reflex", "will"] as const).map(id => ({ id, label: `DNDCONCEPT.Stat.${id}`, value: num(d?.[id].value, true) })),
      abilities: ABILITIES.map(id => ({ id, label: `DNDCONCEPT.Ability.${id}`, short: `DNDCONCEPT.AbilityShort.${id}`, score: num(d?.abilities[id].score), mod: num(d?.abilities[id].value, true) })),
      allSkills: this.#allSkills, hiddenSkills: sk.length - sk.filter(s => isShown(s.id)).length,
      skills: sk.filter(s => this.#allSkills || isShown(s.id)).map(s => ({ id: s.id, name: s.name, total: num(s.total, true), abilityLabel: abilityName(skillRows.get(s.id)?.ability ?? "str") })),
      attacks: this.actor.items.contents.filter(i => i.system.weapon?.enabled).map(i => ({ id: i.id, name: i.name, img: i.img, count: i.system.weapon.count ?? 0, sides: i.system.weapon.sides ?? 0,
        flat: i.system.weapon.flat ?? 0, damageType: i.system.weapon.damageType ?? "", attackBonus: i.system.weapon.attackBonus ?? 0 }))
    };
    const icons: Record<string, string> = { main: "fa-skull", inventory: "fa-suitcase", spells: "fa-wand-magic-sparkles", effects: "fa-sun", notes: "fa-book-open" };
    const tabs = Object.fromEntries(Object.entries(context.tabs as Record<string, object> ?? {}).map(([id, tab]) => [id, { ...tab, icon: icons[id] }]));
    return { ...context, tabs, npc };
  }

  protected override async _onRender(context: Record<string, unknown>, options: Record<string, unknown>): Promise<void> {
    await super._onRender(context, options);
    const root = this.element;
    root.querySelector<HTMLElement>("[data-npc-portrait]")?.addEventListener("click", () => {
      if (!this.isEditable) return;
      new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.actor.img ?? "", document: this.actor,
        callback: (path: string) => { void this.actor.update({ img: path }); } }).browse();
    });
    for (const el of root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[data-npc], [data-npc-text], [data-npc-num], [data-item-num], [data-item-text]")) {
      el.addEventListener("keydown", ev => { if ((ev as KeyboardEvent).key === "Enter" && el.tagName === "INPUT") (el as HTMLInputElement).blur(); });
      el.addEventListener("change", () => { void this.#commit(el).catch(error => { ui.notifications?.warn(game.i18n.localize(error instanceof Error ? error.message : "DNDCONCEPT.ErrorInteger")); void this.render({ force: true }); }); });
    }
  }

  protected override _onClickAction(event: PointerEvent, target: HTMLElement): void {
    const action = target.dataset.action ?? "";
    if (action === "npcAddAttack") { event.preventDefault(); void this.#addAttack(); return; }
    if (action === "npcAddSkill") { event.preventDefault(); void this.#addSkill(); return; }
    if (action === "npcToggleSkills") { event.preventDefault(); this.#allSkills = !this.#allSkills; void this.render({ force: true }); return; }
    if (action === "npcDelSkill") { event.preventDefault(); void this.#delSkill(target.dataset.rowId ?? ""); return; }
    super._onClickAction(event, target);
  }

  /** Lê o número digitado (aceita «+3», «−2», vírgula decimal). */
  static #parse(text: string): number { const n = Number(text.trim().replace("−", "-").replace(",", ".").replace(/^\+/, "")); if (text.trim() === "" || !Number.isFinite(n)) throw new Error("DNDCONCEPT.ErrorInteger"); return n; }

  async #commit(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): Promise<void> {
    if (!this.isEditable) return;
    const ds = el.dataset, val = el.value, actor = this.actor;
    const d = actor.system.derived as ActorDerived, raw = actor.system.toObject() as unknown as ActorData;
    const parse = ConceptNpcSheet.#parse;
    if (ds.itemId) {
      const item = actor.items.get(ds.itemId); if (!item) return;
      if (ds.itemNum) { const n = parse(val); if (!Number.isSafeInteger(n) || n < 0 && !/flat|attackBonus/.test(ds.itemNum)) throw new Error("DNDCONCEPT.ErrorInteger"); await item.update({ [ds.itemNum]: n }); }
      else if (ds.itemText) await item.update({ [ds.itemText]: val });
      return;
    }
    if (ds.npcText) { await actor.update({ [ds.npcText]: val }); return; }
    if (ds.npcNum) { const n = parse(val); if (!Number.isSafeInteger(n) || n < 0) throw new Error("DNDCONCEPT.ErrorInteger"); await actor.update({ [ds.npcNum]: n }); return; }
    const field = ds.npc ?? "";
    if (field === "level") { const n = parse(val); if (!Number.isSafeInteger(n) || n < 1 || n > 20) throw new Error("DNDCONCEPT.ErrorLevel"); await actor.update(levelKeepPatch(raw, n)); return; }
    if (field === "hpCurrent") { await actor.update({ "system.hp.current": Math.round(parse(val)) }); return; }
    const n = parse(val);
    let patch: Patch = {};
    if (field === "ac") patch = acPatch(d, raw, n);
    else if (field === "touchAC") patch = touchPatch(d, raw, n);
    else if (field === "hpMax") { patch = hpPatch(d, raw, n); if (raw.hp.current === null) patch["system.hp.current"] = Math.round(n); }
    else if (field === "save") patch = savePatch(d, raw, ds.id as "fortitude" | "reflex" | "will", n);
    else if (field === "initiative") patch = initiativePatch(d, raw, n);
    else if (field === "bba") patch = bbaPatch(d, raw, n);
    else if (field === "speed") { if (n < 0) throw new Error("DNDCONCEPT.ErrorNonNegative"); patch = { "system.bases.speed": n }; }
    else if (field === "rm") patch = rmPatch(Number(actor.system.traits?.rm ?? 0), raw.magicResistance ?? 0, n);
    else if (field === "ability") { if (n < 1 || n > 99) throw new Error("DNDCONCEPT.ErrorInteger"); patch = abilityKeepPatch(d, raw, ds.id as AbilityId, n); }
    else if (field === "skill") patch = skillPatch(raw.skills, ds.id ?? "", skillLines(actor).find(s => s.id === ds.id)?.total ?? null, n);
    if (Object.keys(patch).length) await actor.update(patch);
  }

  async #addAttack(): Promise<void> {
    if (!this.isEditable) return;
    await (this.actor as unknown as { createEmbeddedDocuments(t: string, d: object[]): Promise<unknown> }).createEmbeddedDocuments("Item", [{ name: game.i18n.localize("DNDCONCEPT.Npc.NewAttack"), type: "basic", img: "icons/svg/sword.svg",
      system: { category: "equipment", description: "", gear: { kind: "weapon", weaponClass: "simple", handed: "one", group: "Arma natural" },
        weapon: { enabled: true, count: 1, sides: 6, damageType: "cortante", damageCategory: "physical", flat: 0, attackAbility: "str", damageAbility: "str", attackBonus: 0, critMin: 20, critMultiplier: 2 } } }]);
  }
  async #addSkill(): Promise<void> {
    if (!this.isEditable) return;
    const shown = new Set(this.actor.system.toObject().skills.filter(r => r.trained || (r.ranks ?? 0) !== 0 || (r.base ?? 0) !== 0).map(r => skillKey(r.name)));
    const options = SKILL_CATALOG.filter(s => !shown.has(skillKey(s.name))).map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
    const values = await foundry.applications.api.DialogV2.input({ window: { title: game.i18n.localize("DNDCONCEPT.Npc.AddSkill") }, modal: true, rejectClose: false, classes: ["dnd-concept"],
      content: `<label>${esc(game.i18n.localize("DNDCONCEPT.Npc.SkillFromBook"))}<select name="id"><option value="">—</option>${options}</select></label><label>${esc(game.i18n.localize("DNDCONCEPT.Npc.SkillCustom"))}<input name="name" type="text"></label><label>${esc(game.i18n.localize("DNDCONCEPT.Npc.SkillAbility"))}<select name="ability">${ABILITIES.map(a => `<option value="${a}">${esc(game.i18n.localize("DNDCONCEPT.Ability." + a))}</option>`).join("")}</select></label>` }) as { id?: string; name?: string; ability?: string } | null;
    if (!values) return;
    const cat = SKILL_CATALOG.find(s => s.id === values.id), name = (values.name ?? "").trim() || cat?.name || "";
    if (!name) return;
    const rows = this.actor.system.toObject().skills, same = rows.find(r => skillKey(r.name) === skillKey(name));
    if (same) same.trained = true; else rows.push({ id: foundry.utils.randomID(), name, ability: (cat?.ability ?? values.ability ?? "str") as AbilityId, ranks: 0, base: 0, notes: "", trained: true });
    await this.actor.update({ "system.skills": rows });
  }
  async #delSkill(id: string): Promise<void> {
    if (!this.isEditable) return;
    await this.actor.update({ "system.skills": this.actor.system.toObject().skills.filter(s => s.id !== id) });
  }
}

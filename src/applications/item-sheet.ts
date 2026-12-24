import { changedFields, formObject } from "./form.js";
import { ARMOR_CLASSES, AURAS, BODY_SLOTS, GEAR_BLOCKS, GEAR_KINDS, HANDEDNESS, RARITIES, WEAPON_CLASSES } from "../engine/content/gear.js";
import { choosePortrait, confirmSheetClose, discardSheetDraft, lockWhileSaving, SheetState } from "./sheet-state.js";
import type { ItemData } from "../data/contracts.js";
import { runUpgradeAction, upgradeView } from "../foundry/upgrade-ui.js";
import { exportItemFile } from "../foundry/content-io.js";
import { createSpellItem } from "../foundry/spell-items.js";
import { parseGrants } from "../engine/progression/grants.js";
import { magicDurabilityBonus, normalize as normalizeDur, hasDurability as hasDur, damage as damageDur, repair as repairDur } from "../engine/items/durability.js";
import { parseEffects } from "../engine/effects/item-effects.js";
import { findFeature, featureIdByKey } from "../foundry/feature-lookup.js";
import { itemLink, keyLink, renderRichText, resolveKeyLinks } from "../engine/content/rich-text.js";
import { diceText, parseDice } from "../engine/content/dice-text.js";
import { SIZES } from "../engine/rules.js";
import { PROFILE_TRADITIONS } from "../engine/content/lore.js";
import { ABILITY_SOURCES, DEITY_RANKS, FEAT_GROUPS, HAZARD_DELIVERY, HAZARD_TYPES, PROPERTY_TARGETS, REF_BLOCKS, REF_KINDS } from "../engine/content/lore.js";
import { validateItemChanges } from "../engine/content/item-validate.js";
import { RULE_SLOTS, RULE_ACTIONS, normalizeTag, type RuleSlot } from "../engine/combat/item-rules.js";
import { PASSIVE_SLOTS, PASSIVE_STATS } from "../engine/modifiers/from-items.js";
import { LEVEL_KEYS, SKILL_ABILITIES } from "../engine/progression/class-table.js";
import { AREA_SHAPES, ATTACK_KINDS, CAST_TIMES, DAMAGE_CATEGORIES, DURATION_KINDS, RANGES, SAVES, SAVE_EFFECTS, SCHOOLS, TRADITIONS } from "../engine/spells/spell-data.js";
import { BONUS_TYPE_IDS } from "../engine/modifiers/catalog.js";
const moveText = (v: number | null): string => (v === null ? "" : `${v} m`);
const spellOpts = (field: string, list: readonly string[], current: string | undefined) => list.map(id => ({ id, label: id === "" ? "DNDCONCEPT.Spell.Opt.none" : "DNDCONCEPT.Spell.Opt." + field + "." + id, selected: current === id }));
const signed = (n: number) => (n >= 0 ? "+" : "−") + Math.abs(n);
function ruleLine(r: RuleSlot | undefined): string {
  if (!r || r.kind === "none") return "";
  const t = (k: string, d: Record<string, unknown> = {}) => game.i18n.format("DNDCONCEPT.Combat.Rules." + k, d);
  const type = r.damageType.trim() ? " " + normalizeTag(r.damageType) : "";
  const body = r.kind === "attackBonus" ? t("SumAttack", { v: signed(r.value) }) : r.kind === "damageFlat" ? t("SumFlat", { v: signed(r.value) }) : t("SumDice", { count: r.count, sides: r.sides, type });
  const cond = [r.requireTag.trim() ? t("SumRequire", { tag: normalizeTag(r.requireTag) }) : "", r.forbidTag.trim() ? t("SumForbid", { tag: normalizeTag(r.forbidTag) }) : "",
    (r.selfRequireTag ?? "").trim() ? t("SumSelfRequire", { tag: normalizeTag(r.selfRequireTag) }) : "", (r.selfForbidTag ?? "").trim() ? t("SumSelfForbid", { tag: normalizeTag(r.selfForbidTag) }) : "",
    (r.onlyAction ?? "any") !== "any" ? t("SumAction", { action: game.i18n.localize("DNDCONCEPT.Combat.Rules.ActionOption." + r.onlyAction) }) : "",
    (r.weaponDamageType ?? "").trim() ? t("SumWeaponType", { type: normalizeTag(r.weaponDamageType) }) : ""].filter(Boolean);
  return cond.length ? body + " · " + cond.join(" · ") : body;
}
const BaseSheet = foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2);
const loreOpts = (key: string, list: readonly string[], current: string | undefined): { id: string; label: string; selected: boolean }[] =>
  list.map(id => ({ id, label: "DNDCONCEPT.Lore." + key + "Option." + (id || "none"), selected: (current ?? "") === id }));
/** Resumo da magia no modo de jogo (só campos preenchidos). */
function spellSummary(saved: ItemData): { label: string; value: string }[] {
  const s = saved.spellData; if (saved.category !== "spell" || !s) return [];
  const L = (k: string): string => game.i18n.localize(k.startsWith("Lore.") ? "DNDCONCEPT." + k : "DNDCONCEPT.Spell.Form." + k), O = (f: string, v: string): string => v ? game.i18n.localize("DNDCONCEPT.Spell.Opt." + f + "." + v) : "";
  const rows: [string, string][] = [["Circle", game.i18n.format("DNDCONCEPT.Spell.CircleN", { n: s.circle })], ["School", O("school", s.school)], ["Tradition", O("tradition", s.tradition)], ["Descriptors", s.descriptors], ["Lore.Classes", saved.profile?.classes ?? ""],
    ["Range", s.range === "meters" ? s.rangeMeters + " m" : O("range", s.range)], ["AreaShape", s.areaShape !== "none" ? `${O("areaShape", s.areaShape)} ${s.areaMeters} m` : ""], ["Save", s.save !== "none" ? `${O("save", s.save)} (${O("saveEffect", s.saveEffect)})` : ""],
    ["DmgDice", (s.damage.count || s.damage.flat || s.damage.flatPerLevel) ? [[s.damage.count ? diceText(s.damage.count, s.damage.sides) : "", s.damage.perLevel ? `+${s.damage.perLevel}/nível` : "", s.damage.cap ? `máx. ${s.damage.cap}d${s.damage.sides}` : "", s.damage.flat ? `+${s.damage.flat}` : "", s.damage.flatPerLevel ? `+${s.damage.flatPerLevel}/nível${s.damage.flatCap ? ` (máx. +${s.damage.flatCap})` : ""}` : "", s.damage.type].filter(Boolean).join(" "), ...(s.damageExtra ?? []).map(x => [x.count ? diceText(x.count, x.sides) : "", x.flat ? `+${x.flat}` : "", x.flatPerLevel ? `+${x.flatPerLevel}/nível${x.flatCap ? ` (máx. +${x.flatCap})` : ""}` : "", x.type].filter(Boolean).join(" "))].join(" e ") : ""], ["Lore.MaterialText", saved.profile?.materialText ?? ""]];
  const SHORT: Record<string, string> = { Circle: "SummaryCircle", DmgDice: "SummaryDamage" };
  return rows.filter(r => r[1]).map(r => ({ label: SHORT[r[0]] ? game.i18n.localize("DNDCONCEPT.Spell." + SHORT[r[0]]) : L(r[0]), value: r[1] }));
}
function profileSummary(saved: ItemData): { label: string; value: string }[] {
  const p = saved.profile, L = (k: string): string => game.i18n.localize("DNDCONCEPT.Lore." + k); if (!p) return [];
  const rows: [string, string][] = saved.category === "race" ? [["RaceSubtype", p.subtype], ["Profs", p.profs], ["MoveLand", moveText(p.moveLand)], ["MoveFly", moveText(p.moveFly)], ["MoveSwim", moveText(p.moveSwim)], ["MoveClimb", moveText(p.moveClimb)], ["Senses", p.senses], ["RmBase", p.rmBase === null ? "" : p.rmBase + (p.rmAbility ? " + mod. " + game.i18n.localize("DNDCONCEPT.AbilityShort." + p.rmAbility) : "") + (p.rmHalfLevel ? " + ½ nível" : "")], ["HitDie", p.hitDie === null ? "" : "d" + p.hitDie], ["Size", p.size ? game.i18n.localize("DNDCONCEPT.SizeLabel." + p.size) : ""], ["Speed", p.speed], ["Age", p.age], ["Body", p.body], ["Languages", p.languages]]
    : saved.category === "class" ? [["Proficiency", p.proficiency], ["Profs", p.profs], ["StartingWealth", p.startingWealth], ["Tradition", p.tradition ? game.i18n.localize("DNDCONCEPT.Lore.TraditionOption." + p.tradition) : ""]]
    : saved.category === "spell" ? [["MaterialText", p.materialText], ["Classes", p.classes]] : [];
  return rows.filter(r => r[1]).map(r => ({ label: L(r[0]), value: r[1] }));
}
/** Resumo do modo de jogo para talento e referência: só campos preenchidos. */
function loreSummary(saved: ItemData): { label: string; value: string }[] {
  const L = (k: string): string => game.i18n.localize("DNDCONCEPT.Lore." + k), O = (k: string, v: string): string => v ? game.i18n.localize("DNDCONCEPT.Lore." + k + "Option." + v) : "";
  const rows: [string, string][] = [];
  if (saved.category === "feature") { const r = saved.refData; rows.push(["AbilitySource", O("AbilitySource", r.abilitySource)], ["SourceName", r.sourceName], ["Level", r.level === null ? "" : String(r.level)]); }
  if (saved.category === "feat") { const f = saved.featData; rows.push(["FeatGroup", O("FeatGroup", f.group)], ["Prerequisite", f.prerequisite], ["Classes", f.classes], ["Races", f.races], ["Skill", f.skill]); }
  if (saved.category === "reference") { const r = saved.refData; rows.push(["RefKind", O("RefKind", r.kind)]);
    if (r.kind === "background") rows.push(["Skills", r.skills]);
    if (r.kind === "deity") rows.push(["DeityRank", O("DeityRank", r.deityRank)], ["Alignment", r.alignment], ["Domains", r.domains]);
    if (r.kind === "domain") rows.push(["GrantedPower", r.grantedPower], ["CircleSpells", r.circleSpells]);
    if (r.kind === "hazard") rows.push(["HazardType", O("HazardType", r.hazardType)], ["Delivery", O("Delivery", r.delivery)], ["SaveDc", r.saveDc === null ? "" : String(r.saveDc)], ["Duration", r.duration], ["Effect", r.effect], ["Sequela", r.sequela], ["Cost", r.cost]);
    if (r.kind === "property") rows.push(["PropertyTarget", O("PropertyTarget", r.propertyTarget)], ["Aura", r.aura ? game.i18n.localize("DNDCONCEPT.Gear.AuraOption." + r.aura) : ""], ["Requirement", r.requirement]);
    if (r.kind === "teamBenefit") rows.push(["LeaderPrereq", r.leaderPrereq], ["MemberPrereq", r.memberPrereq]);
    if (r.kind === "condition") rows.push(["Family", r.family], ["Degree", r.degree === null ? "" : String(r.degree)]);
    if (r.kind === "ability") rows.push(["AbilitySource", O("AbilitySource", r.abilitySource)], ["SourceName", r.sourceName], ["Level", r.level === null ? "" : String(r.level)]); }
  return rows.filter(r => r[1]).map(r => ({ label: L(r[0]), value: r[1] }));
}
const gearOpts = (key: string, list: readonly string[], current: string | undefined): { id: string; label: string; selected: boolean }[] =>
  list.map(id => ({ id, label: "DNDCONCEPT.Gear." + key + "Option." + (id || "none"), selected: (current ?? "") === id }));
/** Linhas do modo de jogo: só campos preenchidos e que pertencem ao subtipo salvo. */
function gearSummary(g: ItemData["gear"] | undefined, quantity: number | null | undefined, weight: number | null | undefined, w?: ItemData["weapon"]): { label: string; value: string }[] {
  if (!g) return [];
  const L = (k: string): string => game.i18n.localize("DNDCONCEPT.Gear." + k), O = (k: string, v: string): string => v ? game.i18n.localize("DNDCONCEPT.Gear." + k + "Option." + v) : "";
  const rows: [string, string][] = [["Kind", O("Kind", g.kind || "none")], ["Rarity", O("Rarity", g.rarity)], ["Aura", O("Aura", g.aura)]];
  if ((GEAR_BLOCKS.slot as readonly string[]).includes(g.kind)) rows.push(["Slot", O("Slot", g.bodySlot)]);
  rows.push(["Group", g.group], ["Material", g.material], ["Enhancement", g.enhancement ? "+" + g.enhancement : ""], ["Properties", g.properties]);
  if (g.kind === "weapon") rows.push(["WeaponClass", O("WeaponClass", g.weaponClass)], ["Handed", O("Handed", g.handed)], ["DiceMedium", w ? [diceText(w.count, w.sides), w.damageType, w.flat ? (w.flat > 0 ? "+" : "") + w.flat : ""].filter(Boolean).join(" ") : ""], ["Crit", w ? `${w.critMin === 20 ? "20" : w.critMin + "-20"} ×${w.critMultiplier}` : ""], ["DamageLarge", g.damageLarge], ["Range", g.rangeText], ["Throw", g.throwText], ["Special", g.special], ["Mastery", g.mastery]);
  if (g.kind === "armor" || g.kind === "shield") { if (g.kind === "armor") rows.push(["ArmorClass", O("ArmorClass", g.armorClass)]);
    rows.push(["ArmorBonus", g.armorBonus === null ? "" : String(g.armorBonus)], ["MaxDex", g.maxDex === null ? "" : String(g.maxDex)], ["CheckPenalty", g.checkPenalty === null ? "" : String(g.checkPenalty)], ["SpellFailure", g.spellFailure], ["SpeedPenalty", g.speedPenalty], ["StrengthReq", g.strengthReq === null ? "" : String(g.strengthReq)], ["Metal", g.metal ? game.i18n.localize("DNDCONCEPT.Yes") : ""]); }
  if (g.kind === "consumable") rows.push(["Effect", g.effect], ["SpellRef", g.spellRef], ["Charges", g.charges === null ? "" : g.charges + (g.chargesMax === null ? "" : " / " + g.chargesMax)]);
  rows.push(["Price", g.price], ["Qty", quantity ? String(quantity) : ""], ["Weight", weight ? String(weight) : ""]);
  return rows.filter(r => r[1]).map(r => ({ label: L(r[0]), value: r[1] }));
}
function durabilityView(raw: unknown): { text: string } {
  const d = normalizeDur(raw), tr = (k: string, o?: Record<string, unknown>): string => o ? game.i18n.format("DNDCONCEPT.Durability." + k, o) : game.i18n.localize("DNDCONCEPT.Durability." + k);
  if (!hasDur(d)) return { text: d.hardness > 0 ? `${tr("Hardness")} ${d.hardness}` : tr("None") };
  return { text: tr("Line", { hp: d.hp ?? 0, max: d.hpMax ?? 0, hard: d.hardness }) + ((d.hp ?? 0) <= 0 ? tr("Destroyed") : "") };
}
export class ConceptItemSheet extends BaseSheet {
  static override DEFAULT_OPTIONS = {
    classes: ["dnd-concept", "concept-item"], position: { width: 620, height: 650 },
    viewPermission: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER,
    window: { resizable: true }, form: { submitOnChange: false, closeOnSubmit: false }
  };
  static override PARTS = { body: { template: "systems/dnd-concept/templates/ui/item.hbs", scrollable: [".concept-item-body"] } };
  static override TABS = { primary: { initial: "description", tabs: [
    { id: "description", label: "DNDCONCEPT.Item.TabDescription" }, { id: "details", label: "DNDCONCEPT.Item.TabDetails" }, { id: "rules", label: "DNDCONCEPT.Item.TabRules" },
    { id: "upgrades", label: "DNDCONCEPT.Upgrades.Tab" }
  ] } };
  #snapshot: Record<string, unknown> = {};
  #state = new SheetState();
  #saving = false;
  #busy = false;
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
  protected override async _onRender(context: Record<string, unknown>, options: Record<string, unknown>): Promise<void> {
    await super._onRender(context, options);
    this.#bindGearKind(); this.#bindRefKind(); this.#bindLinkInserter(); this.#bindDurability();
    if (!this.#saving) this.#state.bind(this.element, () => this.isEditable);
    else lockWhileSaving(this.element);
    if (!this.isEditable) this.element.querySelectorAll<HTMLInputElement | HTMLButtonElement>(".concept-shell input, .concept-shell select, .concept-shell textarea, .concept-shell button:not([data-action=\"tab\"])")
      .forEach(control => { control.disabled = true; });
  }
  protected override async _prepareContext(options: Record<string, unknown>): Promise<Record<string, unknown>> {
    const context = await super._prepareContext(options);
    const current = this.item.toObject();
    this.#snapshot = this.#state.sync(current, this.isEditable);
    const data = this.#snapshot.system as ItemData;
    const saved = current.system as ItemData;
    const tabIcons: Record<string, string> = { description: "fa-book-open", details: "fa-list", rules: "fa-gears", upgrades: "fa-wand-sparkles" };
    const upgrades = saved.category === "equipment" ? upgradeView({ id: this.item.id, name: this.item.name, isOwner: this.item.isOwner, system: saved, update: (d: Record<string, unknown>) => this.item.update(d) } as never) : null;   // ADR-086: só arma, armadura e escudo
    const tabs = Object.fromEntries(Object.entries(context.tabs as Record<string, object> ?? {}).filter(([id]) => id !== "upgrades" || upgrades).map(([id, tab]) => [id, { ...tab, icon: tabIcons[id] }]));
    const descriptionHtml = await foundry.applications.ux.TextEditor.implementation.enrichHTML(renderRichText(resolveKeyLinks(saved.description ?? "", featureIdByKey)), { secrets: false });
    const linkNames = [...new Set(game.items.map(i => i.name))].sort((x, y) => x.localeCompare(y, "pt-BR")).slice(0, 5000);
    const grantsApply = saved.category === "class" || saved.category === "race";
    const grantLines = grantsApply ? parseGrants(saved.grants ?? "").grants.map(g => { const it = findFeature(g.id); return it ? `- ${itemLink(it.id, it.name)} — ${game.i18n.format("DNDCONCEPT.Grants.AtLevel", { n: g.level })}` : `- ${game.i18n.localize("DNDCONCEPT.Grants.Missing")} (${g.id}@${g.level})`; }) : [];
    const grantsHtml = grantsApply ? await foundry.applications.ux.TextEditor.implementation.enrichHTML(renderRichText(grantLines.join("\n") || game.i18n.localize("DNDCONCEPT.Grants.None")), { secrets: false }) : "";
    const effectsIssues = parseEffects(saved.effects ?? "").errors;
    return { ...context, effectsIssues, descriptionHtml, linkNames, grantsApply, grantsHtml, tabs, item: { name: current.name, img: current.img }, formItem: { name: this.#snapshot.name, img: this.#snapshot.img }, system: data, saved, editing: this.isEditable && this.#state.editing,
      categoryOptions: ["physical", "elemental", "other"].map(id => ({ id, label: "DNDCONCEPT.Combat.Category." + id, selected: data.weapon.damageCategory === id })),
      abilityOptions: ["str", "dex"].map(id => ({ id, label: "DNDCONCEPT.Ability." + id, selected: data.weapon.attackAbility === id })),
      damageAbilityOptions: ["none", "str", "str15"].map(id => ({ id, label: "DNDCONCEPT.Combat.DamageAbilityOption." + id, selected: (data.weapon.damageAbility ?? "none") === id })),
      ruleSlots: RULE_SLOTS.map((key, i) => { const r = data.rules?.[key]; return { key, n: i + 1, data: r,
        kindOptions: ["none", "attackBonus", "damageFlat", "damageDice"].map(id => ({ id, label: "DNDCONCEPT.Combat.Rules.KindOption." + id, selected: r?.kind === id })),
        actionOptions: RULE_ACTIONS.map(id => ({ id, label: "DNDCONCEPT.Combat.Rules.ActionOption." + id, selected: (r?.onlyAction ?? "any") === id })),
        categoryOptions: ["physical", "elemental", "other"].map(id => ({ id, label: "DNDCONCEPT.Combat.Category." + id, selected: r?.damageCategory === id })), isDice: r?.kind === "damageDice", isNumber: r?.kind === "attackBonus" || r?.kind === "damageFlat" }; }),
      passiveSlots: PASSIVE_SLOTS.map((key, i) => { const p = data.passive?.[key]; return { key, n: i + 1, data: p,
        statOptions: PASSIVE_STATS.map(id => ({ id, label: id === "none" ? "DNDCONCEPT.Combat.Rules.KindOption.none" : "DNDCONCEPT.Stat." + id, selected: p?.stat === id })),
        typeOptions: BONUS_TYPE_IDS.map(id => ({ id, label: "DNDCONCEPT.BonusType." + id, selected: p?.bonusType === id })) }; }),
      activeOptions: ["auto", "on", "off"].map(id => ({ id, label: "DNDCONCEPT.Passive.ActiveOption." + id, selected: (data.passive?.active ?? "auto") === id })),
      passiveSummary: PASSIVE_SLOTS.map(key => { const p = saved.passive?.[key]; return p && p.stat !== "none" ? game.i18n.format("DNDCONCEPT.Passive.SummaryLine", { type: game.i18n.localize("DNDCONCEPT.BonusType." + p.bonusType), value: p.value, stat: game.i18n.localize("DNDCONCEPT.Stat." + p.stat) }) : ""; }).filter(Boolean),
      durabilityView: durabilityView(saved.durability), magicDurability: (() => { const b = magicDurabilityBonus(String((saved as { gear?: { rarity?: string } }).gear?.rarity ?? "")); return b ? game.i18n.format("DNDCONCEPT.Durability.MagicBonus", b) : ""; })(), upgrades,
      isEquipment: data.category === "equipment", isFeat: data.category === "feat", isReference: data.category === "reference",
      loreSel: { featGroup: loreOpts("FeatGroup", FEAT_GROUPS, data.featData?.group), refKind: loreOpts("RefKind", REF_KINDS, data.refData?.kind), deityRank: loreOpts("DeityRank", DEITY_RANKS, data.refData?.deityRank), hazardType: loreOpts("HazardType", HAZARD_TYPES, data.refData?.hazardType), delivery: loreOpts("Delivery", HAZARD_DELIVERY, data.refData?.delivery),
        propertyTarget: loreOpts("PropertyTarget", PROPERTY_TARGETS, data.refData?.propertyTarget), aura: gearOpts("Aura", AURAS, data.refData?.aura), abilitySource: loreOpts("AbilitySource", ABILITY_SOURCES, data.refData?.abilitySource) },
      loreSummary: loreSummary(saved), isFeature: data.category === "feature",
      profileSel: { size: ["", ...SIZES].map(id => ({ id, label: "DNDCONCEPT.SizeLabel." + (id || "unknown"), selected: (data.profile?.size ?? "") === id })), tradition: loreOpts("Tradition", PROFILE_TRADITIONS, data.profile?.tradition) },
      profileSummary: profileSummary(saved),
      gearSel: { rarity: gearOpts("Rarity", RARITIES, data.gear?.rarity), aura: gearOpts("Aura", AURAS, data.gear?.aura), bodySlot: gearOpts("Slot", BODY_SLOTS, data.gear?.bodySlot), weaponClass: gearOpts("WeaponClass", WEAPON_CLASSES, data.gear?.weaponClass), handed: gearOpts("Handed", HANDEDNESS, data.gear?.handed), armorClass: gearOpts("ArmorClass", ARMOR_CLASSES, data.gear?.armorClass) },
      gearSummary: gearSummary(saved.gear, saved.quantity, saved.weight, saved.weapon),
      weaponDice: diceText(data.weapon?.count, data.weapon?.sides), spellDice: diceText(data.spellData?.damage?.count, data.spellData?.damage?.sides), spellSummary: spellSummary(saved),
      gearKindOptions: GEAR_KINDS.map(id => ({ id, label: "DNDCONCEPT.Gear.KindOption." + (id || "none"), selected: (data.gear?.kind ?? "") === id })),
      gearKindLabel: game.i18n.localize("DNDCONCEPT.Gear.KindOption." + (saved.gear?.kind || "none")),
      rmAbilityOptions: (["str", "dex", "con", "int", "wis", "cha"] as const).map(id => ({ id, label: game.i18n.localize("DNDCONCEPT.Ability." + id), selected: data.profile?.rmAbility === id })),
      isClass: data.category === "class", isRace: data.category === "race", hasRaceData: data.category === "race" || data.category === "subtype", isSubtype: data.category === "subtype", isBackground: data.category === "background", isLanguage: data.category === "language", isSpell: data.category === "spell",
      castAbilityOptions: [{ id: "", label: "DNDCONCEPT.Spell.Opt.none", selected: !data.classData?.castAbility }, ...SKILL_ABILITIES.map(id => ({ id, label: "DNDCONCEPT.Ability." + id, selected: data.classData?.castAbility === id }))],
      spellSelects: { school: spellOpts("school", ["", ...SCHOOLS], data.spellData?.school), tradition: spellOpts("tradition", ["", ...TRADITIONS], data.spellData?.tradition), castTime: spellOpts("castTime", CAST_TIMES, data.spellData?.castTime),
        range: spellOpts("range", RANGES, data.spellData?.range), areaShape: spellOpts("areaShape", AREA_SHAPES, data.spellData?.areaShape), durationKind: spellOpts("durationKind", DURATION_KINDS, data.spellData?.durationKind),
        attack: spellOpts("attack", ATTACK_KINDS, data.spellData?.attack), save: spellOpts("save", SAVES, data.spellData?.save), secondSave: spellOpts("save", SAVES, data.spellData?.secondSave), saveEffect: spellOpts("saveEffect", SAVE_EFFECTS, data.spellData?.saveEffect), damageCategory: spellOpts("damageCategory", DAMAGE_CATEGORIES, data.spellData?.damage?.category) },
      classLevels: LEVEL_KEYS.map((key, i) => ({ key, n: i + 1, row: data.classData?.levels?.[key], saved: saved.classData?.levels?.[key] })),
      skillAbilityOptions: SKILL_ABILITIES.map(id => ({ id, label: "DNDCONCEPT.Ability." + id, selected: data.classData?.skillPointsAbility === id })),
      raceFields: ["dvBonus", "str", "dex", "con", "int", "wis", "cha", "talentBonus", "bbaBonus", "fortitude", "reflex", "will"].map(id => ({ id, label: "DNDCONCEPT.RaceData." + id, value: (data.raceData as unknown as Record<string, number> | undefined)?.[id] ?? 0 })),
      ruleSummary: RULE_SLOTS.map(key => ruleLine(saved.rules?.[key])).filter(Boolean),
      categoryLabel: game.i18n.localize(`DNDCONCEPT.Category.${saved.category}`),
      categories: ["equipment", "feature", "feat", "spell", "class", "race", "reference", "subtype", "background", "language", "deity", "social", "deity", "social"].map(id => ({
        id, label: game.i18n.localize(`DNDCONCEPT.Category.${id}`), selected: data.category === id
      })) };
  }
  /** Ficha única de equipamento: o subtipo escolhido mostra só os blocos que lhe pertencem (sem recarregar). */
  #bindGearKind(): void {
    const select = this.element.querySelector<HTMLSelectElement>('select[name="system.gear.kind"]');
    const enabled = this.element.querySelector<HTMLInputElement>('input[name="system.weapon.enabled"]');
    const apply = (): void => {
      const kind = select?.value ?? "";
      this.element.querySelectorAll<HTMLElement>("[data-gear-block]").forEach(el => {
        const block = el.dataset.gearBlock ?? "";
        const kinds = (GEAR_BLOCKS[block] ?? []) as readonly string[];
        el.hidden = !(kinds.includes(kind) || (block === "weapon" && enabled?.checked === true));
      });
      this.element.querySelectorAll<HTMLElement>("[data-armor-only]").forEach(el => { el.hidden = kind === "shield"; });
    };
    select?.addEventListener("change", apply); enabled?.addEventListener("change", apply); apply();
  }
  /** Ficha de referência: o subtipo escolhido mostra só os campos dele. */
  /** Botão "Inserir link": coloca "@UUID[Item.id]{Nome}" no texto, na posição do cursor (o nome precisa ser único no mundo). */
  #bindLinkInserter(): void {
    const box = this.element.querySelector<HTMLInputElement>("[data-link-name]"), btn = this.element.querySelector<HTMLButtonElement>("[data-link-insert]"), area = this.element.querySelector<HTMLTextAreaElement>("textarea[name=\"system.description\"]");
    if (!box || !btn || !area) return;
    btn.addEventListener("click", () => {
      const found = game.items.filter(i => i.name === box.value.trim());
      if (found.length !== 1) { ui.notifications.warn(game.i18n.format(found.length ? "DNDCONCEPT.LinkAmbiguous" : "DNDCONCEPT.LinkNotFound", { name: box.value })); return; }
      const token = found[0]!.system.refData?.key ? keyLink(found[0]!.system.refData.key, found[0]!.name) : itemLink(found[0]!.id, found[0]!.name), at = area.selectionStart ?? area.value.length;
      area.value = area.value.slice(0, at) + token + area.value.slice(area.selectionEnd ?? at); area.focus(); area.setSelectionRange(at + token.length, at + token.length);
      area.dispatchEvent(new Event("input", { bubbles: true })); box.value = "";
    });
  }
  #bindRefKind(): void {
    const select = this.element.querySelector<HTMLSelectElement>('select[name="system.refData.kind"]');
    const apply = (): void => this.element.querySelectorAll<HTMLElement>("[data-ref-block]").forEach(el => {
      el.hidden = !((REF_BLOCKS[el.dataset.refBlock ?? ""] ?? []) as readonly string[]).includes(select?.value ?? "");
    });
    select?.addEventListener("change", apply); apply();
  }
  /** Botões de dano/conserto do objeto: mexem direto no item (como o PV da ficha), sem passar pelo botão Salvar. */
  #bindDurability(): void {
    this.element.querySelectorAll<HTMLButtonElement>("button[data-durability]").forEach(btn => btn.addEventListener("click", ev => {
      ev.preventDefault(); if (!this.isEditable) return;
      void (async () => {
        const tr = (k: string, o?: Record<string, unknown>): string => o ? game.i18n.format("DNDCONCEPT.Durability." + k, o) : game.i18n.localize("DNDCONCEPT.Durability." + k), dmg = btn.dataset.durability === "damage";
        const form = await foundry.applications.api.DialogV2.input({ window: { title: tr(dmg ? "AmountTitle" : "RepairTitle") }, modal: true, rejectClose: false, ok: { label: tr(dmg ? "Damage" : "Repair") },
          content: `<div class="form-group"><label>${tr("AmountLabel")}</label><input type="number" name="n" min="0" step="1" value="1" autofocus></div>${dmg ? `<div class="form-group"><label>${tr("ApplyHardness")}</label><input type="checkbox" name="hard" checked></div>` : ""}` }) as { n?: number; hard?: boolean } | null;
        if (!form) return;
        const cur = normalizeDur(this.item.system.durability), res = dmg ? damageDur(cur, Number(form.n ?? 0), form.hard !== true) : repairDur(cur, Number(form.n ?? 0));
        await this.item.update({ "system.durability": res.durability });
        await (foundry.documents.ChatMessage as unknown as { create(d: object): Promise<unknown> }).create({ content: `<p>${tr("Result", { name: this.item.name, applied: res.applied, kind: tr(dmg ? "KindDamage" : "KindRepair"), hp: res.durability.hp ?? 0, max: res.durability.hpMax ?? 0 })}${res.destroyed ? tr("Destroyed") : ""}</p>` });
      })();
    }));
  }
  protected override _processFormData(_event: SubmitEvent | null, form: HTMLFormElement,
    data: foundry.applications.api.FormDataExtended): Record<string, unknown> {
    const out = foundry.utils.expandObject(formObject(form, data)) as { system?: { weapon?: Record<string, unknown>; spellData?: { damage?: Record<string, unknown> }; gear?: { kind?: string } } };
    const bad = (key: string): void => ui.notifications.error(game.i18n.format("DNDCONCEPT.Combat.BadDice", { text: key }));
    const w = out.system?.weapon;
    if (w && "dice" in w) { const raw = String(w.dice).trim(), p = raw === "" && out.system?.gear?.kind !== "weapon" ? null : parseDice(String(w.dice)); if (p) { w.count = p.count; w.sides = p.sides; } else if (raw !== "" || out.system?.gear?.kind === "weapon") bad(String(w.dice)); delete w.dice; }   // item que não é arma tem o campo de dano vazio: não é erro
    const d = out.system?.spellData?.damage;
    if (d && "dice" in d) { const p = parseDice(String(d.dice), true); if (p) { d.count = p.count; if (p.count) d.sides = p.sides; } else bad(String(d.dice)); delete d.dice; }
    // "É uma arma" deixou de existir: o subtipo Arma liga o ataque; outros subtipos desligam; sem subtipo mantém o que já estava.
    const kind = out.system?.gear?.kind;
    if (kind !== undefined && kind !== "") { out.system = out.system ?? {}; out.system.weapon = { ...(out.system.weapon ?? {}), enabled: kind === "weapon" }; }
    return out as Record<string, unknown>;
  }
  protected override async _processSubmitData(event: SubmitEvent, form: HTMLFormElement,
    data: Record<string, unknown>, options: Record<string, unknown> = {}): Promise<unknown> {
    if (!this.#state.allow(this.isEditable)) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorPermission"));
    if (this.#saving) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorSaving"));
    const changes = changedFields(this.#snapshot, this.item.toObject(), data);
    // F4-03: regra ou bônus inválido NÃO salva; a tela fica como está e diz o que corrigir (PT-BR).
    const problems = validateItemChanges(this.item.toObject().system as object, changes);
    if (problems.length) { ui.notifications.error(game.i18n.localize("DNDCONCEPT.Combat.Rules.NotSaved") + " " + problems.join(" ")); return undefined; }
    this.#saving = true;
    const generation = this.#state.generation;
    lockWhileSaving(this.element);
    try {
      const result = await super._processSubmitData(event, form, changes, options);
      if (!this.#state.allow(this.isEditable) || generation !== this.#state.generation) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorPermissionChanged"));
      this.#state.clear(); return result;
    } finally { this.#saving = false; await this.render({ force: true }); }
  }
  protected override _onClickAction(event: PointerEvent, target: HTMLElement): void {
    event.preventDefault();
    if (!this.#state.allow(this.isEditable) || this.#busy || this.#saving || this.#closing || event.detail > 1) return;
    if (target.dataset.action === "exportItem") { try { exportItemFile(this.item as never); } catch (e) { ui.notifications.error(e instanceof Error ? e.message : String(e)); } }
    else if (target.dataset.action === "makeScroll" || target.dataset.action === "makeWand") { void createSpellItem(this.item, target.dataset.action === "makeScroll" ? "scroll" : "wand").catch(e => ui.notifications.error(e instanceof Error ? e.message : String(e))); }
    else if (/^upgrade(Refine|Mineral|Nickname|Remove|Add)$/.test(target.dataset.action ?? "")) { this.#busy = true; void runUpgradeAction(this.item as never, target, this.element).catch(e => ui.notifications.error(e instanceof Error ? e.message : String(e))).finally(() => { this.#busy = false; void this.render(); }); }
    else if (target.dataset.action === "toggleEdit") this.#state.toggle(this.element, this.isEditable);
    else if (target.dataset.action === "choosePortrait") {
      this.#busy = true;
      const generation = this.#state.generation;
      void choosePortrait(this.element, this.item, () => this.#state.allow(this.isEditable) && generation === this.#state.generation && !this.#saving)
        .catch(error => ui.notifications.error(error.message)).finally(() => { this.#busy = false; });
    } else if (target.dataset.action === "discardChanges") {
      this.#busy = true;
      void discardSheetDraft(this.#state, () => this.isEditable, () => this.render({ force: true }))
        .catch(error => ui.notifications.error(error.message)).finally(() => { this.#busy = false; });
    }
  }
}

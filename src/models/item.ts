import { ABILITIES } from "../data/contracts.js";
import type { ItemData } from "../data/contracts.js";
import { SIZES } from "../engine/rules.js";
import { ABILITY_SOURCES, DEITY_RANKS, FEAT_GROUPS, HAZARD_DELIVERY, HAZARD_TYPES, PROPERTY_TARGETS, REF_KINDS, PROFILE_TRADITIONS } from "../engine/content/lore.js";
import { ARMOR_CLASSES, AURAS, BODY_SLOTS, GEAR_KINDS, HANDEDNESS, RARITIES, WEAPON_CLASSES } from "../engine/content/gear.js";
import { adjustment, decimal, integer, moveField, text } from "./fields.js";
import { RULE_SLOTS } from "../engine/combat/item-rules.js";
import { PASSIVE_SLOTS, PASSIVE_STATS } from "../engine/modifiers/from-items.js";
import { BONUS_TYPE_IDS } from "../engine/modifiers/catalog.js";
import { LEVEL_KEYS, SKILL_ABILITIES } from "../engine/progression/class-table.js";
import { AREA_SHAPES, ATTACK_KINDS, CAST_TIMES, DAMAGE_CATEGORIES, DURATION_KINDS, RANGES, SAVES, SAVE_EFFECTS, SCHOOLS, TRADITIONS } from "../engine/spells/spell-data.js";

export class ConceptItemModel extends foundry.abstract.TypeDataModel {
  declare category: ItemData["category"];
  declare quantity: ItemData["quantity"];
  declare weight: ItemData["weight"];
  declare gear: ItemData["gear"];
  declare description: string;
  declare notes: string;
  declare tags: string;
  declare grants: string;
  declare choices: string;
  declare effects: string;
  declare autoId: string;
  declare auto: string;
  declare usesSpent: number;
  declare durability: { hp: number | null; hpMax: number | null; hardness: number };
  declare weapon: ItemData["weapon"];
  declare rules: ItemData["rules"];
  declare passive: ItemData["passive"];
  declare classData: ItemData["classData"];
  declare raceData: ItemData["raceData"];
  declare source: ItemData["source"];
  declare profile: ItemData["profile"];
  declare featData: ItemData["featData"];
  declare refData: ItemData["refData"];
  declare spellData: ItemData["spellData"];

  static override defineSchema(): Record<string, foundry.data.fields.DataField> {
    const fields = foundry.data.fields;
    return {
      schemaVersion: new fields.NumberField({ required: true, initial: 1, choices: [1] }),
      category: new fields.StringField({ required: true, initial: "equipment", choices: ["equipment", "feature", "feat", "spell", "class", "race", "reference", "subtype", "background", "language", "deity", "social", "deity", "social"] }),
      weapon: new fields.SchemaField({
        enabled: new fields.BooleanField({ required: true, initial: false }),
        count: adjustment(), sides: adjustment(), damageType: text("", 64),
        damageCategory: new fields.StringField({ required: true, initial: "physical", choices: ["physical", "elemental", "other"] }),
        flat: adjustment(), attackAbility: new fields.StringField({ required: true, initial: "str", choices: ["str", "dex"] }),
        damageAbility: new fields.StringField({ required: true, initial: "none", choices: ["none", "str", "str15"] }),
        attackBonus: adjustment(), critMin: adjustment(), critMultiplier: adjustment(),
        grip: new fields.StringField({ required: true, initial: "auto", choices: ["auto", "one", "two"] }),
        size: new fields.StringField({ required: true, initial: "medium", choices: ["medium", "large"] })
      }),
      rules: new fields.SchemaField(Object.fromEntries(RULE_SLOTS.map(slot => [slot, new fields.SchemaField({
        kind: new fields.StringField({ required: true, initial: "none", choices: ["none", "attackBonus", "damageFlat", "damageDice"] }),
        value: adjustment(), count: adjustment(), sides: adjustment(), damageType: text("", 64),
        damageCategory: new fields.StringField({ required: true, initial: "physical", choices: ["physical", "elemental", "other"] }),
        requireTag: text("", 64), forbidTag: text("", 64), selfRequireTag: text("", 64), selfForbidTag: text("", 64),
        onlyAction: new fields.StringField({ required: true, initial: "any", choices: ["any", "attack", "full-attack", "charge"] }), weaponDamageType: text("", 64)
      })]))),
      passive: new fields.SchemaField({
        active: new fields.StringField({ required: true, initial: "auto", choices: ["auto", "on", "off"] }),
        ...Object.fromEntries(PASSIVE_SLOTS.map(slot => [slot, new fields.SchemaField({
          stat: new fields.StringField({ required: true, initial: "none", choices: [...PASSIVE_STATS] }),
          bonusType: new fields.StringField({ required: true, initial: "enhancement", choices: [...BONUS_TYPE_IDS] }),
          value: adjustment()
        })]))
      }),
      classData: new fields.SchemaField({
        castAbility: new fields.StringField({ required: true, blank: true, initial: "", choices: ["", ...SKILL_ABILITIES] }), prepares: new fields.BooleanField({ required: true, initial: false }), skillPointsBase: adjustment(), skillPointsAbility: new fields.StringField({ required: true, initial: "int", choices: [...SKILL_ABILITIES] }), classSkills: text("", 1000),
        levels: new fields.SchemaField(Object.fromEntries(LEVEL_KEYS.map(k => [k, new fields.SchemaField({
          bba: adjustment(), fortitude: adjustment(), reflex: adjustment(), will: adjustment(), features: text("", 400), slots: text("", 60)
        })])))
      }),
      spellData: new fields.SchemaField({
        circle: adjustment(), school: new fields.StringField({ required: true, blank: true, initial: "", choices: ["", ...SCHOOLS] }), tradition: new fields.StringField({ required: true, blank: true, initial: "", choices: ["", ...TRADITIONS] }), descriptors: text("", 200),
        castTime: new fields.StringField({ required: true, initial: "standard", choices: [...CAST_TIMES] }), verbal: new fields.BooleanField({ required: true, initial: true }), semantic: new fields.BooleanField({ required: true, initial: true }), material: new fields.BooleanField({ required: true, initial: false }),
        range: new fields.StringField({ required: true, initial: "personal", choices: [...RANGES] }), rangeMeters: adjustment(), areaShape: new fields.StringField({ required: true, initial: "none", choices: [...AREA_SHAPES] }), areaPicks: adjustment(), areaMeters: new fields.NumberField({ required: true, nullable: false, initial: 0, min: 0, validate: (v: number) => Number.isFinite(v) && Number.isInteger(v * 2), validationError: "DNDCONCEPT.ErrorInteger" }),
        durationKind: new fields.StringField({ required: true, initial: "instant", choices: [...DURATION_KINDS] }), durationValue: adjustment(), durationPerLevel: new fields.BooleanField({ required: true, initial: false }), durationSecret: new fields.BooleanField({ required: true, initial: false }),
        attack: new fields.StringField({ required: true, initial: "none", choices: [...ATTACK_KINDS] }), save: new fields.StringField({ required: true, initial: "none", choices: [...SAVES] }), saveEffect: new fields.StringField({ required: true, initial: "negates", choices: [...SAVE_EFFECTS] }),
        spellResistance: new fields.BooleanField({ required: true, initial: false }), areaTurn: new fields.BooleanField({ required: true, initial: false }),
        secondSave: new fields.StringField({ required: true, initial: "none", choices: [...SAVES] }), secondCondition: text("", 200), secondRounds: adjustment(), secondNeedsFail: new fields.BooleanField({ required: true, initial: false }),
        damage: new fields.SchemaField({ count: adjustment(), sides: new fields.NumberField({ required: true, nullable: false, initial: 6, validate: Number.isSafeInteger, validationError: "DNDCONCEPT.ErrorInteger" }), perLevel: adjustment(), fromLevel: adjustment(), cap: adjustment(), flat: adjustment(), type: text("", 40),
          category: new fields.StringField({ required: true, initial: "other", choices: [...DAMAGE_CATEGORIES] }), flatPerLevel: adjustment(), flatCap: adjustment(), flatAttr: text("", 8), requireTag: text("", 40) }),
        damageExtra: new fields.ArrayField(new fields.SchemaField({ count: adjustment(), sides: new fields.NumberField({ required: true, nullable: false, initial: 6, validate: Number.isSafeInteger, validationError: "DNDCONCEPT.ErrorInteger" }), perLevel: adjustment(), fromLevel: adjustment(), cap: adjustment(), flat: adjustment(), type: text("", 40), category: new fields.StringField({ required: true, initial: "other", choices: [...DAMAGE_CATEGORIES] }), flatPerLevel: adjustment(), flatCap: adjustment(), flatAttr: text("", 8), requireTag: text("", 40) }), { required: true, initial: [] }),
        specialistDc: adjustment(), specialistDamage: adjustment()
      }),
      raceData: new fields.SchemaField(Object.fromEntries(["dvBonus", "str", "dex", "con", "int", "wis", "cha", "talentBonus", "bbaBonus", "fortitude", "reflex", "will"].map(k => [k, adjustment()]))),
      source: text("", 96),
      profile: new fields.SchemaField({ hitDie: (((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" })))(0, 100), size: new fields.StringField({ required: true, blank: true, initial: "", choices: ["", ...SIZES] }), speed: text("", 32), age: text("", 96), body: text("", 96), languages: text("", 120), proficiency: text("", 600), profs: text("", 400),
        tradition: new fields.StringField({ required: true, blank: true, initial: "", choices: [...PROFILE_TRADITIONS] }), subtype: text("", 64), moveLand: moveField(), moveFly: moveField(), moveSwim: moveField(), moveClimb: moveField(), senses: text("", 200), rmBase: new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= 0 && v <= 99), validationError: "DNDCONCEPT.ErrorInteger" }), rmHalfLevel: new fields.BooleanField({ required: true, initial: false }), rmAbility: new fields.StringField({ required: true, blank: true, initial: "", choices: ["", ...ABILITIES] }), startingWealth: text("", 40), materialText: text("", 96), classes: text("", 200) }),
      featData: new fields.SchemaField({ group: new fields.StringField({ required: true, blank: true, initial: "", choices: [...FEAT_GROUPS] }), prerequisite: text("", 300), classes: text("", 200), races: text("", 200), skill: text("", 64) }),
      refData: new fields.SchemaField({ kind: new fields.StringField({ required: true, blank: true, initial: "", choices: [...REF_KINDS] }), skills: text("", 120), deityRank: new fields.StringField({ required: true, blank: true, initial: "", choices: [...DEITY_RANKS] }), alignment: text("", 16), domains: text("", 200), grantedPower: text("", 300), circleSpells: text("", 600),
        hazardType: new fields.StringField({ required: true, blank: true, initial: "", choices: [...HAZARD_TYPES] }), delivery: new fields.StringField({ required: true, blank: true, initial: "", choices: [...HAZARD_DELIVERY] }), saveDc: (((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" })))(0, 100), duration: text("", 32), effect: text("", 96), sequela: text("", 32), cost: text("", 32),
        propertyTarget: new fields.StringField({ required: true, blank: true, initial: "", choices: [...PROPERTY_TARGETS] }), aura: new fields.StringField({ required: true, blank: true, initial: "", choices: [...AURAS] }), requirement: text("", 96), leaderPrereq: text("", 300), memberPrereq: text("", 300), abilitySource: new fields.StringField({ required: true, blank: true, initial: "", choices: [...ABILITY_SOURCES] }), sourceName: text("", 64), key: text("", 80), level: (((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" })))(0, 100), family: text("", 48), degree: (((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" })))(0, 100) }),
      gear: new fields.SchemaField({ kind: new fields.StringField({ required: true, blank: true, initial: "", choices: [...GEAR_KINDS] }), group: text("", 64), material: text("", 64), enhancement: new fields.NumberField({ required: true, nullable: false, initial: 0, validate: (v: number) => Number.isSafeInteger(v) && v >= 0 && v <= 20, validationError: "DNDCONCEPT.ErrorInteger" }), properties: text("", 300), price: text("", 64),
        rarity: new fields.StringField({ required: true, blank: true, initial: "", choices: [...RARITIES] }), aura: new fields.StringField({ required: true, blank: true, initial: "", choices: [...AURAS] }), bodySlot: new fields.StringField({ required: true, blank: true, initial: "", choices: [...BODY_SLOTS] }), weaponClass: new fields.StringField({ required: true, blank: true, initial: "", choices: [...WEAPON_CLASSES] }), handed: new fields.StringField({ required: true, blank: true, initial: "", choices: [...HANDEDNESS] }), damageLarge: text("", 32), rangeText: text("", 32), throwText: text("", 32), special: text("", 64), mastery: text("", 96),
        armorClass: new fields.StringField({ required: true, blank: true, initial: "", choices: [...ARMOR_CLASSES] }), armorBonus: ((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" }))(0, 100), maxDex: ((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" }))(0, 100), checkPenalty: ((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" }))(-100, 100), spellFailure: text("", 32), metal: new fields.BooleanField({ required: true, initial: false }), masterwork: new fields.BooleanField({ required: true, initial: false }), speedPenalty: text("", 32), strengthReq: ((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" }))(0, 100), effect: text("", 300), charges: ((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" }))(0, 1000), chargesMax: ((min: number, max: number) => new fields.NumberField({ required: true, nullable: true, initial: null, validate: (v: number | null) => v === null || (Number.isSafeInteger(v) && v >= min && v <= max), validationError: "DNDCONCEPT.ErrorInteger" }))(0, 1000), spellRef: text("", 96) }),
      quantity: integer(), weight: decimal(), description: text("", 30000), notes: text("", 5000), tags: text("", 1000), grants: text("", 6000), choices: text("", 3000), effects: text("", 3000), autoId: text("", 80), auto: text("", 4000), usesSpent: integer(0), upgrades: new fields.SchemaField({ nickname: text("", 64), properties: new fields.ArrayField(new fields.StringField({ required: true, blank: false, nullable: false }), { required: true, initial: [] }), baseSet: new fields.BooleanField({ required: true, initial: false }), basePrice: text("", 64), baseEnhancement: new fields.NumberField({ required: true, nullable: false, initial: 0, integer: true, min: 0 }), baseMaterial: text("", 64), baseMasterwork: new fields.BooleanField({ required: true, initial: false }), baseRarity: text("", 16) }),
      durability: new fields.SchemaField({ hp: new fields.NumberField({ required: true, nullable: true, initial: null, integer: true }), hpMax: new fields.NumberField({ required: true, nullable: true, initial: null, integer: true, min: 0 }), hardness: new fields.NumberField({ required: true, nullable: false, initial: 0, integer: true, min: 0 }) })
    };
  }
}

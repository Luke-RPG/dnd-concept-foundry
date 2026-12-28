export const ABILITIES = ["str", "dex", "con", "int", "wis", "cha"] as const;
export type AbilityId = typeof ABILITIES[number];
export type OptionalNumber = number | null;
export interface Identity {
  race: string; subtype: string; className: string; level: OptionalNumber;
  size: string; alignment: string; background: string; vision: string; tags: string; height: string; bodyWeight: string;
}
export interface SkillData {
  id: string; name: string; ability: AbilityId; ranks: OptionalNumber; base: OptionalNumber; notes: string; trained: boolean;
}
export interface ResourceData { id: string; name: string; current: OptionalNumber; max: OptionalNumber }
export interface HitDieGrant {
  id: string; source: string; origin: "level" | "race" | "size" | "special";
  level: OptionalNumber; count: OptionalNumber; faces: OptionalNumber; results: number[];
  policy: "explicit" | "first" | "subsequent";
}
export interface DirectContributions {
  bbaSubtype: number; bbaOther: number; fortitude: number; reflex: number; will: number; initiative?: number;
  hpOther: number; hpOtherSource: string; hpConApplications: number; hpConSource: string;
}
export interface TempHpRow { sourceId: string; amount: number }
export interface CombatData {
  dead: boolean; critImmune: boolean; temp: TempHpRow[];
  rdAmount: number; rdExcept: string; rdExtra?: string; immune: string; vulnerable: string; resist: string;
  extraAttacks: number; twoWeapon: "off" | "none" | "two-weapon" | "two-weapon-greater";
}
import type { SpellData } from "../engine/spells/spell-data.js";
import type { ClassData, RaceData } from "../engine/progression/class-table.js";
import type { PassiveData } from "../engine/modifiers/from-items.js";
import type { ItemRules } from "../engine/combat/item-rules.js";
export interface WeaponData {
  enabled: boolean; count: number; sides: number; damageType: string; damageCategory: "physical" | "elemental" | "other";
  flat: number; attackAbility: "str" | "dex"; damageAbility: "none" | "str" | "str15"; attackBonus: number; critMin: number; critMultiplier: number;
  /** 1.8.0: empunhadura (auto = a da arma no livro) e tamanho da arma */ grip?: "auto" | "one" | "two"; size?: "medium" | "large";
}
/** Entrada só de cálculo (não persistida): limite de Destreza na CA vindo da armadura equipada. */
export interface ActorData {
  dexCap?: number | null;
  /** Mente/Sabedoria sobre Matéria: atributo cujo modificador substitui o de Con no PV do 1º nível (calculado a partir dos talentos, não persistido) */
  hpFirstLevelAbility?: "int" | "wis";
  schemaVersion: number;
  bbaMode: "auto" | "base" | "total";
  hpMode: "manual" | "grants";
  hpGrants: HitDieGrant[];
  direct: DirectContributions;
  identity: Identity;
  abilities: Record<AbilityId, { base: OptionalNumber }>;
  bases: {
    bba: OptionalNumber; fortitude: OptionalNumber; reflex: OptionalNumber; will: OptionalNumber;
    armor: OptionalNumber; shield: OptionalNumber; naturalArmor: OptionalNumber;
    deflection: OptionalNumber; luck: OptionalNumber;
    hp: OptionalNumber; hitDice: OptionalNumber; hitDie: string; speed: OptionalNumber;
  };
  hp: { current: OptionalNumber };
  stamina: { current: OptionalNumber };
  skills: SkillData[];
  inept: { physical: number; mental: number; social: number };
  magicResistance?: number; languages?: string; senses?: string; situations?: string; coins?: { cp: number; sp: number; gp: number; pp: number };
  resources: ResourceData[];
  biography: string;
  combat: CombatData;
}
export interface ItemData {
  schemaVersion: number; category: string; quantity: OptionalNumber; weight: OptionalNumber;
  description: string; notes: string; tags: string; grants: string; choices: string; effects: string; autoId: string; auto: string; usesSpent: number; durability?: { hp: number | null; hpMax: number | null; hardness: number }; upgrades?: { nickname: string; properties: string[]; baseSet: boolean; basePrice: string; baseEnhancement: number; baseMaterial: string; baseMasterwork?: boolean; baseRarity: string }; source: string; featData: import("../engine/content/lore.js").FeatData; profile: import("../engine/content/lore.js").ProfileData; refData: import("../engine/content/lore.js").RefData; gear: import("../engine/content/gear.js").GearData; weapon: WeaponData; rules: ItemRules; passive: PassiveData; classData: ClassData; raceData: RaceData; spellData: SpellData;
}

export function assertUniqueIds(rows: readonly { id: string }[]): void {
  const ids = rows.map(row => row.id);
  if (new Set(ids).size !== ids.length) throw new Error("DNDCONCEPT.ErrorDuplicateId");
}

/**
 * Dados de equipamento (0.12.0). Só classificação e anotações declarativas: NENHUM bônus é calculado a partir de refino,
 * material ou propriedade (as regras do livro para isso entram na F7 com Lucas). Bônus que valem hoje continuam nos "Bônus passivos" e nas "Regras de dano".
 */
export const GEAR_KINDS = ["", "weapon", "armor", "shield", "accessory", "consumable", "treasure", "tool", "other"] as const;
export type GearKind = (typeof GEAR_KINDS)[number];
export const RARITIES = ["", "uncommon", "rare", "veryRare", "legendary", "artifact"] as const;
export const AURAS = ["", "arcane", "divine", "sylvan", "dark"] as const;
export const BODY_SLOTS = ["", "head", "face", "neck", "shoulders", "body", "forearm", "wrists", "hands", "fingers", "waist", "feet", "garment", "trinket"] as const;
export const WEAPON_CLASSES = ["", "simple", "martial", "exotic"] as const;
export const HANDEDNESS = ["", "one", "two"] as const;
export const ARMOR_CLASSES = ["", "light", "medium", "heavy"] as const;
/** Campos de cada subtipo (ficha única de equipamento, 0.13.0). Tudo é anotação/dado do livro; nada é calculado aqui (automação vem depois do catálogo). */
export interface GearData {
  kind: GearKind; group: string; material: string; enhancement: number; properties: string; price: string;
  rarity: (typeof RARITIES)[number]; aura: (typeof AURAS)[number]; bodySlot: (typeof BODY_SLOTS)[number];
  weaponClass: (typeof WEAPON_CLASSES)[number]; handed: (typeof HANDEDNESS)[number]; damageLarge: string; rangeText: string; throwText: string; special: string; mastery: string;
  armorClass: (typeof ARMOR_CLASSES)[number]; armorBonus: number | null; maxDex: number | null; checkPenalty: number | null; spellFailure: string; speedPenalty: string; strengthReq: number | null; /** armadura/escudo com metal (Livro do Jogador, equipamento) */ metal: boolean;
  /** 1.1.0: obra-prima é separada do minério (pode haver obra-prima + um minério). */ masterwork: boolean;
  effect: string;
  charges: number | null; chargesMax: number | null; spellRef: string;
}
export const emptyGear = (): GearData => ({ kind: "", group: "", material: "", enhancement: 0, properties: "", price: "", rarity: "", aura: "", bodySlot: "", weaponClass: "", handed: "", damageLarge: "", rangeText: "", throwText: "", special: "", mastery: "", armorClass: "", armorBonus: null, maxDex: null, checkPenalty: null, spellFailure: "", speedPenalty: "", strengthReq: null, metal: false, masterwork: false, effect: "", charges: null, chargesMax: null, spellRef: "" });
/** Quais subtipos mostram cada bloco da ficha. */
export const GEAR_BLOCKS: Record<string, readonly GearKind[]> = { weapon: ["weapon"], armor: ["armor", "shield"], consumable: ["consumable"], slot: ["accessory", "armor", "shield"] };
/** Grupo de exibição no inventário. Arma marcada como arma (weapon.enabled) sempre fica em "Armas". */
export function inventoryGroup(kind: string, isWeapon: boolean): "weapons" | "armor" | "accessories" | "consumables" | "treasure" | "other" {
  if (isWeapon || kind === "weapon") return "weapons";
  if (kind === "armor" || kind === "shield") return "armor";
  if (kind === "accessory") return "accessories";
  if (kind === "consumable") return "consumables";
  if (kind === "treasure") return "treasure";
  return "other";
}

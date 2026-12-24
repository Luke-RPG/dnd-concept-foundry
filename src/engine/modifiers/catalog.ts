/** Metadados auditados; não calcula acúmulo, elegibilidade ou valores de estatística. */
export const MODIFIER_CATALOG_VERSION = 2;
export const MODIFIER_LIMITS = Object.freeze({ contributions: 256, identifierLength: 128, textLength: 512, referencePages: 256 });

/** "Sagrado" e "divino" são o MESMO tipo (decisão de Lucas, 19/12/2026): o nome mantido é Divino; dados antigos com `sacred` empilham como `divine`. */
export const canonicalBonusType = (t: string): string => (t === "sacred" ? "divine" : t);
export const BONUS_TYPE_IDS = Object.freeze([
  "alchemical", "armor", "naturalArmor", "circumstance", "competence", "deflection", "racial", "shield",
  "luck", "inherent", "insight", "enhancement", "morale", "size", "sacred", "profane",
  "divine", "food"   // v2 (ADR-063): aparecem nos textos de magias/comidas, fora da lista da p.5 dos Itens
] as const);
export type BonusTypeId = typeof BONUS_TYPE_IDS[number];
const labels = ["Alquímico", "Armadura", "Armadura natural", "Circunstância", "Competência", "Deflexão", "Racial", "Escudo",
  "Sorte", "Inerente", "Intuição", "Aprimoramento", "Moral", "Tamanho", "Sagrado", "Profano", "Divino", "Alimentício"] as const;
const reference = Object.freeze({ kind: "book" as const, bookId: "magic-items", revision: "R09", printedPage: 5 });
const referenceV2 = Object.freeze({ ...reference, decision: "ADR-063" });
export const BONUS_TYPES = Object.freeze(BONUS_TYPE_IDS.map((id, index) => Object.freeze({ id, label: labels[index]!, reference: index < 16 ? reference : referenceV2 })));
export function isBonusTypeId(value: unknown): value is BonusTypeId { return BONUS_TYPE_IDS.some(id => id === value); }

export const STAT_SELECTORS = Object.freeze([
  "ability.str.score", "ability.dex.score", "ability.con.score", "ability.int.score", "ability.wis.score", "ability.cha.score",
  "ac", "touchAC", "bba", "fortitude", "reflex", "will", "staminaMax", "hpMax", "initiative"
] as const);
export const CHECK_SELECTORS = Object.freeze(["check.ability", "check.save", "check.skill", "check.initiative"] as const);
export const MODIFIER_PHASES = Object.freeze(["stat", "check"] as const);
export type ModifierPhase = typeof MODIFIER_PHASES[number];
export type ModifierSelector = typeof STAT_SELECTORS[number] | typeof CHECK_SELECTORS[number];
export function isModifierSelector(value: unknown): value is ModifierSelector {
  return STAT_SELECTORS.some(id => id === value) || CHECK_SELECTORS.some(id => id === value);
}
export function isModifierPhase(value: unknown): value is ModifierPhase { return MODIFIER_PHASES.some(id => id === value); }
export function selectorPhase(selector: ModifierSelector): ModifierPhase {
  if (!isModifierSelector(selector)) throw new TypeError("Seletor fora da allowlist F2-01A.");
  return CHECK_SELECTORS.some(id => id === selector) ? "check" : "stat";
}

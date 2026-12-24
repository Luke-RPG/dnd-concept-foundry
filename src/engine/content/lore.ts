/**
 * Fichas dos demais tipos de item (0.14.0): talento e referência (antecedente, divindade, domínio, condição, perigo, propriedade mágica,
 * benefício de equipe, habilidade). Só dados/anotações do livro; nenhum efeito é calculado aqui (automação vem depois do catálogo).
 */
export const FEAT_GROUPS = ["", "firstLevel", "racial", "skill", "class", "cooperative", "metamagic", "general", "combat"] as const;
export interface FeatData { group: (typeof FEAT_GROUPS)[number]; prerequisite: string; classes: string; races: string; skill: string }
export const emptyFeat = (): FeatData => ({ group: "", prerequisite: "", classes: "", races: "", skill: "" });

export const REF_KINDS = ["", "background", "deity", "domain", "condition", "hazard", "property", "teamBenefit", "ability"] as const;
export const DEITY_RANKS = ["", "greater", "lesser"] as const;
export const HAZARD_TYPES = ["", "poison", "disease"] as const;
export const HAZARD_DELIVERY = ["", "ingestion", "wound", "contact", "inhalation"] as const;
export const PROPERTY_TARGETS = ["", "armorShield", "weapon"] as const;
export const ABILITY_SOURCES = ["", "class", "race", "unusual", "other"] as const;
export interface RefData {
  kind: (typeof REF_KINDS)[number];
  skills: string;                                   // antecedente: perícias que recebem o bônus
  deityRank: (typeof DEITY_RANKS)[number]; alignment: string; domains: string;   // divindade
  grantedPower: string; circleSpells: string;      // domínio
  hazardType: (typeof HAZARD_TYPES)[number]; delivery: (typeof HAZARD_DELIVERY)[number]; saveDc: number | null; duration: string; effect: string; sequela: string; cost: string; // perigo
  propertyTarget: (typeof PROPERTY_TARGETS)[number]; aura: "" | "arcane" | "divine" | "sylvan" | "dark"; requirement: string; // propriedade mágica
  leaderPrereq: string; memberPrereq: string;      // benefício de equipe
  abilitySource: (typeof ABILITY_SOURCES)[number]; sourceName: string; key: string; level: number | null;  // habilidade
  family: string; degree: number | null;           // condição (ex.: família "Medo", grau 2)
}
export const emptyRef = (): RefData => ({ kind: "", skills: "", deityRank: "", alignment: "", domains: "", grantedPower: "", circleSpells: "", hazardType: "", delivery: "", saveDc: null, duration: "", effect: "", sequela: "", cost: "",
  propertyTarget: "", aura: "", requirement: "", leaderPrereq: "", memberPrereq: "", abilitySource: "", sourceName: "", key: "", level: null, family: "", degree: null });
/** Quais subtipos de referência mostram cada bloco. */
export const REF_BLOCKS: Record<string, readonly RefData["kind"][]> = { background: ["background"], deity: ["deity"], domain: ["domain"], condition: ["condition"], hazard: ["hazard"], property: ["property"], teamBenefit: ["teamBenefit"], ability: ["ability"] };

/** Perfil descritivo de raça, classe e magia (dados do livro que não entram em nenhum cálculo ainda). */
export const PROFILE_TRADITIONS = ["", "arcane", "divine", "wild", "dark"] as const;
export interface ProfileData {
  hitDie: number | null; size: string; speed: string; age: string; body: string; languages: string; // raça
  subtype: string; moveLand: number | null; moveFly: number | null; moveSwim: number | null; moveClimb: number | null; senses: string; rmBase: number | null; rmHalfLevel: boolean; rmAbility: string; profs: string; proficiency: string; startingWealth: string; tradition: (typeof PROFILE_TRADITIONS)[number];                               // classe
  materialText: string; classes: string;                                                             // magia
}
export const emptyProfile = (): ProfileData => ({ hitDie: null, size: "", speed: "", age: "", body: "", languages: "", subtype: "", moveLand: null, moveFly: null, moveSwim: null, moveClimb: null, senses: "", rmBase: null, rmHalfLevel: false, rmAbility: "", profs: "", proficiency: "", startingWealth: "", tradition: "", materialText: "", classes: "" });

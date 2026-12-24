/**
 * F5-01 — Classe e raça/subtipo como DADOS (ADR-045). Puro: sem Foundry, sem RNG.
 * Os números vêm das tabelas do Livro do Jogador (R95 p.15–16 e a página de cada classe); aqui nada é inferido de outro sistema.
 * Uma classe é uma tabela de 20 linhas (BBA, Fortitude, Reflexos, Vontade, habilidades) + pontos de perícia + perícias de classe.
 */
import { normalizeTag } from "../combat/item-rules.js";

export const CLASS_LEVELS = 20;
export const LEVEL_KEYS = Array.from({ length: CLASS_LEVELS }, (_, i) => `l${i + 1}`) as readonly LevelKey[];
export type LevelKey = `l${number}`;
export const SKILL_ABILITIES = ["str", "dex", "con", "int", "wis", "cha"] as const;
export type SkillAbility = typeof SKILL_ABILITIES[number];
export interface ClassRow { readonly bba: number; readonly fortitude: number; readonly reflex: number; readonly will: number; readonly features: string; readonly slots: string }
export interface ClassData { readonly castAbility: "" | SkillAbility; readonly prepares?: boolean; readonly skillPointsBase: number; readonly skillPointsAbility: SkillAbility; readonly classSkills: string; readonly levels: Readonly<Record<LevelKey, ClassRow>> }
export const emptyRow = (): ClassRow => ({ bba: 0, fortitude: 0, reflex: 0, will: 0, features: "", slots: "" });
export const emptyClassData = (): ClassData => ({ castAbility: "", skillPointsBase: 0, skillPointsAbility: "int", classSkills: "", levels: Object.fromEntries(LEVEL_KEYS.map(k => [k, emptyRow()])) as Record<LevelKey, ClassRow> });

export interface RaceData { readonly dvBonus: number; readonly str: number; readonly dex: number; readonly con: number; readonly int: number; readonly wis: number; readonly cha: number; readonly talentBonus: number; readonly bbaBonus: number; readonly fortitude: number; readonly reflex: number; readonly will: number }
export const emptyRace = (): RaceData => ({ dvBonus: 0, str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0, talentBonus: 0, bbaBonus: 0, fortitude: 0, reflex: 0, will: 0 });

/** "4/3/2" → [4,3,2]; null se inválido (cópia mínima aqui para não criar ciclo com spells/cast). */
function parseSlotsText(text: string): number[] | null { const p = text.trim().split("/").map(x => x.trim()); if (p.length > 10) return null; const o: number[] = []; for (const x of p) { if (!/^\d{1,3}$/.test(x)) return null; o.push(Number(x)); } return o; }
const isInt = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v);
/** Erros (impedem salvar) e avisos (só informam). Mensagens em PT-BR dizendo o que corrigir. */
export function validateClassData(c: ClassData | undefined): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = []; if (!c) return { errors, warnings };
  if (!isInt(c.skillPointsBase) || c.skillPointsBase < 0 || c.skillPointsBase > 50) errors.push("Classe: pontos de perícia por nível precisam ser um inteiro de 0 a 50.");
  if (!(SKILL_ABILITIES as readonly string[]).includes(c.skillPointsAbility)) errors.push("Classe: escolha o atributo que soma aos pontos de perícia.");
  if (c.castAbility !== "" && c.castAbility !== undefined && !(SKILL_ABILITIES as readonly string[]).includes(c.castAbility)) errors.push("Classe: escolha o atributo-chave de conjuração (ou deixe em branco se não conjura).");
  let any = false; let prev: ClassRow | null = null;
  LEVEL_KEYS.forEach((k, i) => {
    const r = c.levels?.[k]; if (!r) return; const n = i + 1;
    for (const [f, label] of [["bba", "BBA"], ["fortitude", "Fortitude"], ["reflex", "Reflexos"], ["will", "Vontade"]] as const) {
      const v = r[f]; if (!isInt(v) || v < 0 || v > 40) errors.push(`Nível ${n}: ${label} precisa ser um inteiro de 0 a 40.`); else if (v !== 0) any = true;
      if (prev && isInt(v) && v < prev[f]) warnings.push(`Nível ${n}: ${label} (${v}) é menor que o do nível anterior (${prev[f]}). Confira com o livro.`);
    }
    if (typeof r.features !== "string" || r.features.length > 400) errors.push(`Nível ${n}: o texto de habilidades precisa ter até 400 caracteres.`);
    const sl = r.slots ?? ""; if (typeof sl !== "string" || (sl.trim() !== "" && parseSlotsText(sl) === null)) errors.push(`Nível ${n}: espaços de magia por dia devem estar no formato 4/3/2 (círculo 0º, 1º, 2º…).`);
    prev = r;
  });
  if (!any && !errors.length) warnings.push("A tabela está toda zerada: preencha BBA e resistências por nível.");
  return { errors, warnings };
}
export function validateRace(r: RaceData | undefined): string[] {
  const out: string[] = []; if (!r) return out;
  for (const [f, label, min, max] of [["dvBonus", "Bônus de dados de vida", 0, 20], ["str", "Força", -20, 20], ["dex", "Destreza", -20, 20], ["con", "Constituição", -20, 20], ["int", "Inteligência", -20, 20], ["wis", "Sabedoria", -20, 20], ["cha", "Carisma", -20, 20],
    ["talentBonus", "Bônus de talentos", 0, 10], ["bbaBonus", "Bônus de BBA", -20, 20], ["fortitude", "Fortitude", -20, 20], ["reflex", "Reflexos", -20, 20], ["will", "Vontade", -20, 20]] as const) {
    const v = r[f]; if (!isInt(v) || v < min || v > max) out.push(`Raça/subtipo: ${label} precisa ser um inteiro entre ${min} e ${max}.`);
  }
  return out;
}

export function rowAt(c: ClassData, level: number): ClassRow | null {
  return Number.isSafeInteger(level) && level >= 1 && level <= CLASS_LEVELS ? c.levels[`l${level}` as LevelKey] ?? null : null;
}
const NONE = /^[\s\-–—_.]*$/;
/** Habilidades ganhas até `level` (texto livre do livro, uma entrada por nível; "----" e vazio saem). */
export function featuresUpTo(c: ClassData, level: number): { level: number; text: string }[] {
  const out: { level: number; text: string }[] = [];
  for (let n = 1; n <= Math.min(level, CLASS_LEVELS); n++) { const t = (c.levels[`l${n}` as LevelKey]?.features ?? "").trim(); if (!NONE.test(t)) out.push({ level: n, text: t }); }
  return out;
}
/** Lista de nomes separados por vírgula/ponto e vírgula, normalizados para comparação (sem acento, sem "(…)" e sem "s" final). */
/** Chave de comparação de perícia. "Ofícios (Forjaria)" = "Ofícios"; mas cada campo de Conhecimento é uma perícia própria (a ficha do livro lista um a um). */
export function skillKey(name: string): string {
  const k = /^\s*conhecimentos?\s*\(([^)]*)\)/i.exec(name);
  if (k) return "conhecimento|" + normalizeTag(k[1]!);
  return normalizeTag(name.replace(/\(.*?\)/g, "")).replace(/s$/, "");
}
export function classSkillKeys(c: ClassData | undefined): string[] { return (c?.classSkills ?? "").split(/[,;]+/).map(skillKey).filter(Boolean); }

/** O que TODO personagem recebe por nível (R95 p.15). `training` segue a tabela de p.15 e p.21 (2,5,7,9,10,13,14,17,19). */
export interface LevelGrant { readonly talent: boolean; readonly training: boolean; readonly racialTalent: boolean; readonly classTalent: boolean; readonly attributeOrTalent: boolean; readonly extraAttack: 0 | 1 | 2 | 3 }
const G = (o: Partial<LevelGrant>): LevelGrant => ({ talent: false, training: false, racialTalent: false, classTalent: false, attributeOrTalent: false, extraAttack: 0, ...o });
export const GENERAL_LEVEL_TABLE: readonly LevelGrant[] = [
  G({ talent: true }), G({ training: true, racialTalent: true }), G({ talent: true }), G({ attributeOrTalent: true }), G({ training: true, racialTalent: true, extraAttack: 1 }),
  G({ talent: true }), G({ training: true, classTalent: true }), G({ attributeOrTalent: true }), G({ talent: true, training: true }), G({ training: true, racialTalent: true }),
  G({ classTalent: true }), G({ talent: true, attributeOrTalent: true }), G({ training: true }), G({ training: true, extraAttack: 2 }), G({ talent: true }),
  G({ attributeOrTalent: true }), G({ training: true }), G({ talent: true }), G({ training: true, classTalent: true }), G({ attributeOrTalent: true, extraAttack: 3 })
];
export const levelGrant = (level: number): LevelGrant | null => (Number.isSafeInteger(level) && level >= 1 && level <= CLASS_LEVELS ? GENERAL_LEVEL_TABLE[level - 1]! : null);
/** Total acumulado até `level` (inclui bônus de talento da raça/subtipo, que o livro dá "+N talento" sem dizer quando: contado desde o 1º nível). */
export function grantTotals(level: number, race?: { readonly talentBonus: number }): { talents: number; trainings: number; attributePoints: number; racialTalents: number; classTalents: number; extraAttack: number } {
  let talents = race?.talentBonus ?? 0, trainings = 0, attributePoints = 0, racialTalents = 0, classTalents = 0, extraAttack = 0;
  for (let n = 1; n <= Math.min(level, CLASS_LEVELS); n++) { const g = GENERAL_LEVEL_TABLE[n - 1]!; if (g.talent) talents++; if (g.training) trainings++; if (g.attributeOrTalent) attributePoints++; if (g.racialTalent) racialTalents++; if (g.classTalent) classTalents++; extraAttack = Math.max(extraAttack, g.extraAttack); }
  return { talents, trainings, attributePoints, racialTalents, classTalents, extraAttack };
}
/** Ataque Extra por nível (tabela geral: I no 5º, II no 14º, III no 20º; igual para todos). Nível ausente/inválido = 0. */
export const extraAttacksAt = (level: number | null): number => (level !== null && Number.isSafeInteger(level) && level >= 1 ? grantTotals(Math.min(level, CLASS_LEVELS)).extraAttack : 0);
/** Diferenças ao subir de `level` para `level+1` (para mostrar antes de confirmar). */
export function levelUpPlan(c: ClassData, level: number): { to: number; delta: { bba: number; fortitude: number; reflex: number; will: number }; features: string; grant: LevelGrant } | null {
  const from = rowAt(c, level) ?? emptyRow(), to = rowAt(c, level + 1), g = levelGrant(level + 1); if (!to || !g) return null;
  return { to: level + 1, delta: { bba: to.bba - from.bba, fortitude: to.fortitude - from.fortitude, reflex: to.reflex - from.reflex, will: to.will - from.will }, features: NONE.test(to.features) ? "" : to.features.trim(), grant: g };
}

/** F5-02 — Perícias (R95 cap. II, p.21–36) e Forçar (p.36). Puro. Nada aqui inventa regra: o que o livro não define fica `pending`. */
import { skillKey, classSkillKeys, type ClassData, type SkillAbility } from "./class-table.js";

export type SkillGroup = "physical" | "mental" | "social";
export interface CatalogSkill { readonly id: string; readonly name: string; readonly ability: SkillAbility; readonly group: SkillGroup; readonly note?: string }
/** Perícias do cap. II (R95 p.22–35), conferidas com a ficha de exemplo de Lucas: grupos Físicas/Mentais/Sociais como na ficha; cada campo de Conhecimento é uma perícia. Ofícios e Profissão têm especialidades livres (anote na ficha). */
export const SKILL_CATALOG: readonly CatalogSkill[] = [
  { id: "acrobacia", name: "Acrobacia", ability: "dex", group: "physical" },
  { id: "arte-da-fuga", name: "Arte da Fuga", ability: "dex", group: "physical" },
  { id: "atletismo", name: "Atletismo", ability: "str", group: "physical", note: "Força ou Destreza (livro p.22): escolha ao rolar." },
  { id: "cavalgar", name: "Cavalgar", ability: "dex", group: "physical" },
  { id: "concentracao", name: "Concentração", ability: "con", group: "physical" },
  { id: "furtividade", name: "Furtividade", ability: "dex", group: "physical" },
  { id: "furto", name: "Furto", ability: "dex", group: "physical" },
  { id: "oficios", name: "Ofícios", ability: "dex", group: "physical" },
  { id: "operar-mecanismos", name: "Operar Mecanismos", ability: "dex", group: "physical" },
  { id: "artes-magicas", name: "Artes Mágicas", ability: "int", group: "mental" },
  { id: "avaliacao", name: "Avaliação", ability: "int", group: "mental" },
  { id: "conhecimento-arcano", name: "Conhecimento (Arcano)", ability: "int", group: "mental" },
  { id: "conhecimento-ciencias", name: "Conhecimento (Ciências)", ability: "int", group: "mental" },
  { id: "conhecimento-construcao", name: "Conhecimento (Construção)", ability: "int", group: "mental" },
  { id: "conhecimento-herborismo", name: "Conhecimento (Herborismo)", ability: "int", group: "mental" },
  { id: "conhecimento-historia", name: "Conhecimento (História)", ability: "int", group: "mental" },
  { id: "conhecimento-natureza", name: "Conhecimento (Natureza)", ability: "int", group: "mental" },
  { id: "conhecimento-nobreza", name: "Conhecimento (Nobreza)", ability: "int", group: "mental" },
  { id: "conhecimento-ocultismo", name: "Conhecimento (Ocultismo)", ability: "int", group: "mental" },
  { id: "conhecimento-planos", name: "Conhecimento (Planos)", ability: "int", group: "mental" },
  { id: "conhecimento-religiao", name: "Conhecimento (Religião)", ability: "int", group: "mental" },
  { id: "falsificacao", name: "Falsificação", ability: "int", group: "mental" },
  { id: "investigacao", name: "Investigação", ability: "int", group: "mental" },
  { id: "medicina", name: "Medicina", ability: "int", group: "mental" },
  { id: "navegacao", name: "Navegação", ability: "int", group: "mental" },
  { id: "usar-instrumentos-magicos", name: "Usar Instrumentos Mágicos", ability: "int", group: "mental" },
  { id: "adestrar-animais", name: "Adestrar Animais", ability: "cha", group: "social" },
  { id: "atuacao", name: "Atuação", ability: "cha", group: "social" },
  { id: "blefar", name: "Blefar", ability: "cha", group: "social" },
  { id: "diplomacia", name: "Diplomacia", ability: "cha", group: "social" },
  { id: "disfarces", name: "Disfarces", ability: "cha", group: "social" },
  { id: "intimidar", name: "Intimidar", ability: "cha", group: "social" },
  { id: "linguistica", name: "Linguística", ability: "int", group: "social", note: "Especial (livro p.33): Inteligência ou Carisma, o que for maior." },
  { id: "manipulacao", name: "Manipulação", ability: "cha", group: "social" },
  { id: "obter-informacao", name: "Obter Informação", ability: "cha", group: "social" },
  { id: "percepcao", name: "Percepção", ability: "wis", group: "social" },
  { id: "profissao", name: "Profissão", ability: "wis", group: "social", note: "Especial (livro p.34): maior atributo do personagem." },
  { id: "sentir-motivacao", name: "Sentir Motivação", ability: "wis", group: "social" },
  { id: "sobrevivencia", name: "Sobrevivência", ability: "wis", group: "social" },
];
export const catalogSkill = (name: string): CatalogSkill | null => SKILL_CATALOG.find(s => skillKey(s.name) === skillKey(name)) ?? null;
export const skillGroupOf = (name: string): SkillGroup | null => catalogSkill(name)?.group ?? null;

/** Graduação máxima: nível + 3 (R95 p.21: 4 no 1º … 23 no 20º). */
export const maxRank = (level: number): number | null => (Number.isSafeInteger(level) && level >= 1 && level <= 20 ? level + 3 : null);
/** Níveis em que se escolhe uma nova perícia treinada. O TEXTO de p.21 cita 11º, mas as DUAS tabelas (p.15 e p.21) marcam o 9º: usamos as tabelas (decisão a confirmar com Lucas). */
export const TRAINING_LEVELS = [2, 5, 7, 9, 10, 13, 14, 17, 19] as const;
export const trainingPicks = (level: number): number => TRAINING_LEVELS.filter(l => l <= level).length;

export interface SkillRow { readonly id: string; readonly name: string; readonly ranks: number | null; readonly trained?: boolean }
export interface SkillAudit {
  readonly maxRank: number | null; readonly spent: number; readonly budget: number | null; readonly remaining: number | null;
  readonly overRank: readonly string[]; readonly classTrained: readonly string[]; readonly pickedTrained: readonly string[]; readonly picksAllowed: number; readonly picksOver: number;
  readonly inept: readonly string[]; readonly pending: readonly string[];
}
/** Auditoria de perícias de um personagem. Orçamento = (pontos da classe + modificador do atributo) por nível, do 1º ao atual (o livro não dá bônus no 1º nível nem mínimo por nível: se o total ficar negativo, vira pendência, nunca é corrigido em silêncio). */
export function auditSkills(input: { level: number | null; skills: readonly SkillRow[]; classData?: ClassData | undefined; abilityMod?: number | null }): SkillAudit {
  const { level, skills, classData } = input, pending: string[] = [];
  const max = level === null ? null : maxRank(level), classKeys = classSkillKeys(classData);
  const spent = skills.reduce((s, r) => s + (r.ranks ?? 0), 0);
  let budget: number | null = null;
  if (level !== null && classData && input.abilityMod !== undefined && input.abilityMod !== null) { const per = classData.skillPointsBase + input.abilityMod; budget = per * level; if (per < 0) pending.push("Pontos de perícia por nível negativos: o livro não define o mínimo."); }
  else if (level !== null && classData) pending.push("Falta o modificador do atributo dos pontos de perícia.");
  const overRank = max === null ? [] : skills.filter(r => (r.ranks ?? 0) > max).map(r => r.id);
  const isClass = (r: SkillRow) => classKeys.includes(skillKey(r.name));
  const classTrained = skills.filter(isClass).map(r => r.id), pickedTrained = skills.filter(r => r.trained === true && !isClass(r)).map(r => r.id);
  const picksAllowed = level === null ? 0 : trainingPicks(level);
  const inept = skills.filter(r => isInept(r.ranks)).map(r => r.id);
  return { maxRank: max, spent, budget, remaining: budget === null ? null : budget - spent, overRank, classTrained, pickedTrained, picksAllowed, picksOver: Math.max(0, pickedTrained.length - picksAllowed), inept, pending };
}

/** Inepto (R95 p.21 e talento Conhecimento Trivial): perícia SEM nenhuma graduação sofre a penalidade do grupo, que o livro manda ler "junto à ficha" (ficha de exemplo: Físicas −1, Mentais −3, Sociais −1). O valor é digitado no personagem; 0 = não aplicar. */
export type IneptValues = Partial<Record<SkillGroup, number | null>>;
/** Valores padrão (Lucas, 19/12/2026, da ficha de exemplo): Físicas −1, Mentais −3, Sociais −1. */
export const INEPT_DEFAULTS = { physical: -1, mental: -3, social: -1 } as const;
/** Sem pelo menos 1 graduação (zero ou ainda não informada) a perícia é inepta e sofre a penalidade do grupo. */
export const isInept = (ranks: number | null): boolean => ranks === null || ranks < 1;
export const ineptPenaltyFor = (inept: IneptValues | undefined, group: SkillGroup | null, ranks: number | null): number => {
  const v = group && inept ? inept[group] ?? 0 : 0; return isInept(ranks) && v !== 0 ? -Math.abs(v) : 0;
};
/** Forçar (R95 p.36). O estado de cada grupo é a quantidade de falhas acumuladas; cada uma dá −2 nas perícias do grupo e no teste de resistência ligado (físicas→Fortitude, mentais→Reflexos, sociais→Vontade) até o descanso completo. */
export const FORCE_SAVE: Readonly<Record<SkillGroup, "fortitude" | "reflex" | "will">> = { physical: "fortitude", mental: "reflex", social: "will" };
export const FORCE_STATUS: Readonly<Record<SkillGroup, string>> = { physical: "exhausted", mental: "stressed", social: "frustrated" };
export const FORCE_PENALTY = 2;
export type ForceState = Readonly<Record<SkillGroup, number>>;
export const emptyForce = (): ForceState => ({ physical: 0, mental: 0, social: 0 });
export const forcePenaltyForSkill = (state: ForceState | undefined, group: SkillGroup | null): number => (group && state && (state[group] ?? 0) > 0 ? -FORCE_PENALTY * state[group] : 0);
export const forcePenaltyForSave = (state: ForceState | undefined, save: "fortitude" | "reflex" | "will"): number => {
  if (!state) return 0; let total = 0; for (const g of Object.keys(FORCE_SAVE) as SkillGroup[]) if (FORCE_SAVE[g] === save) total += state[g] ?? 0; return total > 0 ? -FORCE_PENALTY * total : 0;
};
export const addForceFailure = (state: ForceState | undefined, group: SkillGroup): ForceState => ({ ...(state ?? emptyForce()), [group]: ((state ?? emptyForce())[group] ?? 0) + 1 });

/**
 * AUT-3 (ADR-059) — efeitos do livro ligados a graduações em perícia (R95, cap. II) e situações em que valem. Dado declarativo, puro.
 * Situação = condição que o jogador/Mestre liga ("na penumbra"); fica gravada na ficha (área Efeitos) e pode ser trocada em cada rolagem.
 * Nada aqui adivinha o cenário. Talento é reconhecido pelo nome (as cópias de talento não têm chave estável).
 */
import { normalizeTag } from "../combat/item-rules.js";
import { catalogSkill } from "../progression/skills.js";
import type { AbilityId } from "../../data/contracts.js";

export interface SituationDef { readonly id: string; readonly label: string }
export const SITUATIONS: readonly SituationDef[] = Object.freeze([
  { id: "defensiva", label: "Lutando na defensiva" },
  { id: "defesa-total", label: "Defesa total" },
  { id: "agua-armadura", label: "Dentro d'água de armadura" },
  { id: "penumbra", label: "Na penumbra" },
  { id: "ferramentas-ladino", label: "Com ferramentas de Ladino" },
  { id: "objeto-magico", label: "Avaliando objeto mágico" },
  { id: "armadilhas", label: "Procurando armadilhas" },
  { id: "kit-disfarces", label: "Com kit de disfarces" },
  { id: "vinculo", label: "Com pessoa de vínculo" }
]);
export const situationLabel = (id: string): string => SITUATIONS.find(s => s.id === id)?.label ?? id;

export type EffectTarget = { readonly type: "skill"; readonly skill: string } | { readonly type: "ac" };
export interface BookEffect {
  readonly id: string; readonly label: string;
  readonly skill: string | null; readonly minRanks: number;            // perícia de origem (id do catálogo) e graduações mínimas
  readonly feat?: string; readonly ability?: { readonly id: AbilityId; readonly min: number };
  readonly situation: string | null;                                    // null = vale sempre que o requisito for atendido
  readonly kind: "bonus" | "advantage"; readonly target: EffectTarget; readonly value: number; readonly bonusType: string;
}
const E = (e: BookEffect): BookEffect => Object.freeze(e);
const adv = (id: string, skill: string, label: string, feat: string | undefined, minRanks: number, situation: string | null = null, ability?: BookEffect["ability"]): BookEffect =>
  E({ id, label, skill, minRanks, ...(feat ? { feat } : {}), ...(ability ? { ability } : {}), situation, kind: "advantage", target: { type: "skill", skill }, value: 0, bonusType: "" });
export const BOOK_EFFECTS: readonly BookEffect[] = Object.freeze([
  // Regra geral citada pelo livro (cap. II, Acrobacia: "em vez de +4"): defesa total dá +4 de sorte na CA.
  E({ id: "base.defesa-total", label: "Defesa total", skill: null, minRanks: 0, situation: "defesa-total", kind: "bonus", target: { type: "ac" }, value: 4, bonusType: "luck" }),
  E({ id: "acrobacia.5", label: "Acrobacia (5 graduações)", skill: "acrobacia", minRanks: 5, situation: "defensiva", kind: "bonus", target: { type: "ac" }, value: 1, bonusType: "luck" }),
  E({ id: "acrobacia.10", label: "Acrobacia (10 graduações)", skill: "acrobacia", minRanks: 10, situation: "defesa-total", kind: "bonus", target: { type: "ac" }, value: 2, bonusType: "luck" }),   // +6 em vez de +4
  adv("arte-da-fuga.5", "arte-da-fuga", "Arte da Fuga + Furtivo", "Furtivo", 5),
  adv("atletismo.5", "atletismo", "Atletismo + Atlético", "Atlético", 5),
  E({ id: "atletismo.10", label: "Atletismo (10 graduações)", skill: "atletismo", minRanks: 10, situation: "agua-armadura", kind: "bonus", target: { type: "skill", skill: "atletismo" }, value: 4, bonusType: "competence" }),
  E({ id: "furtividade.10", label: "Furtividade (10 graduações)", skill: "furtividade", minRanks: 10, situation: "penumbra", kind: "bonus", target: { type: "skill", skill: "furtividade" }, value: 4, bonusType: "competence" }),
  adv("furto.5", "furto", "Furto + Mãos Hábeis", "Mãos Hábeis", 5),
  adv("operar-mecanismos.10", "operar-mecanismos", "Operar Mecanismos (10 graduações)", undefined, 10, "ferramentas-ladino"),
  E({ id: "artes-magicas.5", label: "Artes Mágicas (5 graduações)", skill: "artes-magicas", minRanks: 5, situation: "objeto-magico", kind: "bonus", target: { type: "skill", skill: "avaliacao" }, value: 1, bonusType: "competence" }),
  E({ id: "avaliacao.10", label: "Avaliação (10 graduações)", skill: "avaliacao", minRanks: 10, situation: null, kind: "bonus", target: { type: "skill", skill: "obter-informacao" }, value: 1, bonusType: "competence" }),
  E({ id: "investigacao.10", label: "Investigação (10 graduações)", skill: "investigacao", minRanks: 10, situation: "armadilhas", kind: "bonus", target: { type: "skill", skill: "investigacao" }, value: 4, bonusType: "competence" }),
  adv("usar-instrumentos-magicos.5", "usar-instrumentos-magicos", "Usar Instrumentos Mágicos + Aptidão Mágica", "Aptidão Mágica", 5),
  adv("medicina.5", "medicina", "Medicina + Autossuficiente", "Autossuficiente", 5),
  E({ id: "sobrevivencia.10", label: "Sobrevivência (10 graduações)", skill: "sobrevivencia", minRanks: 10, situation: null, kind: "bonus", target: { type: "skill", skill: "navegacao" }, value: 4, bonusType: "morale" }),
  adv("blefar.5", "blefar", "Blefar + Enganador", "Enganador", 5),
  adv("diplomacia.5", "diplomacia", "Diplomacia + Persuasivo", "Persuasivo", 5),
  adv("disfarces.10", "disfarces", "Disfarces (10 graduações)", undefined, 10, "kit-disfarces"),
  adv("intimidar.5", "intimidar", "Intimidar + Comportamento Ameaçador", "Comportamento Ameaçador", 5),
  adv("manipulacao.10", "manipulacao", "Manipulação (10 graduações, Carisma 20)", undefined, 10, null, { id: "cha", min: 20 }),
  adv("percepcao.5", "percepcao", "Percepção + Prontidão", "Prontidão", 5),
  E({ id: "sentir-motivacao.10", label: "Sentir Motivação (10 graduações)", skill: "sentir-motivacao", minRanks: 10, situation: "vinculo", kind: "bonus", target: { type: "skill", skill: "sentir-motivacao" }, value: 4, bonusType: "competence" })
]);

export interface EffectFacts {
  readonly skills: readonly { name: string; ranks: number | null }[];
  readonly featNames: readonly string[];
  readonly abilityScores: Readonly<Partial<Record<AbilityId, number | null>>>;
}
/** Efeitos cujos requisitos (graduações, talento, atributo) o personagem atende. A situação ainda pode estar desligada. */
export function availableEffects(f: EffectFacts): BookEffect[] {
  const ranks = new Map<string, number>();
  for (const s of f.skills) { const id = catalogSkill(s.name)?.id; if (id) ranks.set(id, Math.max(ranks.get(id) ?? 0, s.ranks ?? 0)); }
  const feats = new Set(f.featNames.map(normalizeTag));
  return BOOK_EFFECTS.filter(e =>
    (e.skill === null || (ranks.get(e.skill) ?? 0) >= e.minRanks) &&
    (!e.feat || feats.has(normalizeTag(e.feat))) &&
    (!e.ability || (f.abilityScores[e.ability.id] ?? 0) >= e.ability.min));
}
export function parseSituations(text: string): string[] {
  return [...new Set((text ?? "").split(/\s+/).filter(t => SITUATIONS.some(s => s.id === t)))];
}
/** Situações que alguma regra disponível usa (as que merecem uma caixa na ficha). */
export function relevantSituations(effects: readonly BookEffect[]): SituationDef[] {
  const ids = new Set(effects.map(e => e.situation).filter((s): s is string => !!s));
  return SITUATIONS.filter(s => ids.has(s.id));
}
export interface RollMod { readonly id: string; readonly label: string; readonly value: number; readonly bonusType: string; readonly situation: string | null }
/** Bônus e vantagem que valem para uma perícia (id do catálogo). `situation` null = sempre; senão vem ligado se a situação está ativa na ficha. */
function pick(effects: readonly BookEffect[], skillId: string | null, active: ReadonlySet<string> | null): { mods: (RollMod & { defaultOn: boolean })[]; advantage: { id: string; label: string; situation: string | null; defaultOn: boolean }[] } {
  const mods: (RollMod & { defaultOn: boolean })[] = [], advantage: { id: string; label: string; situation: string | null; defaultOn: boolean }[] = [];
  for (const e of effects) {
    if (e.target.type !== "skill" || e.target.skill !== skillId) continue;
    const defaultOn = e.situation === null || (active?.has(e.situation) ?? false);
    if (e.kind === "advantage") advantage.push({ id: e.id, label: e.label, situation: e.situation, defaultOn });
    else mods.push({ id: e.id, label: e.label, value: e.value, bonusType: e.bonusType, situation: e.situation, defaultOn });
  }
  return { mods, advantage };
}
export const skillEffects = (effects: readonly BookEffect[], skillId: string | null, active: ReadonlySet<string>) => pick(effects, skillId, active);
/** Bônus de CA vindos de situações ativas. */
export function acEffects(effects: readonly BookEffect[], active: ReadonlySet<string>): BookEffect[] {
  return effects.filter(e => e.kind === "bonus" && e.target.type === "ac" && e.situation !== null && active.has(e.situation));
}

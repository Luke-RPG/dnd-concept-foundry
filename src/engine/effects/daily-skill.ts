/**
 * Contador diário por perícia (Obsessão Gnômica): o 1º teste do dia numa perícia escolhida recebe +1 racial, o 2º +2 … até o 6º (+6).
 * Do 7º em diante o bônus continua +6 (o livro só lista até o sexto). Pura, sem Foundry; o contador fica numa flag da ficha e zera no descanso longo.
 */
export const DAILY_SKILL_MAX = 6;
export const dailySkillBonus = (testsToday: number): number => Math.min(DAILY_SKILL_MAX, Math.max(0, Math.trunc(testsToday)) + 1);
export type DailySkillCounter = Readonly<Record<string, number>>;
export const bumpDailySkill = (c: DailySkillCounter, skillId: string): DailySkillCounter => ({ ...c, [skillId]: Math.max(0, Math.trunc(c[skillId] ?? 0)) + 1 });

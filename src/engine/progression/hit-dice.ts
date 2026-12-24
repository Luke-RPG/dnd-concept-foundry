/**
 * Dado de vida por nível (R95 p.10; ADR-065): o dado vem da raça (tabela "Dado de vida | dN" do texto da raça) e pode ser trocado por
 * habilidade/talento (linha `dado-de-vida dN` em Efeitos). Nível 1 = valor máximo do dado; demais níveis = o rolado, mínimo metade do dado.
 * Motor puro: rola quem chama.
 */
export interface LevelGrant { readonly id: string; readonly source: string; readonly origin: "level" | "race" | "size" | "special"; readonly level: number | null; readonly count: number | null; readonly faces: number | null; readonly results: readonly number[]; readonly policy: "explicit" | "first" | "subsequent" }
export function raceFaces(description: string): number | null {
  const m = /dado de vida\s*\|\s*d(\d{1,3})\b/i.exec(description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")); const n = m ? Number(m[1]) : NaN;
  return Number.isSafeInteger(n) && n >= 2 ? n : null;
}
/** Linhas `dado-de-vida d12` nos Efeitos de habilidades/talentos ativos: vale o maior dado. */
export function overrideFaces(effects: readonly string[]): number | null {
  let best: number | null = null;
  for (const text of effects) for (const m of text.matchAll(/^\s*dado-de-vida\s+d(\d{1,3})\s*$/gim)) { const n = Number(m[1]); if (n >= 2 && (best === null || n > best)) best = n; }
  return best;
}
/**
 * Níveis (1..nível atual) que ainda não têm dado de vida resolvido. `count` = dados por nível (1 + bônus «dx» de raça/subtipos, ADR-076): um nível
 * resolvido com outra quantidade de dados volta a ficar pendente (precisa rolar de novo com a quantidade certa).
 */
export function pendingLevels(level: number | null, grants: readonly LevelGrant[], count = 1): number[] {
  if (level === null || !Number.isSafeInteger(level) || level < 1 || level > 20) return [];
  const done = new Set(grants.filter(g => g.origin === "level" && g.level !== null && (g.count ?? 1) === count && (g.policy === "first" || g.results.length === count)).map(g => g.level!));
  return Array.from({ length: level }, (_, i) => i + 1).filter(l => !done.has(l));
}
/** Valor que o resultado rolado vale neste nível. */
export const dieValue = (level: number, faces: number, rolled: number): number => (level === 1 ? faces : Math.max(Math.floor(faces / 2), rolled));
/** Valor do nível com vários dados: 1º nível = máximo de todos; depois cada dado vale ao menos metade. */
export const levelValue = (level: number, faces: number, rolls: readonly number[], count = rolls.length || 1): number => (level === 1 ? faces * count : rolls.reduce((a, r) => a + dieValue(level, faces, r), 0));
export function levelGrant(id: string, level: number, faces: number, rolled: number | readonly number[] | null, source: string, count = 1): LevelGrant {
  if (!Number.isSafeInteger(count) || count < 1 || count > 80) throw new RangeError("DNDCONCEPT.ErrorHitDie");
  if (level === 1) return { id, source, origin: "level", level, count, faces, results: [], policy: "first" };
  const rolls = rolled === null ? [] : typeof rolled === "number" ? [rolled] : [...rolled];
  if (rolls.length !== count || rolls.some(r => !Number.isSafeInteger(r) || r < 1 || r > faces)) throw new RangeError("DNDCONCEPT.ErrorHitDie");
  return { id, source, origin: "level", level, count, faces, results: rolls, policy: "subsequent" };
}
/** Ao diminuir o nível, os dados dos níveis perdidos se vão (precisam ser rolados de novo ao subir). */
export const dropAbove = (grants: readonly LevelGrant[], newLevel: number): LevelGrant[] => grants.filter(g => !(g.origin === "level" && g.level !== null && g.level > newLevel));

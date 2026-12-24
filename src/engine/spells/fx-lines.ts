/** ADR-070 (0.42) — linhas de efeito sem estatística: «estado <id>», «falha N» (chance de errar, %), «reviver N» (% dos PV), «limpar <estado>». Puro. */
const lineParts = (raw: string): string[] => raw.split("|")[0]!.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/\s+/);
/** Estados (ex.: invisivel, visao-verdadeira, gasoso) declarados nas linhas. */
export function statesOf(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) { const p = lineParts(raw); if (p[0] === "estado" && p.length === 2 && /^[a-z0-9-]{2,40}$/.test(p[1]!) && !out.includes(p[1]!)) out.push(p[1]!); }
  return out;
}
/** Maior valor de uma linha «<chave> N» (0 se não há). */
export function maxValueOf(text: string, key: string): number {
  let best = 0;
  for (const raw of text.split(/\r?\n/)) { const p = lineParts(raw); if (p[0] === key && p.length === 2 && /^\d{1,3}$/.test(p[1]!)) best = Math.max(best, Number(p[1])); }
  return best;
}
/** Chance (%) de o ataque errar, limitada a 100. */
export const missChanceOf = (text: string): number => Math.min(100, maxValueOf(text, "falha"));
export const reviveShareOf = (text: string): number => Math.min(100, maxValueOf(text, "reviver"));
/** Redução do dano de magia sofrido: «reducao-magia N» (toda magia) e «reducao-magia-unico N» (só se a magia tem este único alvo e não é de área). */
export const spellReductionOf = (text: string, soleTarget: boolean): number => maxValueOf(text, "reducao-magia") + (soleTarget ? maxValueOf(text, "reducao-magia-unico") : 0);
/** Estados que a linha «limpar <estado>» remove de outros efeitos. */
export function clearedStates(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) { const p = lineParts(raw); if (p[0] === "limpar" && p.length === 2 && /^[a-z0-9-]{2,40}$/.test(p[1]!)) out.push(p[1]!); }
  return out;
}

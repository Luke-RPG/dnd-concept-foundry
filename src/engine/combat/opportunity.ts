/**
 * Flanquear e ataque de oportunidade no tabuleiro (Livro do Jogador R95, pp.344–345 e 355). Geometria pura, sem Foundry; medidas em QUADRADOS.
 * - Flanquear: dois aliados em quadrados opostos do alvo; os dois recebem +2 de moral nas jogadas de ataque. «Oposto» = a linha entre os centros dos dois passa pelo centro do alvo
 *   (até meio quadrado de folga, o que aceita os cantos opostos) e ambos estão ao alcance do alvo.
 * - Ataque de oportunidade: quem SAI da área de ameaça (alcance da arma) de um oponente dá a ele a oportunidade; ações listadas em `PROVOKING` também.
 */
export interface Box { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
const cx = (b: Box): number => b.x + b.w / 2, cy = (b: Box): number => b.y + b.h / 2;
/** Folga em quadrados entre dois retângulos (0 = encostados, inclusive na diagonal). */
export function gapCells(a: Box, b: Box): number {
  const dx = Math.max(0, a.x - (b.x + b.w), b.x - (a.x + a.w)), dy = Math.max(0, a.y - (b.y + b.h), b.y - (a.y + a.h));
  return Math.max(dx, dy);
}
/** `reach` em quadrados (1 = encostado). */
export const inReach = (from: Box, to: Box, reach = 1): boolean => gapCells(from, to) <= Math.max(1, reach) - 1 + 1e-9;
function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy; if (len2 === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
const overlaps = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** Dois aliados flanqueiam o alvo? `reachA`/`reachB` em quadrados. */
export function isFlanking(a: Box, b: Box, target: Box, reachA = 1, reachB = 1): boolean {
  if (overlaps(a, target) || overlaps(b, target) || overlaps(a, b)) return false;
  if (!inReach(a, target, reachA) || !inReach(b, target, reachB)) return false;
  return distToSegment(cx(target), cy(target), cx(a), cy(a), cx(b), cy(b)) <= 0.5 + 1e-9;
}
/** Quem estava na área de ameaça de `threat` e agora não está: deu a oportunidade. */
export const leftThreat = (before: Box, after: Box, threat: Box, reach = 1): boolean => inReach(before, threat, reach) && !inReach(after, threat, reach);
/** Alcance (quadrados) a partir do texto de alcance de armas corpo a corpo (em metros); padrão 1 quadrado = 1,5 m. */
export function reachCells(rangeTexts: readonly string[], cell = 1.5): number {
  let best = 1;
  for (const t of rangeTexts) { const m = /(\d+(?:[.,]\d+)?)\s*m\b/.exec(t); if (!m) continue; const meters = Number(m[1]!.replace(",", ".")); if (meters > 0 && meters <= 9) best = Math.max(best, Math.floor(meters / cell + 1e-9)); }
  return best;
}
/** Ações e feitos que dão a oportunidade (Livro do Jogador, pp.344–363). Ações rápidas nunca provocam. */
export const PROVOKING: readonly { readonly id: string; readonly label: string }[] = Object.freeze([
  { id: "derrubar", label: "Derrubar" }, { id: "encontrao", label: "Encontrão" }, { id: "desarmar", label: "Desarmar" }, { id: "agarrar", label: "Agarrar" },
  { id: "estourada", label: "Estourada" }, { id: "levantar", label: "Levantar-se do chão" }, { id: "misericordia", label: "Golpe de misericórdia" },
  { id: "veneno-arma", label: "Usar veneno na arma" }, { id: "conjurar", label: "Conjurar magia" }, { id: "montar", label: "Montar ou desmontar" }, { id: "esconder", label: "Esconder-se no campo de batalha" }
]);

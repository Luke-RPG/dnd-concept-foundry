/**
 * F6b — Carga, peso de moedas e Agarrar. Puro (sem Foundry).
 * Fontes: Livro do Jogador R95 p.375 (Capacidade de Carga: tabela por Força), p.270 (moeda pesa 0,01 kg), p.14 (Agarrar = Força + BBA).
 * Força acima de 26 ("Força+" do livro): decisão de Lucas (23/12/2026, ADR-087): média = Força × 13 kg, pesada = Força × 19 kg. A leitura de "carga média/pesada" é a descrita abaixo.
 */
/** [carga média, carga pesada] em kg, índice = pontuação de Força (1 a 26). Transcrito da tabela de R95 p.375. */
const TABLE: Readonly<Record<number, readonly [number, number]>> = {
  1: [3, 5], 2: [6.5, 10], 3: [10, 15], 4: [13, 20], 5: [16.5, 25], 6: [20, 30], 7: [23, 35], 8: [26.5, 40], 9: [30, 45], 10: [33, 50],
  11: [38, 57.5], 12: [43, 65], 13: [50, 75], 14: [58, 87.5], 15: [66.5, 100], 16: [76.5, 115], 17: [86.5, 130], 18: [100, 150], 19: [116.5, 175], 20: [133, 200],
  21: [153, 230], 22: [173, 260], 23: [200, 300], 24: [233, 350], 25: [266.5, 400], 26: [306.5, 460]
};
export const COIN_WEIGHT_KG = 0.01;
export interface LoadLimits { readonly medium: number; readonly heavy: number }
export type LoadState = "light" | "medium" | "heavy" | "unknown";
export function loadLimits(strScore: number | null): LoadLimits | null {
  if (strScore === null || !Number.isSafeInteger(strScore)) return null; const row = TABLE[strScore];
  if (row) return { medium: row[0], heavy: row[1] };
  return strScore > 26 ? { medium: strScore * 13, heavy: strScore * 19 } : null;   // Força 27+ (decisão de Lucas, 23/12/2026; a linha «Força+» do livro não traz o número): média = Força × 13, pesada = Força × 19
}
/** Leitura adotada: abaixo da carga média = leve; a partir da carga média = média; a partir da pesada = pesada (p.375: "chegue ou ultrapasse"). */
export function loadState(kg: number, limits: LoadLimits | null): LoadState {
  if (!limits || !Number.isFinite(kg)) return "unknown"; return kg >= limits.heavy ? "heavy" : kg >= limits.medium ? "medium" : "light";
}
/** Agarrar = modificador de Força + BBA (p.14). Pendente se qualquer um estiver pendente. */
export const grapple = (bba: number | null, strMod: number | null): number | null => (bba === null || strMod === null ? null : bba + strMod);
export interface Coins { readonly cp: number; readonly sp: number; readonly gp: number; readonly pp: number }
export const coinCount = (c: Coins): number => c.cp + c.sp + c.gp + c.pp;
/** Soma em gramas inteiras (evita erro de ponto flutuante); itens sem peso informado são contados à parte. */
export function carriedWeight(items: readonly { quantity: number | null; weight: number | null }[], coins: Coins): { kg: number; unknownItems: number; coinKg: number } {
  let g = 0, unknown = 0;
  for (const i of items) { const q = i.quantity ?? 1; if (i.weight === null || !Number.isFinite(i.weight)) { unknown++; continue; } g += Math.round(i.weight * 1000) * Math.max(0, q); }
  const coinG = Math.round(coinCount(coins) * COIN_WEIGHT_KG * 1000);
  return { kg: (g + coinG) / 1000, unknownItems: unknown, coinKg: coinG / 1000 };
}
export const kgText = (kg: number): string => (Math.round(kg * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

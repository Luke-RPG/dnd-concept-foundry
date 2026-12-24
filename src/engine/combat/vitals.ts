/**
 * Ferimentos (Livro do Jogador p.10) e consequências da perda de estamina (p.12). Pura, sem Foundry.
 * Os DADOS de dano (−1d3/−1d4/−1d6 causados, +1d4/+1d8/+1d12 recebidos) já são aplicados pelo motor de dano (`woundState`);
 * aqui só se decide QUAL condição automática a ficha deve ter: Machucado ≤50% dos PV, Ferido ≤30%, Ferido Gravemente ≤10% (um de cada vez;
 * as penalidades de cada nome substituem as do anterior — só os dados de dano recebido se somam, como o livro escreve) e Estamina Reduzida
 * quando a estamina chega à metade do total. Estamina zerada dá 4 pontos de exaustão de uma vez (condição Exausto IV).
 */
export const WOUND_CONDITIONS = ["Machucado", "Ferido", "Ferido Gravemente"] as const;
export type WoundCondition = (typeof WOUND_CONDITIONS)[number];
export const STAMINA_HALF_CONDITION = "Estamina Reduzida";
/** Tudo o que esta regra liga sozinha (a ficha mantém sincronizado). */
export const VITAL_CONDITIONS: readonly string[] = [...WOUND_CONDITIONS, STAMINA_HALF_CONDITION];
export const STAMINA_ZERO_CONDITION = "Exausto IV";

export interface VitalsInput { readonly hp: number | null; readonly hpMax: number | null; readonly stamina: number | null; readonly staminaMax: number | null }
export interface VitalsState { readonly wound: WoundCondition | null; readonly staminaHalf: boolean; readonly staminaZero: boolean }
/** Percentuais do livro; divisão arredonda para baixo (ADR-039). PV máximo desconhecido ou zero: nada se aplica. */
export function vitalsOf(v: VitalsInput): VitalsState {
  const hasHp = typeof v.hp === "number" && typeof v.hpMax === "number" && Number.isFinite(v.hp) && v.hpMax > 0;
  const at = (pct: number): boolean => hasHp && (v.hp as number) <= Math.floor(((v.hpMax as number) * pct) / 100);
  const wound: WoundCondition | null = at(10) ? "Ferido Gravemente" : at(30) ? "Ferido" : at(50) ? "Machucado" : null;
  const hasSt = typeof v.stamina === "number" && typeof v.staminaMax === "number" && Number.isFinite(v.stamina) && v.staminaMax > 0;
  return { wound, staminaHalf: hasSt && (v.stamina as number) * 2 <= (v.staminaMax as number), staminaZero: hasSt && (v.stamina as number) <= 0 };
}
/** Condições que devem estar ligadas / desligadas agora (só entre as automáticas). */
export function vitalsPlan(state: VitalsState, active: readonly string[]): { on: string[]; off: string[] } {
  const want = new Set<string>(); if (state.wound) want.add(state.wound); if (state.staminaHalf) want.add(STAMINA_HALF_CONDITION);
  const have = new Set(active.filter(n => VITAL_CONDITIONS.includes(n)));
  return { on: [...want].filter(n => !have.has(n)), off: [...have].filter(n => !want.has(n)) };
}
/** Nível de exaustão mais alto já ativo (0 se nenhum): estamina zerada não rebaixa quem já está pior que Exausto IV. */
export const exhaustionLevel = (active: readonly string[]): number => active.reduce((m, n) => { const r = /^Exausto (I{1,3}|IV|VI?)$/.exec(n); return r ? Math.max(m, ({ I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6 } as Record<string, number>)[r[1]!] ?? 0) : m; }, 0);

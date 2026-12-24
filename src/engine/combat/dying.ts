/**
 * Morrendo e teste de morte (Livro do Jogador R95, p.10). Motor puro.
 * - PV 0: incapacitado (uma ação e cai para -1; não é automatizado, o jogador/Mestre lembra).
 * - PV abaixo de 0: morrendo, caído e indefeso. No início de cada turno, 1d20: 18, 19 ou 20 estanca o sangramento; senão perde 1 PV.
 * - Morte automática em -10 - estamina total (usamos a estamina MÁXIMA; o livro não diz se é a atual [?]).
 * - Cair em PV negativos tira todos os bônus ativos, mágicos e não mágicos (as condições e os efeitos de doença/veneno ficam).
 * - Medicina CD 18 estabiliza (regra pendente [?] F3-R-48: aqui estabilizado = sem mais testes de morte até receber cura).
 */
export const STANCH_MIN = 18, STABILIZE_DC = 18;
export const deathLimit = (staminaMax: number): number => -(10 + Math.max(0, staminaMax));
export const isDying = (hp: number | null): boolean => typeof hp === "number" && hp < 0;
export type DeathOutcome = "stanched" | "bled" | "dead" | "stable";
export interface DeathStep { readonly outcome: DeathOutcome; readonly hpAfter: number }
/** Um teste de morte (`natural` = resultado do d20). Estabilizado não testa. */
export function deathStep(hp: number, staminaMax: number, natural: number, stabilized = false): DeathStep {
  if (hp >= 0) return { outcome: "stable", hpAfter: hp };
  if (stabilized) return { outcome: "stable", hpAfter: hp };
  if (natural >= STANCH_MIN) return { outcome: "stanched", hpAfter: hp };
  const after = hp - 1;
  return after <= deathLimit(staminaMax) ? { outcome: "dead", hpAfter: after } : { outcome: "bled", hpAfter: after };
}
/** Efeitos que continuam depois de cair em PV negativos: condições, doenças e venenos. O resto (bônus de magias e itens usados) acaba. */
export const keepsAfterFall = (fx: { readonly id: string; readonly spell: string }, conditionNames: ReadonlySet<string>): boolean => conditionNames.has(fx.spell) || fx.id.startsWith("hazard-");

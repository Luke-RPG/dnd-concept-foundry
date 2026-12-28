/**
 * 1.7.3 — «de onde veio cada ponto de dano» (pedido de Lucas, 28/12/2026). Puro: recebe o que o motor já calculou e devolve linhas legíveis.
 * Regra de ouro: o que não tiver origem conhecida aparece como «Outros» (crítico, condições, alvo…), para a conta sempre fechar com o dano causado.
 */
export interface FxLine { readonly label: string; readonly flat: number; readonly dice: readonly { readonly count: number; readonly sides: number }[]; readonly critFlat: number; readonly brutalFlat: number }
export interface DamagePart { readonly label: string; readonly text: string; readonly value: number | null }
export interface DamagePartsInput {
  readonly weapon: { readonly count: number; readonly sides: number } | null; readonly weaponRolled: readonly number[] | null;
  readonly weaponFlat: number; readonly strLabel: string; readonly strValue: number;
  readonly lines: readonly FxLine[]; readonly manual: number;
  /** soma de todos os dados extras já rolados (habilidades, condições do alvo); `null` = ainda não rolou (pré-visualização) */
  readonly extraRolled: number | null; readonly critical: boolean; readonly brutal: boolean;
  /** dano causado antes das defesas (soma dos componentes); `null` = pré-visualização */ readonly caused: number | null;
  readonly labels: { readonly weapon: string; readonly flat: string; readonly manual: string; readonly extraDice: string; readonly other: string; readonly crit: string };
}
const sgn = (n: number): string => (n >= 0 ? "+" : "−") + Math.abs(n);
const diceText = (d: { count: number; sides: number }): string => `${d.count}d${d.sides}`;
export function damageParts(i: DamagePartsInput): DamagePart[] {
  const out: DamagePart[] = []; let known = 0;
  if (i.weapon) {
    const sum = i.weaponRolled ? i.weaponRolled.reduce((a, b) => a + b, 0) : null;
    out.push({ label: i.labels.weapon, text: sum === null ? diceText(i.weapon) : `${i.weaponRolled!.length}d${i.weapon.sides} → ${i.weaponRolled!.join("+")} = ${sum}`, value: sum }); known += sum ?? 0;
  }
  const push = (label: string, v: number): void => { if (v !== 0) { out.push({ label, text: sgn(v), value: v }); known += v; } };
  push(i.labels.flat, i.weaponFlat); push(i.strLabel, i.strValue);
  for (const l of i.lines) {
    const fixed = l.flat + (i.critical ? l.critFlat : 0) + (i.brutal ? l.brutalFlat : 0), dice = l.dice.map(diceText);
    if (fixed === 0 && !dice.length) continue;
    const text = [fixed !== 0 ? sgn(fixed) : "", ...dice.map(d => "+" + d)].filter(Boolean).join(" "); out.push({ label: l.label, text, value: dice.length ? null : fixed }); known += fixed;
  }
  push(i.labels.manual, i.manual);
  if (i.extraRolled !== null && i.extraRolled !== 0) { out.push({ label: i.labels.extraDice, text: sgn(i.extraRolled), value: i.extraRolled }); known += i.extraRolled; }
  if (i.caused !== null) { const rest = i.caused - known; if (rest !== 0) out.push({ label: i.critical ? i.labels.crit : i.labels.other, text: sgn(rest), value: rest }); }
  return out;
}

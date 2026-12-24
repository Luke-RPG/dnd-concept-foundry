/**
 * Operações em lote nos espaços de magia (talentos que sacrificam, recuperam ou gastam espaços). Puras: recebem totais e gastos por círculo.
 * `spend`: gasta N espaços dentre os círculos citados (do menor para o maior com saldo). `regain`: recupera por círculos (`circles`+`all`), por quantidade (`count`,
 * do maior círculo gasto para o menor) ou por lista (`list`: um espaço de cada círculo citado, se gasto).
 */
export interface SlotOps { readonly spend?: { readonly n: number; readonly from: readonly number[] }; readonly regain?: { readonly all?: readonly number[]; readonly count?: number; readonly list?: readonly number[] } }
export interface SlotResult { readonly used: number[]; readonly spent: number[]; readonly regained: number[]; readonly ok: boolean; readonly reason?: string }
export function applySlotOps(total: readonly number[], usedIn: readonly number[], ops: SlotOps): SlotResult {
  const used = Array.from({ length: 10 }, (_, c) => usedIn[c] ?? 0), spent: number[] = [], regained: number[] = [];
  if (ops.spend) {
    let need = ops.spend.n;
    for (const c of [...ops.spend.from].sort((a, b) => a - b)) while (need > 0 && (total[c] ?? 0) - used[c]! > 0) { used[c]!++; spent.push(c); need--; }
    if (need > 0) return { used: [...usedIn], spent: [], regained: [], ok: false, reason: `faltam ${need} espaço(s) nos círculos ${ops.spend.from.join(", ")}` };
  }
  const r = ops.regain;
  if (r?.all) for (const c of r.all) while (used[c]! > 0) { used[c]!--; regained.push(c); }
  if (r?.list) for (const c of r.list) if (used[c]! > 0) { used[c]!--; regained.push(c); }
  if (r?.count) { let n = r.count; for (let c = 9; c >= 1 && n > 0; c--) while (n > 0 && used[c]! > 0) { used[c]!--; regained.push(c); n--; } }
  return { used, spent, regained, ok: true };
}

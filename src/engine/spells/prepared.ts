/**
 * ADR-065 — Magias preparadas. Classes que "precisam preparar" (R95: Mago, Clérigo, Druída…) escolhem, por círculo, quais magias do
 * grimório (magias conhecidas = itens de magia do personagem) ocupam cada espaço. A mesma magia pode ocupar vários espaços e um espaço de
 * círculo maior que o da magia (a CD continua a do círculo da magia). Conjurar gasta o espaço (a magia fica riscada até o descanso).
 * Função pura: o estado fica em flags do ator (`prepared`, `preparedUsed`).
 */
export interface PreparedEntry { readonly id: string; readonly itemId: string; readonly circle: number }
export interface KnownSpell { readonly itemId: string; readonly circle: number }
const isInt = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v);

export function normalizePrepared(raw: unknown): PreparedEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: PreparedEntry[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    if (!r || typeof r.id !== "string" || typeof r.itemId !== "string" || !isInt(r.circle) || r.circle < 0 || r.circle > 9 || seen.has(r.id)) continue;
    seen.add(r.id); out.push({ id: r.id, itemId: r.itemId, circle: r.circle });
  }
  return out;
}
export const normalizeUsedIds = (raw: unknown): string[] => Array.isArray(raw) ? [...new Set((raw as unknown[]).filter((v): v is string => typeof v === "string"))] : [];

/** Descarta entradas de magia que saiu do grimório, de círculo sem espaço ou acima do total de espaços; mantém a ordem. */
export function prune(entries: readonly PreparedEntry[], known: readonly KnownSpell[], total: readonly number[]): PreparedEntry[] {
  const byId = new Map(known.map(k => [k.itemId, k])), count: number[] = [];
  return entries.filter(e => {
    const k = byId.get(e.itemId); if (!k || k.circle > e.circle) return false;
    count[e.circle] = (count[e.circle] ?? 0) + 1; return count[e.circle]! <= (total[e.circle] ?? 0);
  });
}
/** Monta a nova lista a partir da escolha por espaço (`picks[circle][i]` = itemId ou ""), mantendo o id (e o "já conjurada") de quem não mudou. */
export function applyPicks(prev: readonly PreparedEntry[], picks: readonly (readonly string[])[], known: readonly KnownSpell[], total: readonly number[], newId: () => string): { entries: PreparedEntry[]; errors: string[] } {
  const byId = new Map(known.map(k => [k.itemId, k])), errors: string[] = [], entries: PreparedEntry[] = [];
  picks.forEach((slots, circle) => {
    const old = prev.filter(e => e.circle === circle);
    if (slots.length > (total[circle] ?? 0)) errors.push(`Círculo ${circle}: mais espaços do que a tabela permite.`);
    const reuse = [...old];
    slots.forEach(itemId => {
      if (!itemId) return;
      const k = byId.get(itemId); if (!k) { errors.push("Magia fora do grimório."); return; }
      if (k.circle > circle) { errors.push(`Círculo ${circle}: a magia é de círculo ${k.circle}.`); return; }
      const i = reuse.findIndex(e => e.itemId === itemId);
      if (i >= 0) { entries.push(reuse[i]!); reuse.splice(i, 1); } else entries.push({ id: newId(), itemId, circle });
    });
  });
  return { entries, errors };
}
export const emptyCount = (entries: readonly PreparedEntry[], total: readonly number[], circle: number): number => Math.max(0, (total[circle] ?? 0) - entries.filter(e => e.circle === circle).length);

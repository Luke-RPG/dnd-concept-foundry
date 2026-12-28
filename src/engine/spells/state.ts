/** F6-05 — Estado de conjuração do ator (espaços gastos e magias ativas), em funções puras sobre dados simples (guardados em flags do ator). */
export interface ActiveSpell { readonly id: string; readonly name: string; readonly circle: number; readonly casterLevel: number; readonly concentration: boolean; readonly endsAt: number | null; readonly note: string }
const intIn = (v: unknown, min: number, max: number): number => (typeof v === "number" && Number.isSafeInteger(v) && v >= min && v <= max ? v : 0);

/** Gastos por círculo (índice = círculo). Qualquer coisa inválida vira 0 (flag adulterada não quebra a ficha). */
export function normalizeUsed(raw: unknown): number[] {
  const out = Array<number>(10).fill(0); if (typeof raw !== "object" || raw === null) return out;
  for (let c = 0; c < 10; c++) out[c] = intIn((raw as Record<string, unknown>)[`c${c}`], 0, 999); return out;
}
export const usedToFlag = (used: readonly number[]): Record<string, number> => Object.fromEntries(used.map((n, c) => [`c${c}`, n]));
export interface SlotRow { readonly circle: number; readonly total: number; readonly used: number; readonly left: number }
export function slotSummary(total: readonly number[], used: readonly number[]): SlotRow[] {
  return total.map((t, circle) => { const u = Math.min(used[circle] ?? 0, t); return { circle, total: t, used: u, left: t - u }; });
}
/** Pode gastar 1 espaço do círculo? (círculo precisa existir na tabela e ter saldo) */
export const canSpend = (total: readonly number[], used: readonly number[], circle: number): boolean => circle >= 0 && circle < total.length && (total[circle] ?? 0) - (used[circle] ?? 0) >= 1;
export function spend(used: readonly number[], circle: number): number[] { const out = [...used]; while (out.length < 10) out.push(0); out[circle] = (out[circle] ?? 0) + 1; return out; }

export function normalizeActive(raw: unknown): ActiveSpell[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((e): ActiveSpell[] => {
    if (typeof e !== "object" || e === null) return []; const o = e as Record<string, unknown>;
    if (typeof o.id !== "string" || o.id === "" || typeof o.name !== "string") return [];
    return [{ id: o.id.slice(0, 64), name: o.name.slice(0, 120), circle: intIn(o.circle, 0, 9), casterLevel: intIn(o.casterLevel, 0, 99), concentration: o.concentration === true,
      endsAt: typeof o.endsAt === "number" && Number.isFinite(o.endsAt) ? o.endsAt : null, note: typeof o.note === "string" ? o.note.slice(0, 200) : "" }];
  }).slice(0, 64);
}
/** Entrada nova: só UMA magia de concentração por vez (R95 p.382) — a anterior sai e é devolvida em `replaced`. */
export function addActive(list: readonly ActiveSpell[], entry: ActiveSpell, limit = 1): { list: ActiveSpell[]; replaced: ActiveSpell[] } {
  // Conjuração Livre: «limit» magias de concentração ao mesmo tempo; ao passar do limite saem as mais antigas
  const rest = list.filter(a => a.id !== entry.id), conc = entry.concentration ? rest.filter(a => a.concentration) : [];
  const replaced = conc.slice(0, Math.max(0, conc.length - (Math.max(1, limit) - 1)));
  return { list: [...rest.filter(a => !replaced.includes(a)), entry], replaced };
}
/** Conjuração Livre: CD do teste de Concentração do início do turno = 19 + círculo de cada magia de concentração além da segunda (somadas, como no exemplo do livro). */
export const freeConcentrationDc = (list: readonly ActiveSpell[]): number | null => { const c = list.filter(a => a.concentration); return c.length > 2 ? 19 + c.slice(2).reduce((a, x) => a + x.circle, 0) : null; };
export function splitExpired(list: readonly ActiveSpell[], now: number): { keep: ActiveSpell[]; expired: ActiveSpell[] } {
  const keep: ActiveSpell[] = [], expired: ActiveSpell[] = [];
  for (const a of list) (a.endsAt !== null && now >= a.endsAt ? expired : keep).push(a); return { keep, expired };
}
export const removeActive = (list: readonly ActiveSpell[], id: string): ActiveSpell[] => list.filter(a => a.id !== id);

/** 1.1.0: máximos de espaços digitados à mão (flag `spellSlotMax`, `cN`: número) por cima do que a tabela e os itens dão. */
export function normalizeSlotMax(raw: unknown): (number | null)[] {
  const out: (number | null)[] = Array(10).fill(null); if (typeof raw !== "object" || raw === null) return out;
  for (let c = 0; c < 10; c++) { const v = (raw as Record<string, unknown>)[`c${c}`]; out[c] = typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= 99 ? v : null; }
  return out;
}
export function applySlotMax(total: readonly number[], manual: readonly (number | null)[]): number[] {
  const out = [...total]; while (out.length < 10 && manual.slice(out.length).some(v => v !== null)) out.push(0);
  return out.map((t, c) => manual[c] ?? t);
}
/** Dois valores do diálogo (atual e máximo) viram o gasto: nunca negativo nem acima do máximo. */
export const usedFromCurrent = (max: number, current: number): number => Math.max(0, Math.min(max, max - current));

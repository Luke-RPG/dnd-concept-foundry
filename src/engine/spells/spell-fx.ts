/** AUT-6 (ADR-062) — efeitos de magia aplicados a um alvo (guardados na ficha do alvo). Puro. As linhas usam a linguagem de efeitos do ADR-061. */
export interface AppliedFx { readonly id: string; readonly spell: string; readonly lines: string; readonly endsAt: number | null; readonly casterName: string; /** Dissipar Magia: suprimido até este instante do mundo */ readonly suppressedUntil?: number | null; /** lembrete do que o sistema não resolve sozinho */ readonly note?: string }
const isFx = (v: unknown): v is AppliedFx => !!v && typeof v === "object" && typeof (v as AppliedFx).id === "string" && typeof (v as AppliedFx).spell === "string" && typeof (v as AppliedFx).lines === "string"
  && ((v as AppliedFx).endsAt === null || Number.isFinite((v as AppliedFx).endsAt)) && typeof (v as AppliedFx).casterName === "string"
  && ((v as AppliedFx).suppressedUntil === undefined || (v as AppliedFx).suppressedUntil === null || Number.isFinite((v as AppliedFx).suppressedUntil));
export const normalizeFx = (raw: unknown): AppliedFx[] => (Array.isArray(raw) ? raw.filter(isFx).slice(0, 30) : []);
/** Mesma conjuração aplicada duas vezes ao mesmo alvo não duplica; a mesma magia de outra conjuração substitui a anterior (efeitos do mesmo nome não se acumulam). */
export const addFx = (list: readonly AppliedFx[], fx: AppliedFx): AppliedFx[] => [...list.filter(f => f.id !== fx.id && f.spell !== fx.spell), fx].slice(-30);
/** Linhas «pv-temp N» (ou dado, «1d8+1») do efeito: PV temporários que a magia dá. Valor 0 é ignorado. */
export const tempFormulaOf = (lines: string): string | null => { for (const raw of lines.split(/\r?\n/)) { const m = /^\s*pv-temp\s+(\d{1,3}|\d{1,2}d\d{1,3}(?:\+(?:\d{1,3}|mod:(?:str|dex|con|int|wis|cha)))?)\s*(?:\|.*)?$/i.exec(raw); if (m && m[1] !== "0") return m[1]!; } return null; };
export const removeFx = (list: readonly AppliedFx[], id: string): AppliedFx[] => list.filter(f => f.id !== id);
export const splitExpiredFx = (list: readonly AppliedFx[], now: number): { keep: AppliedFx[]; expired: AppliedFx[] } => ({ keep: list.filter(f => f.endsAt === null || f.endsAt > now), expired: list.filter(f => f.endsAt !== null && f.endsAt <= now) });

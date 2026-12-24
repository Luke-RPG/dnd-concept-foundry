/**
 * AUT-9 (ADR-067) — Dissipar Magia / Dissipar Magia Maior. Regras do texto das magias (Livro das Magias Arcanas):
 * teste de Inteligência contra CD = base + nível de personagem do alvo; sucesso SUPRIME o efeito por 1 hora (não o encerra).
 * Especialista em abjuração: Dissipar Magia usa base 10 (em vez de 15); Maior atinge até 6 alvos. Itens mágicos: pendente (não há efeito de item na ficha).
 * As regras são ligadas ao nome normalizado da magia (hipótese: o conteúdo importado não traz um id estável de «tipo de magia»). Puro.
 */
export interface DispelRule { readonly base: number; readonly specialistBase: number; readonly specialistTargets: number }
export const DISPEL_RULES: Readonly<Record<string, DispelRule>> = {
  "dissipar-magia": { base: 15, specialistBase: 10, specialistTargets: 1 },
  "dissipar-magia-maior": { base: 10, specialistBase: 10, specialistTargets: 6 }
};
export const SUPPRESS_SECONDS = 3600;
export const dispelKey = (normalizedName: string): string | null => Object.hasOwn(DISPEL_RULES, normalizedName) ? normalizedName : null;
export const dispelDc = (rule: DispelRule, targetLevel: number, specialist: boolean): number => (specialist ? rule.specialistBase : rule.base) + targetLevel;
export const dispelMaxTargets = (rule: DispelRule, specialist: boolean): number => specialist ? rule.specialistTargets : 1;
export const isSuppressed = (f: { readonly suppressedUntil?: number | null | undefined }, now: number): boolean => typeof f.suppressedUntil === "number" && f.suppressedUntil > now;

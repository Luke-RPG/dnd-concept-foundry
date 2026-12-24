/**
 * AUT-10 (ADR-070) — usos de itens: «3 por dia», «igual ao modificador de Sabedoria», «1 + mod. de Destreza (máx. 4)».
 * Fórmula = termos somados com «+»: inteiro | mod:<for|des|con|int|sab|car> | nivel | meio-nivel; sufixos «~max4» / «~min1». Puro.
 */
export const PERIODS = ["dia", "combate", "hora", "semana", "carga"] as const;
export type Period = typeof PERIODS[number];
export interface UsesDef { readonly formula: string; readonly per: Period }
export interface UsesCtx { readonly mods: Readonly<Record<string, number | null>>; readonly level: number | null; /** graduações por perícia (id → pontos) */ readonly ranks?: Readonly<Record<string, number>> }
const ABIL: Readonly<Record<string, string>> = { for: "str", des: "dex", con: "con", int: "int", sab: "wis", car: "cha" };
const TERM = /^(\d{1,3}|(meio-)?maior(:(for|des|con|int|sab|car)){1,6}|mod:(for|des|con|int|sab|car)|meio-mod:(for|des|con|int|sab|car)|(meio-)?grad:[a-z0-9-]{2,40}|nivel|meio-nivel|terco-nivel|soma-mods)$/;
const SUFFIX = /^(max|min)(\d{1,3})$/;

/** «mod:sab/dia», «3/dia», «1+mod:des~max4/dia». Inválido → null. */
export function parseUses(text: string): UsesDef | null {
  const m = /^\s*([^/]+)\/(dia|combate|hora|semana|carga)\s*$/.exec(text.trim()); if (!m) return null;
  const [head = "", ...suf] = m[1]!.trim().split("~");
  if (!head || !head.split("+").every(t => TERM.test(t.trim()))) return null;
  if (!suf.every(s => SUFFIX.test(s.trim()))) return null;
  return { formula: m[1]!.replace(/\s+/g, ""), per: m[2] as Period };
}
/** Máximo de usos; null se faltar atributo/nível (ficha incompleta). Nunca negativo. */
export function usesMax(formula: string, ctx: UsesCtx): number | null {
  const [head = "", ...suf] = formula.split("~"); let total = 0;
  for (const raw of head.split("+")) {
    const t = raw.trim();
    if (/^\d+$/.test(t)) total += Number(t);
    else if (t.startsWith("mod:")) { const v = ctx.mods[ABIL[t.slice(4)]!]; if (v === null || v === undefined) return null; total += v; }
    else if (/^(meio-)?maior(:[a-z]{3})+$/.test(t)) { const vs = t.replace(/^(meio-)?maior:/, "").split(":").map(a => ctx.mods[ABIL[a]!]); if (vs.some(v => v === null || v === undefined)) return null; const mx = Math.max(...(vs as number[])); total += t.startsWith("meio-") ? Math.floor(mx / 2) : mx; }   // «maior:car:sab» = o maior modificador entre os citados
    else if (t.startsWith("meio-mod:")) { const v = ctx.mods[ABIL[t.slice(9)]!]; if (v === null || v === undefined) return null; total += Math.floor(v / 2); }
    else if (/^(meio-)?grad:/.test(t)) { const r = ctx.ranks?.[t.replace(/^(meio-)?grad:/, "")]; if (r === undefined) return null; total += t.startsWith("meio-") ? Math.floor(r / 2) : r; }
    else if (t === "soma-mods") { const vs = Object.values(ABIL).map(k => ctx.mods[k]); if (vs.some(v => v === null || v === undefined)) return null; total += (vs as number[]).reduce((a, b) => a + b, 0); }   // soma dos seis modificadores (Profeta do Caos)
    else if (t === "nivel" || t === "meio-nivel" || t === "terco-nivel") { if (ctx.level === null) return null; total += t === "nivel" ? ctx.level : t === "terco-nivel" ? Math.ceil(ctx.level / 3) : Math.floor(ctx.level / 2); }   // «terco-nivel» = 1 + um a cada 3 níveis (Vontade psiônica)
    else return null;
  }
  for (const s of suf) { const m = SUFFIX.exec(s.trim()); if (!m) return null; total = m[1] === "max" ? Math.min(total, Number(m[2])) : Math.max(total, Number(m[2])); }
  return Math.max(0, total);
}
export interface UsesState { readonly max: number | null; readonly spent: number; readonly left: number | null; readonly per: Period }
export function usesState(def: UsesDef, spent: number, ctx: UsesCtx): UsesState {
  const max = usesMax(def.formula, ctx), s = Number.isSafeInteger(spent) && spent > 0 ? spent : 0;
  return { max, spent: s, left: max === null ? null : Math.max(0, max - s), per: def.per };
}
/** Períodos que o descanso longo restaura sozinho (carga fixa e semana ficam à mão). */
export const RESTS_ON_LONG_REST: ReadonlySet<Period> = new Set<Period>(["dia", "combate", "hora"]);

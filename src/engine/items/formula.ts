/** ADR-070 — fórmulas curtas de habilidade: «4+mod:con», «9+nivel+mod:car», «1d8+mod:car». Puro. Os termos de atributo/nível viram números; dados ficam para a rolagem. */
const TERM = "(?:\\{n:[0-9a-z=,+]{3,160}\\}|\\d{1,3}d\\d{1,3}|\\d{1,3}|mod:(?:for|des|con|int|sab|car)|nivel|meio-nivel|refinos)";
const FORMULA = new RegExp(`^${TERM}(?:\\s*[+-]\\s*${TERM})*$`);
export const isFormula = (t: string): boolean => FORMULA.test(t.trim());
const KEY: Readonly<Record<string, string>> = { for: "str", des: "dex", con: "con", int: "int", sab: "wis", car: "cha" };
export interface FormulaCtx { readonly mods: Readonly<Record<string, number | null>>; readonly level: number | null; /** soma dos refinamentos (+N) dos itens mágicos ativos */ readonly refinos?: number }
/** Troca os termos de atributo/nível por números; null se faltar atributo ou nível (ficha incompleta). */
export function resolveFormula(t: string, ctx: FormulaCtx): string | null {
  if (!isFormula(t)) return null; let bad = false;
  let lad = false; t = t.replace(/\{n:([0-9a-z=,+]{3,160})\}/g, (_m, body: string) => { if (ctx.level === null) { lad = true; return "0"; } let pick: string | null = null; for (const part of body.split(",")) { const [k, v] = part.split("="); if (k && v && Number(k) <= ctx.level) pick = v; } if (pick === null) { lad = true; return "0"; } return pick; });   // escada por nível: {n:2=1d6,5=2d6}
  if (lad) return null;
  const out = t.replace(/\s+/g, "").replace(/mod:(for|des|con|int|sab|car)|meio-nivel|nivel|refinos/g, (m, k?: string) => {
    if (m === "refinos") return String(ctx.refinos ?? 0);
    if (k) { const v = ctx.mods[KEY[k]!]; if (v === null || v === undefined) { bad = true; return "0"; } return String(v); }
    if (ctx.level === null) { bad = true; return "0"; } return String(m === "nivel" ? ctx.level : Math.floor(ctx.level / 2));
  });
  return bad ? null : out.replace(/\+-/g, "-").replace(/--/g, "+");
}
/** Valor de uma fórmula SEM dados (null se tiver dado ou faltar dado de ficha). */
export function formulaNumber(t: string, ctx: FormulaCtx): number | null {
  const r = resolveFormula(t, ctx); if (r === null || /d/.test(r)) return null;
  return Math.max(0, r.split(/(?=[+-])/).reduce((s, p) => s + Number(p), 0));
}

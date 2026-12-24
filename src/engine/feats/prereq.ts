/**
 * Pré-requisitos de talento (Lucas, 0.25.0) — lê a linha «Pré-requisito» do texto do talento e confere com a ficha.
 * Só reconhece formas simples e inequívocas (atributo, BBA, nível, graduações, nenhum atributo menor que N, talento já possuído, classe/raça);
 * o resto fica «desconhecido» e NUNCA bloqueia o talento (não se inventa regra). Puro, sem Foundry.
 */
export type Clause =
  | { readonly kind: "ability"; readonly ability: "str" | "dex" | "con" | "int" | "wis" | "cha"; readonly min: number; readonly text: string }
  | { readonly kind: "allAbilities"; readonly min: number; readonly text: string }
  | { readonly kind: "bba"; readonly min: number; readonly text: string }
  | { readonly kind: "level"; readonly min: number; readonly text: string }
  | { readonly kind: "ranks"; readonly skill: string; readonly min: number; readonly text: string }
  | { readonly kind: "text"; readonly text: string };
export interface PrereqContext {
  readonly level: number | null; readonly bba: number | null;
  readonly abilities: Readonly<Record<string, number | null>>;
  /** chave normalizada da perícia → graduações */
  readonly ranks: ReadonlyMap<string, number>;
  /** nomes normalizados dos talentos que o personagem já tem */
  readonly owned: ReadonlySet<string>;
  /** nomes normalizados de todos os talentos do mundo (para reconhecer «foco em escudo» como talento) */
  readonly knownFeats: ReadonlySet<string>;
  readonly className: string; readonly raceNames: readonly string[];
}
export type PrereqStatus = "ok" | "fail" | "unknown";
export interface PrereqResult { readonly status: PrereqStatus; readonly failed: readonly string[]; readonly unknown: readonly string[] }

export const norm = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9+]+/g, " ").trim();
const ABIL: Record<string, "str" | "dex" | "con" | "int" | "wis" | "cha"> = { forca: "str", destreza: "dex", constituicao: "con", inteligencia: "int", sabedoria: "wis", carisma: "cha" };

/** Extrai o texto depois de «**Pré-requisito:**» (até o fim da linha). */
export function prereqText(description: string): string {
  const m = description.match(/\*\*Pr[ée]-requisito:?\*\*:?\s*([^\n]*)/i); return m ? m[1]!.trim() : "";
}
export function parsePrereq(text: string): Clause[] {
  if (!text.trim()) return [];
  const parts = text.split(/\s*[;,]\s*|\s+e\s+(?=(?:forca|for[çc]a|destreza|constitui|intelig|sabedoria|carisma|bba|\d))/i).map(p => p.trim()).filter(Boolean);
  return parts.map((raw): Clause => {
    const n = norm(raw); let m: RegExpMatchArray | null;
    if ((m = n.match(/^(forca|destreza|constituicao|inteligencia|sabedoria|carisma) (\d+)$/))) return { kind: "ability", ability: ABIL[m[1]!]!, min: Number(m[2]), text: raw };
    if ((m = n.match(/^nenhum atributo menor que (\d+)$/))) return { kind: "allAbilities", min: Number(m[1]), text: raw };
    if ((m = n.match(/^bba \+?(\d+)$/))) return { kind: "bba", min: Number(m[1]), text: raw };
    if ((m = n.match(/^(?:pegar no )?(\d+)\S* nivel de personagem$/))) return { kind: "level", min: Number(m[1]), text: raw };
    if ((m = n.match(/^(\d+) graduacoes? em (.+)$/))) return { kind: "ranks", skill: m[2]!.replace(/ /g, ""), min: Number(m[1]), text: raw };
    return { kind: "text", text: raw };
  });
}
/** Confere os requisitos. `classes`/`races` vêm dos dados do talento (lista = qualquer uma serve). */
export function checkPrereq(clauses: readonly Clause[], ctx: PrereqContext, req: { readonly classes?: string | undefined; readonly races?: string | undefined } = {}): PrereqResult {
  const failed: string[] = [], unknown: string[] = [];
  const list = (s: string | undefined) => (s ?? "").split(",").map(norm).filter(Boolean);
  const cls = list(req.classes), races = list(req.races);
  if (cls.length && !cls.includes(norm(ctx.className))) failed.push(req.classes!);
  if (races.length && !ctx.raceNames.some(r => races.includes(norm(r)))) failed.push(req.races!);
  for (const c of clauses) {
    if (c.kind === "ability") { const v = ctx.abilities[c.ability]; if (v === null || v === undefined) unknown.push(c.text); else if (v < c.min) failed.push(c.text); }
    else if (c.kind === "allAbilities") { const vs = Object.values(ctx.abilities); if (vs.some(v => v === null)) unknown.push(c.text); else if (vs.some(v => (v as number) < c.min)) failed.push(c.text); }
    else if (c.kind === "bba") { if (ctx.bba === null) unknown.push(c.text); else if (ctx.bba < c.min) failed.push(c.text); }
    else if (c.kind === "level") { if (ctx.level === null) unknown.push(c.text); else if (ctx.level < c.min) failed.push(c.text); }
    else if (c.kind === "ranks") { const r = ctx.ranks.get(c.skill); if (r === undefined) unknown.push(c.text); else if (r < c.min) failed.push(c.text); }
    else {
      const n = norm(c.text);
      if (cls.includes(n) || races.includes(n) || n === norm(ctx.className) || ctx.raceNames.some(r => norm(r) === n)) continue;   // já conferido acima ou satisfeito
      if (ctx.owned.has(n)) continue;
      if (ctx.knownFeats.has(n)) failed.push(c.text); else unknown.push(c.text);
    }
  }
  return { status: failed.length ? "fail" : unknown.length ? "unknown" : "ok", failed, unknown };
}

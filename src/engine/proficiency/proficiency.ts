/**
 * AUT-2a (ADR-056) — proficiência no uso de armas, armaduras e escudos. Puro, sem Foundry.
 * Fonte (classe, raça, talento, habilidade) guarda fichas "fichas de regra" como tokens: `arma:simple arma:martial:one armadura:light escudo:heavy arma:adaga`.
 * O item de equipamento é lido pelo que já tem (classe de arma/armadura, mãos, nome da base); nada é gravado como derivado.
 */
export type ProfKind = "arma" | "armadura" | "escudo";
export const WEAPON_GROUPS = ["simple", "martial", "exotic"] as const;
export const ARMOR_GROUPS = ["light", "medium", "heavy"] as const;
export const SHIELD_GROUPS = ["buckler", "light", "heavy", "body"] as const;
export interface ProfToken { readonly kind: ProfKind; readonly what: string; readonly hands: "one" | null }
export interface ProfSource { readonly origin: string; readonly tokens: readonly ProfToken[] }

export const slug = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** "arma:simple:one armadura:light escudo:all" → tokens; "escudo:all" vira os quatro grupos. Inválidos são devolvidos e ignorados. */
export function parseProfs(text: string): { tokens: ProfToken[]; errors: string[] } {
  const tokens: ProfToken[] = [], errors: string[] = [];
  for (const raw of (text ?? "").split(/\s+/).filter(Boolean)) {
    const m = /^(arma|armadura|escudo):([a-z0-9-]{2,60})(?::(one))?$/.exec(raw);
    if (!m) { errors.push(`"${raw}" não é uma proficiência válida`); continue; }
    const kind = m[1] as ProfKind, what = m[2]!, hands = m[3] === "one" ? "one" as const : null;
    if (hands && kind !== "arma") { errors.push(`"${raw}": só armas usam "one"`); continue; }
    if (kind === "escudo" && what === "all") { for (const g of SHIELD_GROUPS) tokens.push({ kind, what: g, hands: null }); continue; }
    if (hands && !(WEAPON_GROUPS as readonly string[]).includes(what)) { errors.push(`"${raw}": "one" só vale para grupos (simple, martial, exotic)`); continue; }
    tokens.push({ kind, what, hands });
  }
  return { tokens, errors };
}

export interface GearInfo {
  readonly name: string; readonly kind: string; readonly weaponClass: string; readonly handed: string; readonly armorClass: string; readonly properties: string;
}
/** Nome da base: magia/variante "arma base: Adaga" ou "base: Escudo Pesado" aponta a base; senão o próprio nome. */
export function baseSlug(g: Pick<GearInfo, "name" | "properties">): string {
  const m = /(?:^|;\s*)(?:arma\s+)?base:\s*([^;]+)/i.exec(g.properties ?? "");
  return slug(m ? m[1]!.trim() : g.name);
}
/** Grupo do escudo pela base (nome); desconhecido => null (sem grupo, só um token nomeado cobre). */
export function shieldGroup(base: string): (typeof SHIELD_GROUPS)[number] | null {
  if (base === "broquel") return "buckler"; if (base === "escudo-leve") return "light"; if (base === "escudo-pesado") return "heavy"; if (base === "escudo-grande-de-corpo") return "body";
  return null;
}
export interface ProfCheck { readonly applies: boolean; readonly ok: boolean; readonly via: string[]; readonly need: string }
const NONE: ProfCheck = Object.freeze({ applies: false, ok: true, via: [], need: "" });
/** O personagem pode usar o item? `applies` = o item é arma, armadura ou escudo. */
export function checkProficiency(g: GearInfo, sources: readonly ProfSource[]): ProfCheck {
  const base = baseSlug(g);
  let kind: ProfKind, groups: string[], need: string;
  if (g.kind === "weapon") { kind = "arma"; groups = g.weaponClass ? [g.weaponClass] : []; need = g.weaponClass || base; }
  else if (g.kind === "armor") { kind = "armadura"; groups = g.armorClass ? [g.armorClass] : []; need = g.armorClass || base; }
  else if (g.kind === "shield") { kind = "escudo"; const sg = shieldGroup(base); groups = sg ? [sg] : []; need = sg ?? base; }
  else return NONE;
  const via: string[] = [];
  for (const s of sources) for (const t of s.tokens) {
    if (t.kind !== kind) continue;
    const byGroup = groups.includes(t.what) && (t.hands === null || g.handed === "one");
    if (byGroup || t.what === base) { via.push(s.origin); break; }
  }
  return { applies: true, ok: via.length > 0, via, need };
}

/**
 * ADR-070 — usos por dia vindos da TABELA DA CLASSE (coluna «Habilidades» de cada nível): «Forma Selvagem 2/dia», «Julgamento 1/dia»,
 * «Maldição da Lâmina (1/dia)» e «[Fúria: 2+mod cons.]». O valor do nível mais alto já alcançado vale. Puro: sem Foundry.
 */
import { slugOf } from "./spec.js";
import { parseUses, type UsesDef } from "./uses.js";

const ABIL: Readonly<Record<string, string>> = { for: "for", des: "des", con: "con", int: "int", sab: "sab", car: "car" };
/** «2+mod cons.» → «2+mod:con»; null se não for número (+ modificador). */
export function usesExpr(text: string): string | null {
  const t = text.trim().toLowerCase().replace(/\s+/g, " "); const m = /^(\d{1,3})(?:\s*\+\s*mod\.?\s*(?:de\s+)?(for|des|con|int|sab|car)[a-zçãé.]*)?$/.exec(t); if (!m) return null;
  return m[2] ? `${m[1]}+mod:${ABIL[m[2]]}` : m[1]!;
}
const DAILY = /([^,;\[\]{}()]+?)\s*\(?\s*(\d{1,3})\s*\/\s*(dia|combate)\s*\)?/gi, POOL = /\[([^\]:]{2,40}):\s*([^\]]{1,40})\]/g;
/** Alcance (m) das auras escrito na tabela da classe: «Aura Ofensiva (6m)» → { aura-ofensiva: 6 }; o nível mais alto alcançado vale. */
export function classRadiusAt(levels: Readonly<Record<string, { readonly features?: string } | undefined>>, level: number): ReadonlyMap<string, number> {
  const out = new Map<string, number>();
  for (let n = 1; n <= Math.min(20, Math.max(0, Math.floor(level))); n++)
    for (const m of (levels[`l${n}`]?.features ?? "").matchAll(/([^,;(){}\[\]]+?)\s*\(\s*(\d{1,2})\s*m\s*\)/gi)) { const name = m[1]!.replace(/^[\s\-–—]+/, "").trim(); if (name) out.set(slugOf(name), Number(m[2])); }
  return out;
}
/** Dado da habilidade escrito na tabela da classe: «Canção da Guerra (2d6)» → { canção-da-guerra: "2d6" }; vale o do nível mais alto alcançado. */
export function classDiceAt(levels: Readonly<Record<string, { readonly features?: string } | undefined>>, level: number): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  for (let n = 1; n <= Math.min(20, Math.max(0, Math.floor(level))); n++)
    for (const m of (levels[`l${n}`]?.features ?? "").matchAll(/([^,;(){}\[\]]+?)\s*\(\s*(\d{1,2}d\d{1,3})\s*\)/gi)) { const name = m[1]!.replace(/^[\s\-–—]+/, "").trim(); if (name) out.set(slugOf(name), m[2]!.toLowerCase()); }
  for (let n = 1; n <= Math.min(20, Math.max(0, Math.floor(level))); n++)   // «[Ataque Furtivo: 2d6]»
    for (const m of (levels[`l${n}`]?.features ?? "").matchAll(/\[([^\]:]{2,40}):\s*(\d{1,2}d\d{1,3})\s*\]/gi)) out.set(slugOf(m[1]!.trim()), m[2]!.toLowerCase());
  for (let n = 1; n <= Math.min(20, Math.max(0, Math.floor(level))); n++)   // «{Rajada Mística 3d6}»
    for (const m of (levels[`l${n}`]?.features ?? "").matchAll(/\{([^{}\d(]{3,60}?)\s+(\d{1,2}d\d{1,3})\s*\}/gi)) out.set(slugOf(m[1]!.trim()), m[2]!.toLowerCase());
  const alias: Readonly<Record<string, string>> = { duelo: "perito-em-duelo" };   // a tabela do Pirata chama «Duelo»; a habilidade é «Perito em Duelo»
  for (const [a, b] of Object.entries(alias)) if (out.has(a) && !out.has(b)) out.set(b, out.get(a)!);
  return out;
}
/** «{n:1=1,5=2,9=1d4}»: valor que muda por nível de personagem (vale a entrada de maior nível já alcançado). */
export const LADDER_RE = /\{n:((?:\d{1,2}=[^,}]{1,24},?){1,20})\}/g;
export function applyLadder(text: string, level: number): string {
  return text.replace(LADDER_RE, (_m, body: string) => { let pick: string | undefined, best = -1; for (const part of body.split(",")) { const [lv, v] = part.split("="); const n = Number(lv); if (v !== undefined && n <= level && n > best) { best = n; pick = v; } } return pick ?? "0"; });
}
/** Número da habilidade escrito na tabela da classe: «Redução de Dano 3/-», «Resistência Mágica 7», «Crítico Brutal +15» → { slug: número }; vale o do nível mais alto alcançado. */
export function classValueAt(levels: Readonly<Record<string, { readonly features?: string } | undefined>>, level: number): ReadonlyMap<string, number> {
  const out = new Map<string, number>();
  for (let n = 1; n <= Math.min(20, Math.max(0, Math.floor(level))); n++)
    for (const m of (levels[`l${n}`]?.features ?? "").replace(/\[[^\]]*\]/g, " ").split(/[,;]/)) { const v = /^\s*([^\d+()\[\]{}]{2,60}?)\s+\+?(\d{1,3})(?:\/[a-zçãé-]+)?\s*$/.exec(m); if (v) out.set(slugOf(v[1]!), Number(v[2])); }
  return out;
}
/** Reservas da classe escritas como «[Repertório: 2+mod car.]» (sem item próprio na ficha): código → nome e usos por dia. */
export function classPoolsAt(levels: Readonly<Record<string, { readonly features?: string } | undefined>>, level: number): ReadonlyMap<string, { readonly name: string; readonly def: UsesDef }> {
  const out = new Map<string, { name: string; def: UsesDef }>();
  for (let n = 1; n <= Math.min(20, Math.max(0, Math.floor(level))); n++)
    for (const m of (levels[`l${n}`]?.features ?? "").replace(/@ficha\[[^\]]*\]/g, "").matchAll(POOL)) { const e = usesExpr(m[2]!); const d = e ? parseUses(`${e}/dia`) : null; if (d) out.set(slugOf(m[1]!), { name: m[1]!.trim(), def: d }); }
  return out;
}
export function classUsesAt(levels: Readonly<Record<string, { readonly features?: string } | undefined>>, level: number): ReadonlyMap<string, UsesDef> {
  const out = new Map<string, UsesDef>();
  for (let n = 1; n <= Math.min(20, Math.max(0, Math.floor(level))); n++) {
    const f = (levels[`l${n}`]?.features ?? "").replace(/@ficha\[[^\]]*\]/g, "");
    for (const m of f.matchAll(DAILY)) { const d = parseUses(`${m[2]}/${m[3]!.toLowerCase()}`); const name = m[1]!.replace(/^[\s\-–—]+/, "").trim(); if (d && name) out.set(slugOf(name), d); }
    for (const m of f.matchAll(POOL)) { const e = usesExpr(m[2]!); const d = e ? parseUses(`${e}/dia`) : null; if (d) out.set(slugOf(m[1]!), d); }
  }
  return out;
}

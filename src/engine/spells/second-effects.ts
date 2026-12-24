/**
 * Efeito sorteado/secundário de magia (ADR-077). Texto de `secondCondition`: alternativas separadas por «|» (o sistema sorteia uma);
 * cada alternativa junta partes com «+». Parte = «Condição», «Condição:rodadas» ou «dano:N:tipo» (dano fixo, sem teste). Puro.
 *   «Surdo:1|Atordoado:1|Exausto I|Cego:1»      «dano:10:fogo|dano:30:acido|Atordoado:1»      «dano:30:energia+Atordoado:2»
 *   «dano:15:energia:9» = 15 de dano, +9 se o conjurador for especialista
 */
import { normalizeTag } from "../combat/item-rules.js";
export type SecondPart = { readonly kind: "cond"; readonly name: string; readonly rounds: number | null } | { readonly kind: "damage"; readonly amount: number; readonly type: string; readonly specialist: number };
export function parseSecondOption(option: string): SecondPart[] {
  const out: SecondPart[] = [];
  for (const raw of option.split("+")) {
    const p = raw.trim(); if (!p) continue;
    const d = /^dano:(\d{1,4}):([a-zA-ZÀ-ú]+)(?::(\d{1,3}))?$/.exec(p);
    if (d) { out.push({ kind: "damage", amount: Number(d[1]), type: normalizeTag(d[2]!), specialist: Number(d[3] ?? 0) }); continue; }
    const m = /^(.*?)(?::(\d{1,3}))?$/.exec(p)!, name = m[1]!.trim(); if (name) out.push({ kind: "cond", name, rounds: m[2] === undefined ? null : Number(m[2]) });
  }
  return out;
}
export const parseSecondOptions = (text: string): SecondPart[][] => text.split("|").map(o => parseSecondOption(o)).filter(o => o.length);
/** Texto curto para o cartão («Atordoado (2 rodadas) + 30 de dano energia»). */
export const describeSecond = (parts: readonly SecondPart[]): string => parts.map(p => p.kind === "damage" ? `${p.amount} de dano (${p.type})` : p.name + (p.rounds ? ` (${p.rounds} rodada${p.rounds > 1 ? "s" : ""})` : "")).join(" + ");
/** Sorteia uma alternativa (`rand` em [0,1)). */
export const pickSecond = (options: readonly SecondPart[][], rand: number): SecondPart[] => options.length ? options[Math.min(options.length - 1, Math.floor(rand * options.length))]! : [];

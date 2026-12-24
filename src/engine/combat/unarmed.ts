/**
 * Golpe desarmado e ameaça (decisão de Lucas, 21/12/2026; Livro do Jogador, talento «Golpe Desarmado»).
 * - Golpe desarmado normal: 1d6 + mod. de Força, concussivo não letal; gera ataque de oportunidade em quem o usa.
 * - Soqueiras acrescentam dano fixo (e o tipo, se o item informar) ao golpe desarmado; não são arma própria.
 * - Ameaça (poder dar ataque de oportunidade): só com arma corpo a corpo (ou arma natural) na mão. Sem arma, só com golpe desarmado
 *   ou com arma de disparo (arco, besta, pólvora…), a pessoa NÃO ameaça. Monge e o talento Golpe Desarmado fazem o soco ameaçar.
 * Matemática independente do Foundry.
 */
export const UNARMED_NAME = "Golpe Desarmado";
export interface UnarmedWeapon { readonly count: 1; readonly sides: 6; readonly flat: number; readonly damageType: string }
/** Soqueiras equipadas: maior dano fixo; o tipo vem do item (vazio = concussivo, padrão do projeto). */
export function unarmedFrom(knuckles: readonly { readonly flat: number; readonly damageType: string }[]): UnarmedWeapon {
  const best = [...knuckles].sort((a, b) => b.flat - a.flat)[0];
  return { count: 1, sides: 6, flat: best?.flat ?? 0, damageType: (best?.damageType ?? "").trim() || "concussivo" };
}
const num = (t: string): number => { const m = /(\d+(?:[.,]\d+)?)\s*m/.exec(t); return m ? Number(m[1]!.replace(",", ".")) : 0; };
/** Arma de disparo (não ameaça): arco, besta, pólvora… ou alcance de 10 m ou mais. Alcance curto (3 m, 4,5 m) é cabo longo/chicote: corpo a corpo. */
export function isRangedOnly(w: { readonly name: string; readonly rangeText: string }): boolean {
  return /\b(arco|besta|trabuco|pistola|disparadora|devastadora|funda)\b/i.test(w.name) || num(w.rangeText) >= 10;
}
export interface ThreatInput { readonly weapons: readonly { readonly name: string; readonly rangeText: string; readonly natural?: boolean; readonly unarmed?: boolean }[]; readonly unarmedThreatens: boolean }
export interface Threat { readonly threatens: boolean; readonly reason: "melee-weapon" | "natural" | "unarmed-talent" | "none" | "ranged-only" | "unarmed-only" }
export function threatOf(i: ThreatInput): Threat {
  const real = i.weapons.filter(w => !w.unarmed);
  if (real.some(w => w.natural)) return { threatens: true, reason: "natural" };
  if (real.some(w => !isRangedOnly(w))) return { threatens: true, reason: "melee-weapon" };
  if (i.unarmedThreatens) return { threatens: true, reason: "unarmed-talent" };
  if (real.length > 0) return { threatens: false, reason: "ranged-only" };
  return { threatens: false, reason: i.weapons.some(w => w.unarmed) ? "unarmed-only" : "none" };
}

/**
 * 1.8.0 — Empunhadura (1 ou 2 mãos) e tamanho (média/grande) de cada arma. Puro.
 * Livro do Jogador (R95): arma corpo a corpo de duas mãos soma Força ×1,5 ao dano (p.7 e Equipamento); arma «grande» custa e pesa o dobro
 * (+4 de dureza, +8 PV) e rola o dado da coluna «Dano (G)»; quem não é Grande e não tem o talento «Empunhadura Primata» usa arma grande
 * com −8 no ataque e desvantagem (Equipamento, «Categoria de Dano das Armas»).
 * Lança/lança longa montado = 1 mão sem ×1,5 (o livro): o jogador escolhe «1 mão».
 */
export const GRIPS = ["auto", "one", "two"] as const;
export type Grip = typeof GRIPS[number];
export const WEAPON_SIZES = ["medium", "large"] as const;
export type WeaponSizeCat = typeof WEAPON_SIZES[number];
export type DamageAbility = "none" | "str" | "str15";
const LARGE_WIELDER = new Set(["large", "huge", "immense", "colossal", "gargantuan"]);

export const isGrip = (v: unknown): v is Grip => typeof v === "string" && (GRIPS as readonly string[]).includes(v);
export const isWeaponSize = (v: unknown): v is WeaponSizeCat => v === "medium" || v === "large";
/** Mãos usadas agora: a escolha da ficha ou, em «auto», o que a arma é no livro. */
export function effectiveHands(grip: string | undefined, handed: string | undefined): "one" | "two" {
  if (grip === "one" || grip === "two") return grip;
  return handed === "two" ? "two" : "one";
}
/** Quanto da Força entra no dano. Sem «Soma ao dano» (none) nada muda. Em «auto» a arma de duas mãos do livro ganha ×1,5; a escolha explícita vale sobre a ficha. */
export function gripDamageAbility(mode: DamageAbility | undefined, grip: string | undefined, handed: string | undefined): DamageAbility {
  const m = mode ?? "none"; if (m === "none") return m;
  if (grip === "two") return "str15";
  if (grip === "one") return "str";
  return handed === "two" && m === "str" ? "str15" : m;
}
/** Arma grande na mão de quem não é Grande e não tem Empunhadura Primata: −8 no ataque e desvantagem. */
export function largeWeaponPenalty(weaponSize: string | undefined, wielderSize: string, primalGrip: boolean): { attack: number; disadvantage: boolean } {
  if (weaponSize !== "large" || LARGE_WIELDER.has(wielderSize) || primalGrip) return { attack: 0, disadvantage: false };
  return { attack: -8, disadvantage: true };
}
/** Dado «Dano (G)» escrito na ficha da arma («2d6»), se for válido. */
export function parseDice(text: string | undefined): { count: number; sides: number } | null {
  const m = /^\s*(\d{1,2})d(\d{1,3})\s*$/i.exec(String(text ?? "")); return m ? { count: Number(m[1]), sides: Number(m[2]) } : null;
}
export const largeWeight = (weight: number | null, size: string | undefined): number | null => weight === null ? null : size === "large" ? weight * 2 : weight;

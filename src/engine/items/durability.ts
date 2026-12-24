/**
 * Durabilidade de objetos: PV e dureza na ficha do item. Puro.
 * - Dano de magia (ou aplicado «exatamente»): sai inteiro da caixa de PV do objeto.
 * - Golpe comum: a dureza abate de cada golpe (dano - dureza, mínimo 0).
 * - Cura/conserto: sobe até o máximo. PV 0 ou menos = objeto destruído (só aviso; o item não é apagado).
 */
export interface Durability { readonly hp: number | null; readonly hpMax: number | null; readonly hardness: number }
export interface DurabilityResult { readonly durability: Durability; readonly applied: number; readonly destroyed: boolean }
const int = (v: unknown, d = 0): number => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : d);
export function normalize(raw: unknown): Durability {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const hpMax = o.hpMax === null || o.hpMax === undefined ? null : Math.max(0, int(o.hpMax));
  const hp = o.hp === null || o.hp === undefined ? hpMax : int(o.hp);
  return { hp: hp === null ? null : hpMax === null ? hp : Math.min(hp, hpMax), hpMax, hardness: Math.max(0, int(o.hardness)) };
}
export const hasDurability = (d: Durability): boolean => d.hpMax !== null && d.hpMax > 0;
/** `exact`: o valor sai inteiro (magia que mira o PV do objeto); senão a dureza abate. */
export function damage(d: Durability, amount: number, exact: boolean): DurabilityResult {
  const raw = Math.max(0, int(amount)), applied = exact ? raw : Math.max(0, raw - d.hardness);
  const hp = (d.hp ?? d.hpMax ?? 0) - applied;
  return { durability: { ...d, hp }, applied, destroyed: hp <= 0 };
}
export function repair(d: Durability, amount: number): DurabilityResult {
  const raw = Math.max(0, int(amount)), max = d.hpMax ?? Number.MAX_SAFE_INTEGER, hp = Math.min(max, (d.hp ?? 0) + raw);
  return { durability: { ...d, hp }, applied: hp - (d.hp ?? 0), destroyed: hp <= 0 };
}
/** Soma um bônus (Ajustes Mecânicos): +PV máximo e atual, +dureza. Devolve também o que foi somado, para reverter. */
export const boost = (d: Durability, hp: number, hardness: number): Durability => ({ hp: (d.hp ?? d.hpMax ?? 0) + hp, hpMax: (d.hpMax ?? 0) + hp, hardness: d.hardness + hardness });
/** Desfaz o bônus: o máximo e a dureza voltam e o PV atual perde o bônus. */
export function unboost(d: Durability, hp: number, hardness: number): Durability {
  const hpMax = Math.max(0, (d.hpMax ?? 0) - hp);
  // o PV extra era temporário: sai do PV atual; objeto que ainda estava inteiro não é destruído pelo fim do bônus (mínimo 1)
  const cur = d.hp === null || hpMax === 0 ? null : (d.hp > 0 ? Math.max(1, Math.min(hpMax, d.hp - hp)) : d.hp);
  return { hp: cur, hpMax: hpMax === 0 ? null : hpMax, hardness: Math.max(0, d.hardness - hardness) };
}

/** Bônus de durabilidade de item mágico (Livro dos Itens Mágicos p.3; decisão de Lucas: vale o livro dos itens, POR ITEM e por raridade): +4 dureza e +10 PV, mais o da raridade. Incomum não soma extra. */
const RARITY_BONUS: Readonly<Record<string, { hardness: number; hp: number }>> = { uncommon: { hardness: 0, hp: 0 }, rare: { hardness: 5, hp: 11 }, veryRare: { hardness: 11, hp: 15 }, legendary: { hardness: 14, hp: 17 }, artifact: { hardness: 20, hp: 20 } };
export function magicDurabilityBonus(rarity: string): { hardness: number; hp: number } | null {
  const r = Object.hasOwn(RARITY_BONUS, rarity) ? RARITY_BONUS[rarity]! : null; return r ? { hardness: 4 + r.hardness, hp: 10 + r.hp } : null;
}

/** Troca o bônus mágico já somado (guardado no item) pelo bônus da raridade atual. Puro: devolve a durabilidade nova e o que passou a estar somado. */
export interface MagicApplied { readonly hp: number; readonly hardness: number }
export function syncMagicDurability(d: Durability, applied: MagicApplied | null, rarity: string): { durability: Durability; applied: MagicApplied | null; changed: boolean } {
  const want = magicDurabilityBonus(rarity), had = applied ?? { hp: 0, hardness: 0 }, goal = want ?? { hp: 0, hardness: 0 };
  const dh = goal.hp - had.hp, dd = goal.hardness - had.hardness;
  if (dh === 0 && dd === 0) return { durability: d, applied: want ? goal : null, changed: false };
  const next = dh >= 0 && dd >= 0 ? boost(d, dh, dd) : unboost(boost(d, Math.max(0, dh), Math.max(0, dd)), Math.max(0, -dh), Math.max(0, -dd));
  return { durability: next, applied: want ? goal : null, changed: true };
}

/**
 * Recipientes (Mochila Extra-planar e afins), ADR-078. O que está dentro conta para o peso do recipiente, NÃO para o da personagem;
 * o recipiente em si pesa o que o livro diz. Capacidade: etiqueta `recipiente:<kg>` no item, ou, para a Mochila Extra-planar,
 * o tipo (I a IV) no nome (125/250/500/750 kg, Livro dos Itens Mágicos, cap. X). Puro.
 */
import { normalizeTag } from "../combat/item-rules.js";

export const EXTRAPLANAR_KG: Readonly<Record<string, number>> = { i: 125, ii: 250, iii: 500, iv: 750 };
export const CONTAINER_FLAG = "container";
interface Named { readonly name: string; readonly system: { readonly tags?: string } }
/** Capacidade em kg, ou null se o item não é recipiente. */
export function containerCapacity(item: Named): number | null {
  const tagged = /(?:^|[,;\s])recipiente\s*[:=]\s*(\d+(?:[.,]\d+)?)/i.exec(item.system.tags ?? "");
  if (tagged) { const n = Number(tagged[1]!.replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : null; }
  const slug = normalizeTag(item.name);
  if (/^mochila-extra-?planar/.test(slug) || /mochila-extra-planar|mochila-extraplanar/.test(slug)) {
    const m = /(?:tipo-)?\b(iv|iii|ii|i)\b/.exec(slug.replace(/^mochila-extra-?planar-?/, "").replace(/-/g, " ") ) ?? /tipo-(iv|iii|ii|i)(?:-|$)/.exec(slug);
    if (m) return EXTRAPLANAR_KG[m[1]!] ?? null;
  }
  return null;
}
/** Peso (kg) do conteúdo, em gramas inteiras. Itens sem peso informado contam 0. */
export function contentsKg(list: readonly { quantity: number | null; weight: number | null }[]): number {
  let g = 0; for (const i of list) if (i.weight !== null && Number.isFinite(i.weight)) g += Math.round(i.weight * 1000) * Math.max(0, i.quantity ?? 1);
  return g / 1000;
}
/** Cabe mais este peso dentro do recipiente? */
export const fits = (capacity: number, currentKg: number, addKg: number): boolean => Math.round((currentKg + addKg) * 1000) <= Math.round(capacity * 1000);

/**
 * Munição (0.87.9, pedido de Lucas): arma à distância só atira com munição, escolhida na aba de combate; cada disparo gasta 1 do inventário.
 * Motor puro: diz que tipo de munição uma arma usa e se um item serve a ela.
 */
export type AmmoKind = "flecha" | "virote" | "bala" | "dardo";
const norm = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
/** Tipo de munição pela família do nome da arma (arcos → flechas; bestas → virotes; armas de pólvora → balas). Nome sem munição = null. */
export function ammoKindOf(weaponName: string): AmmoKind | null {
  const n = norm(weaponName);
  if (/^arco\b/.test(n)) return "flecha";
  if (/^besta\b/.test(n)) return "virote";
  if (/^zarabatana\b/.test(n)) return "dardo";   // não existe funda no livro
  if (/^(pistola de polvora|disparadora de polvora|devastadora ferrea|trabuco|pau de ferro)/.test(n)) return "bala";
  return null;
}
/** O item serve de munição do tipo? Precisa estar no grupo «Munição» e o nome começar pelo tipo (Flecha…, Virote…, Bala…). */
export const ammoMatches = (kind: AmmoKind, itemName: string, itemGroup: string): boolean => /^municao/.test(norm(itemGroup)) && norm(itemName).startsWith(kind);
/** Quantidade disponível (sem número = 1, como o resto do inventário). */
export const ammoQty = (q: unknown): number => { const n = Number(q ?? 1); return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0; };

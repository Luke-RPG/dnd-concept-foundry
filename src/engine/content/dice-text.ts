/** Dano escrito como o livro: "1d8", "6d6". Uma caixa só no lugar de "quantidade" + "faces". */
export interface DiceParts { count: number; sides: number }
export function parseDice(text: string, allowEmpty = false): DiceParts | null {
  const t = text.trim();
  if (t === "") return allowEmpty ? { count: 0, sides: 6 } : null;
  const m = /^(\d{1,2})\s*[dD]\s*(\d{1,3})$/.exec(t); if (!m) return null;
  const count = Number(m[1]), sides = Number(m[2]);
  return count >= 1 && sides >= 2 ? { count, sides } : null;
}
export const diceText = (count: number | null | undefined, sides: number | null | undefined): string =>
  count && sides ? `${count}d${sides}` : "";

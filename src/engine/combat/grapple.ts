/** Agarrar à distância: contas puras (ataque de toque e teste de Agarrar = For + BBA, p.14). */
export const SIZE_ORDER = ["fine", "diminutive", "tiny", "small", "medium", "large", "huge", "gargantuan", "colossal"] as const;
export const sizeAtMost = (size: string, max: string): boolean => { const a = SIZE_ORDER.indexOf(size as never), b = SIZE_ORDER.indexOf(max as never); return a >= 0 && b >= 0 && a <= b; };
export const grappleBonus = (bba: number | null, strMod: number | null): number | null => (bba === null || strMod === null ? null : bba + strMod);
export const touchHit = (natural: number, total: number, touchAc: number): boolean => natural === 20 || (natural !== 1 && total >= touchAc);

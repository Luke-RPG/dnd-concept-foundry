import { STAMINA_BASE, type SizeId } from "./base-rules.js";
export interface RuleReference { id: string; bookId: "player"; revision: "R95"; pages: number[]; decision?: string }
export const rule = (id: string, ...pages: number[]): RuleReference => ({ id, bookId: "player", revision: "R95", pages });
export const approvedRule = (id: string, decision: string, ...pages: number[]): RuleReference => ({ ...rule(id, ...pages), decision });
export const STANDARD_BBA = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 8, 8] as const;
export const SIZES = Object.keys(STAMINA_BASE) as SizeId[];
export const SIZE_RULES: Record<SizeId, {
  physicalCaps: { str: number; dex: number; con: number };
  adjustments: { str: number; dex: number; con: number };
  ac: number; bba: number; fortitude: number; reflex: number; speed: number; bonusDice: number;
}> = {
  small: { physicalCaps: { str: 16, dex: 24, con: 16 }, adjustments: { str: 0, dex: 0, con: 0 }, ac: 1, bba: 0, fortitude: 0, reflex: 1, speed: 6, bonusDice: 0 },
  medium: { physicalCaps: { str: 24, dex: 22, con: 24 }, adjustments: { str: 0, dex: 0, con: 0 }, ac: 0, bba: 0, fortitude: 0, reflex: 0, speed: 9, bonusDice: 0 },
  large: { physicalCaps: { str: 38, dex: 18, con: 38 }, adjustments: { str: 4, dex: -2, con: 2 }, ac: -1, bba: 2, fortitude: 2, reflex: -2, speed: 12, bonusDice: 3 },
  huge: { physicalCaps: { str: 56, dex: 16, con: 56 }, adjustments: { str: 12, dex: -4, con: 6 }, ac: -3, bba: 6, fortitude: 6, reflex: -4, speed: 15, bonusDice: 8 },
  gargantuan: { physicalCaps: { str: 76, dex: 12, con: 76 }, adjustments: { str: 30, dex: -8, con: 10 }, ac: -8, bba: 13, fortitude: 10, reflex: -8, speed: 18, bonusDice: 24 },
  colossal: { physicalCaps: { str: 160, dex: 10, con: 160 }, adjustments: { str: 42, dex: -10, con: 18 }, ac: -11, bba: 19, fortitude: 16, reflex: -10, speed: 21, bonusDice: 36 }
};
export function sizeRule(id: string): typeof SIZE_RULES[SizeId] | null {
  return Object.hasOwn(SIZE_RULES, id) ? SIZE_RULES[id as SizeId] : null;
}

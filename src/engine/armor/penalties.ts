/**
 * AUT-2c (ADR-059) — penalidades de armadura e escudo (R95 p.275–276): penalidade em perícias de Força/Destreza, redução de deslocamento,
 * Força mínima (bônus pela metade, mínimo 1; penalidades dobradas) e falha de magia (sem proficiência = falha automática). Puro.
 */
export interface WornGear {
  readonly name: string; readonly kind: "armor" | "shield"; readonly checkPenalty: number | null; readonly speedPenalty: string;
  readonly strengthReq: number | null; readonly proficient: boolean;
}
/** "9m→6m; 6m→4,5m" → pares [de, para] em metros. "sem redução" ou vazio → nenhum par. */
export function parseSpeedPenalty(text: string): [number, number][] {
  const out: [number, number][] = [];
  for (const m of (text ?? "").matchAll(/(\d+(?:[.,]\d+)?)\s*m\s*(?:→|->)\s*(\d+(?:[.,]\d+)?)\s*m/g)) out.push([Number(m[1]!.replace(",", ".")), Number(m[2]!.replace(",", "."))]);
  return out;
}
export const lacksStrength = (g: Pick<WornGear, "strengthReq">, strScore: number | null): boolean => g.strengthReq !== null && strScore !== null && strScore < g.strengthReq;
export interface ArmorEffects {
  readonly checkPenalty: number;                  // soma (≤ 0) aplicada a perícias de Força/Destreza
  readonly speedFrom: number | null; readonly speedTo: number | null;
  readonly spellFailure: readonly string[];       // equipamentos sem proficiência: magias falham automaticamente
  readonly weak: readonly string[];               // sem a Força mínima
}
export const NO_ARMOR: ArmorEffects = Object.freeze({ checkPenalty: 0, speedFrom: null, speedTo: null, spellFailure: [], weak: [] });
export function armorEffects(worn: readonly WornGear[], strScore: number | null, baseSpeed: number | null): ArmorEffects {
  let check = 0, to: number | null = null; const failing: string[] = [], weak: string[] = [];
  for (const g of worn) {
    const w = lacksStrength(g, strScore); if (w) weak.push(g.name);
    const p = Math.min(0, g.checkPenalty ?? 0); check += w ? p * 2 : p;
    if (!g.proficient) failing.push(g.name);
    if (baseSpeed !== null) for (const [from, reduced] of parseSpeedPenalty(g.speedPenalty)) if (from === baseSpeed) to = to === null ? reduced : Math.min(to, reduced);
  }
  return { checkPenalty: check, speedFrom: to === null ? null : baseSpeed, speedTo: to, spellFailure: failing, weak };
}

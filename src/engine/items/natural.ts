/** Armas naturais de raça/habilidade (garras, presas, chifres): linha «natural 1d6 cortante 20/2» no efeito da habilidade. Puro. */
export interface NaturalWeapon { readonly count: number; readonly sides: number; readonly type: string; readonly critMin: number; readonly critMultiplier: number }
const TYPES = ["perfurante", "cortante", "concussivo"];
export function naturalOf(effects: string): NaturalWeapon | null {
  const m = /^natural\s+(\d{1,2})d(\d{1,3})\s+([a-z]+)\s+(\d{2})\/(\d)\s*$/m.exec(effects); if (!m || !TYPES.includes(m[3]!)) return null;
  const critMin = Number(m[4]), critMultiplier = Number(m[5]); if (critMin < 15 || critMin > 20 || critMultiplier < 2 || critMultiplier > 4) return null;
  return { count: Number(m[1]), sides: Number(m[2]), type: m[3]!, critMin, critMultiplier };
}

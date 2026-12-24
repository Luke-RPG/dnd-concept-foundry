import type { SummonStatBlock } from "./stat-block.js";
/** Talentos do conjurador que melhoram os zumbis de Animar os Mortos (e Maior): Enxerto de Carne +10 PV, Força Cadavérica +2 de Força (sorte), Ossos Velozes +3 m. Devolve a ficha ajustada e o sufixo do modelo. */
export function zombieBuffs(block: SummonStatBlock, spellName: string, featSlugs: readonly string[]): { block: SummonStatBlock; variant: string } {
  if (!/^animar os mortos/i.test(spellName)) return { block, variant: "" };
  const has = (f: string) => featSlugs.includes(f), parts: string[] = []; let b: SummonStatBlock = block;
  if (has("enxerto-de-carne")) { b = { ...b, hp: b.hp + 10 }; parts.push("carne"); }
  if (has("forca-cadaverica")) { const sc = b.abilities.str.score + 2; b = { ...b, abilities: { ...b.abilities, str: { score: sc, mod: Math.floor((sc - 10) / 2) } } }; parts.push("forca"); }
  if (has("ossos-velozes")) { b = { ...b, speed: (b.speed ?? 0) + 3 }; parts.push("ossos"); }
  return { block: b, variant: parts.join("+") };
}

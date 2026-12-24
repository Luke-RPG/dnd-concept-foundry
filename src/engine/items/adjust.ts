/** Ajustes Mecânicos: quais objetos servem e como o ajuste entra/sai. Puro. */
export interface AdjustCfg { readonly hardness: number; readonly hp: number; readonly attack: number; readonly maxKg: number }
export interface AdjustCandidate { readonly id: string; readonly name: string; readonly category: string; readonly weight: number | null }
/** Objetos de até `maxKg` (peso desconhecido entra com aviso); só equipamento, e nunca um objeto que já esteja ajustado. */
export function eligible(items: readonly (AdjustCandidate & { readonly adjusted?: boolean })[], cfg: AdjustCfg): AdjustCandidate[] {
  return items.filter(i => i.category === "equipment" && !i.adjusted && (i.weight === null || i.weight <= cfg.maxKg));
}
const MARK = "[Ajuste Mecânico";
export const markerLine = (cfg: AdjustCfg, melee: boolean, untilLabel: string): string => `${MARK} até ${untilLabel}: +${cfg.hardness} de dureza e +${cfg.hp} PV (já somados na caixa de durabilidade)${melee ? `, +${cfg.attack} de acerto (circunstância)` : ""}]`;
export const withMarker = (notes: string, line: string): string => (stripMarker(notes) + "\n" + line).trim();
export const stripMarker = (notes: string): string => notes.split("\n").filter(l => !l.startsWith(MARK)).join("\n").trim();

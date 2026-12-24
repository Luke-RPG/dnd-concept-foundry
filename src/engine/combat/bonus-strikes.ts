/**
 * Golpes extras concedidos por talentos (ataque «de brinde» depois de um ataque): puro, decide QUAIS golpes extras existem; quem rola é o combate.
 * - Combater com Armas de Haste: arma de haste, ataque padrão que acertou → +1 golpe com a outra ponta, 1d4 + For concussivo, sem bônus mágicos.
 * - Finalização Esmagadora: alvo a 10% de vida ou menos → depois de CADA ataque, +1 golpe de escudo (ação livre): dado de dano da arma usada + For, concussivo
 *   (o livro diz «seu dado de dano» e o escudo não tem dado próprio: usamos o dado da arma do ataque; decisão registrada no CHANGELOG 0.52.0).
 */
import { slugOf } from "../items/automation.js";
export interface BonusIn {
  readonly feats: ReadonlySet<string>; readonly weaponName: string; readonly action: string; readonly attacksMade: number; readonly firstHit: boolean;
  readonly targetHp: number | null; readonly targetMax: number | null; readonly weaponDice: { readonly count: number; readonly sides: number } | null;
}
export interface BonusStrike { readonly key: string; readonly name: string; readonly count: number; readonly sides: number }
const HASTE = ["alabarda", "lanca", "lanca-longa", "guisarme", "glaive", "ranseur"];
export const isHasteWeapon = (name: string): boolean => { const s = slugOf(name); return HASTE.some(h => s === h || s.startsWith(h + "-")) && !s.startsWith("lanca-curta") && !s.startsWith("lanca-de-cavalaria"); };
export function bonusStrikes(i: BonusIn): BonusStrike[] {
  const out: BonusStrike[] = [];
  if (i.feats.has("combater-com-armas-de-haste") && i.action === "attack" && i.firstHit && isHasteWeapon(i.weaponName)) out.push({ key: "haste", name: "Outra ponta da arma", count: 1, sides: 4 });
  if (i.feats.has("finalizacao-esmagadora") && i.targetHp !== null && i.targetMax !== null && i.targetMax > 0 && i.targetHp > 0 && i.targetHp <= i.targetMax * 0.1) {
    const d = i.weaponDice ?? { count: 1, sides: 4 };
    for (let n = 0; n < i.attacksMade; n++) out.push({ key: "escudo", name: "Pancada de escudo", count: d.count, sides: d.sides });
  }
  return out;
}

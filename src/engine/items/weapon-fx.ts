/**
 * ADR-070 — efeitos de itens/talentos que mexem no ataque e no dano (`dano +N`, `dano +1d6`, `ataque +N | condição`) viram regras de arma
 * (mesma linguagem de `rulesFromText`). Sem condição: entram sempre. Com condição: o jogador marca no diálogo de ataque.
 */
import type { SourcedEffect } from "../effects/item-effects.js";

export interface FxChoice { readonly key: string; readonly label: string; readonly text: string; readonly itemId?: string }
const textOf = (e: SourcedEffect): string | null => {
  if (e.target.kind === "other" && e.target.other === "damage") return e.dice ? `dados ${e.dice} ${e.damageType ?? "concussivo"}` : `dano ${e.value > 0 ? "+" : ""}${e.value} ${e.damageType ?? "concussivo"}`;
  if (e.target.kind === "other" && e.target.other === "critMargin") return `margem ${e.value}`;   // diminui a margem de ameaça em N (19-20 → 18-20 com 1)
  if (e.target.kind === "other" && e.target.other === "dieStep") return `dado-passo ${e.value}`;
  if (e.target.kind === "other" && e.target.other === "critMult") return `multiplicador ${e.value}`;
  if (e.target.kind === "other" && e.target.other === "maximizeDice") return "maximizar";   // dados de dano da arma no máximo (rodado no combate)
  if (e.target.kind === "other" && e.target.other === "halfUpDice") return "metade-cima";   // dados da arma contam da metade para cima (Arrancada Demolidora, só em investida)
  if (e.target.kind === "other" && e.target.other === "doubleDice") return e.value > 1 ? `dobrar:${e.value}` : "dobrar";   // dobra o dado base da arma
  if (e.target.kind === "stat" && e.target.stat === "bba" && e.dice) return `bonusdado:${e.dice}:${e.source}`;   // dado de bônus no ataque: rolado à parte
  if (e.target.kind === "stat" && e.target.stat === "bba" && e.when !== "") return `ataque ${e.value > 0 ? "+" : ""}${e.value}`;
  return null;
};
const slug = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
/** Condição «em acerto crítico/brutal [, corpo a corpo|à distância]»: vale sozinha, só quando o golpe é crítico confirmado ou brutal (e a arma é do tipo dito). */
const CRIT_WHEN = /^em acerto (critico|brutal)/;
const critKind = (when: string): { crit: boolean; brutal: boolean; melee: boolean; ranged: boolean } | null => { const w = when.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); if (!CRIT_WHEN.test(w)) return null; return { crit: /critico/.test(w), brutal: /brutal/.test(w), melee: /corpo a corpo/.test(w), ranged: /distancia/.test(w) }; };
/** Regras de dano extra que valem neste golpe crítico/brutal. */
export function critFx(effects: readonly SourcedEffect[], hit: { crit: boolean; brutal: boolean; ranged: boolean }): string[] {
  const out: string[] = [];
  for (const e of effects) { const k = critKind(e.when); if (!k || e.advantage) continue; const text = textOf(e); if (!text) continue;
    if ((k.crit && hit.crit) || (k.brutal && hit.brutal)) if (!(k.melee && hit.ranged) && !(k.ranged && !hit.ranged)) out.push(text); }
  return out;
}
/** `weaponName`: arma do ataque; condição «arma:<id>» (talento «de arma escolhida») vale sozinha quando é a arma escolhida. */
export function weaponFx(effects: readonly SourcedEffect[], weaponName = ""): { auto: string[]; choices: FxChoice[]; /** texto do efeito → nome da fonte (para explicar o dano) */ sources: Record<string, string> } {
  const auto: string[] = [], choices: FxChoice[] = [], sources: Record<string, string> = {};
  effects.forEach((e, n) => {
    const text = textOf(e); if (!text || e.advantage || critKind(e.when)) return;
    if (!(text in sources)) sources[text] = e.source;
    if (e.when.trim() === "arma-natural") { if (/\(natural\)$/i.test(weaponName)) auto.push(text); return; }   // só nas armas naturais (garras, presas…)
    const am = /^arma:(.+)$/.exec(e.when.trim());
    if (am) { if (weaponName && slug(weaponName) === am[1]) auto.push(text); return; }
    if (e.when === "") auto.push(text); else choices.push({ key: "w" + n, label: `${e.source} · ${e.when} (${text.replace(/^dados /, "+").replace(/^dano /, "dano ")})`, text, ...(e.itemId ? { itemId: e.itemId } : {}) });
  });
  return { auto, choices, sources };
}

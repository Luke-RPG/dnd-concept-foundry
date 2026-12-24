/** F5-01 — Aplica classe e raça/subtipo (itens do personagem) sobre os dados da ficha, só para o CÁLCULO (nada é gravado). Puro. */
import type { ActorData } from "../../data/contracts.js";
import { ABILITIES } from "../../data/contracts.js";
import { rowAt, type ClassData, type RaceData, type ClassRow } from "./class-table.js";

export interface ProgressionInfo {
  readonly className: string; readonly raceName: string; readonly level: number | null; readonly row: ClassRow | null;
  readonly hasClass: boolean; readonly hasRace: boolean; readonly replaced: readonly string[]; readonly warnings: readonly string[];
}
export const NO_PROGRESSION: ProgressionInfo = Object.freeze({ className: "", raceName: "", level: null, row: null, hasClass: false, hasRace: false, replaced: [], warnings: [] });

/**
 * Classe: BBA e resistências BASE vêm da linha do nível (substituem os campos "base" digitados).
 * Raça/subtipo: modificadores de atributo somam à pontuação digitada (digite a pontuação SEM o modificador racial); bônus de BBA e de
 * resistência somam às bases; o campo "BBA de subtipo" digitado deixa de contar (a raça o substitui).
 */
export function applyProgression(data: ActorData, cls: { name: string; data: ClassData } | null, race: { name: string; data: RaceData } | null): { data: ActorData; info: ProgressionInfo } {
  if (!cls && !race) return { data, info: NO_PROGRESSION };
  const level = data.identity.level, warnings: string[] = [], replaced: string[] = [];
  const out = structuredClone(data) as ActorData;
  let row: ClassRow | null = null;
  if (cls) {
    row = level === null ? null : rowAt(cls.data, level);
    if (row) {
      out.bbaMode = "base"; out.bases.bba = row.bba; out.bases.fortitude = row.fortitude; out.bases.reflex = row.reflex; out.bases.will = row.will;
      for (const [k, v] of [["BBA", data.bases.bba], ["Fortitude", data.bases.fortitude], ["Reflexos", data.bases.reflex], ["Vontade", data.bases.will]] as const) if (v !== null && v !== 0) replaced.push(`${k} base digitado (${v})`);
    } else warnings.push(level === null ? "Defina o nível do personagem para a classe valer." : "Nível fora de 1 a 20: a classe não foi aplicada.");
  }
  if (race) {
    const r = race.data;
    for (const id of ABILITIES) { const mod = r[id]; if (mod !== 0 && out.abilities[id].base !== null) out.abilities[id] = { base: out.abilities[id].base + mod }; }
    if (out.bases.bba !== null) out.bases.bba += r.bbaBonus;
    if (out.bases.fortitude !== null) out.bases.fortitude += r.fortitude;
    if (out.bases.reflex !== null) out.bases.reflex += r.reflex;
    if (out.bases.will !== null) out.bases.will += r.will;
    if (out.direct.bbaSubtype !== 0) { replaced.push(`BBA de subtipo digitado (${out.direct.bbaSubtype})`); out.direct.bbaSubtype = 0; }
    if (!cls && (r.bbaBonus !== 0 || r.fortitude !== 0 || r.reflex !== 0 || r.will !== 0) && out.bbaMode === "auto") warnings.push("O bônus de BBA da raça só entra com uma classe (BBA automático por nível usa a tabela geral).");
  }
  return { data: out, info: { className: cls?.name ?? "", raceName: race?.name ?? "", level, row, hasClass: !!cls, hasRace: !!race, replaced, warnings } };
}

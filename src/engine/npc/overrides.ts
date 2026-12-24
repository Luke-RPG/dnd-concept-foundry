/**
 * Ficha de NPC: o Mestre digita o valor FINAL que quer ver (CA, PV, resistências, perícias…).
 * Estas funções puras descobrem qual ajuste gravar para o total calculado ficar igual ao digitado.
 * Nada é «travado»: o valor continua sendo calculado (atributos, itens, efeitos), só ganha um ajuste manual.
 */
import type { AbilityId, ActorData, SkillData } from "../../data/contracts.js";
import { deriveActor, type ActorDerived } from "../stats.js";

export type Patch = Record<string, unknown>;
interface Calc { readonly value: number | null; readonly inputs: readonly { readonly id: string; readonly value: number | null }[] }

const sumOthers = (calc: Calc, ignore: string): number =>
  calc.inputs.filter(i => i.id !== ignore && i.value !== null).reduce((a, i) => a + (i.value as number), 0);

/** Novo valor do campo ajustável para o total ficar `typed`; se o total ainda não existe (campo vazio), usa a soma das outras partes. */
export function shift(calc: Calc, typed: number, current: number | null, baseId: string): number {
  if (calc.value !== null) return (current ?? 0) + typed - calc.value;
  return typed - sumOthers(calc, baseId);
}
const whole = (n: number): number => Math.round(n);

export function acPatch(d: ActorDerived, data: ActorData, typed: number): Patch {
  return { "system.bases.naturalArmor": shift(d.ac, whole(typed), data.bases.naturalArmor, "naturalArmor") };
}
/** CA de toque: muda a deflexão e compensa na armadura natural, para a CA normal não mudar. */
export function touchPatch(d: ActorDerived, data: ActorData, typed: number): Patch {
  if (d.touchAC.value === null) return {};
  const delta = whole(typed) - d.touchAC.value;
  return { "system.bases.deflection": (data.bases.deflection ?? 0) + delta, "system.bases.naturalArmor": (data.bases.naturalArmor ?? 0) - delta };
}
export function hpPatch(d: ActorDerived, data: ActorData, typed: number): Patch {
  const value = whole(typed);
  // sem dados de vida lançados, o PV máximo digitado vira o valor manual (com dados de vida lançados, vira só um ajuste e os dados continuam valendo)
  if (data.hpMode === "manual" || (d.hpMax.value === null && data.hpGrants.length === 0)) return { ...(data.hpMode === "manual" ? {} : { "system.hpMode": "manual" }), "system.bases.hp": shift(d.hpMax, value, data.hpMode === "manual" ? data.bases.hp : null, "hitDiceSum") };
  const next = (data.direct.hpOther ?? 0) + (d.hpMax.value === null ? value - sumOthers(d.hpMax, "direct.hpOther") : value - d.hpMax.value);
  return { "system.direct.hpOther": next, "system.direct.hpOtherSource": data.direct.hpOtherSource.trim() || "Ajuste manual (NPC)" };
}
export function savePatch(d: ActorDerived, data: ActorData, id: "fortitude" | "reflex" | "will", typed: number): Patch {
  return { [`system.bases.${id}`]: shift(d[id], whole(typed), data.bases[id], "base") };
}
export function initiativePatch(d: ActorDerived, data: ActorData, typed: number): Patch {
  return { "system.direct.initiative": (data.direct.initiative ?? 0) + whole(typed) - (d.initiative.value ?? 0) };
}
export function bbaPatch(d: ActorDerived, data: ActorData, typed: number): Patch {
  const value = whole(typed);
  if (d.bba.value === null) return { "system.bbaMode": "total", "system.bases.bba": value };
  if (data.bbaMode === "total") return { "system.bases.bba": shift(d.bba, value, data.bases.bba, "base") };
  return { "system.direct.bbaOther": (data.direct.bbaOther ?? 0) + value - d.bba.value };
}
/** `typed` é o valor do atributo (não o modificador). */
export function abilityPatch(d: ActorDerived, data: ActorData, id: AbilityId, typed: number): Patch {
  const now = d.abilities[id].score, base = data.abilities[id].base;
  const size = d.abilities[id].sizeAdjustment ?? 0;
  return { [`system.abilities.${id}.base`]: now === null ? whole(typed) - size : (base ?? 10) + whole(typed) - now };
}
export function rmPatch(shown: number, raw: number, typed: number): Patch {
  return { "system.magicResistance": Math.max(0, Math.min(99, raw + whole(typed) - shown)) };
}
/** Perícia: `shown` é o total mostrado na ficha (atributo + graduações + ajustes + efeitos). Devolve a lista nova de perícias. */
export function skillPatch(skills: readonly SkillData[], id: string, shown: number | null, typed: number): Patch {
  const rows = skills.map(s => ({ ...s }));
  const row = rows.find(s => s.id === id);
  if (!row) return {};
  row.base = (row.base ?? 0) + whole(typed) - (shown ?? 0);
  return { "system.skills": rows };
}

/** Padrões de um NPC novo: só o nível 1 (o cálculo de PV precisa dele). PV, resistências e BBA ficam vazios, para os sistemas da ficha completa (dados de vida, classe, raça) continuarem funcionando. */
export function npcDefaults(system: { identity?: { level?: number | null } } | undefined): Patch {
  return system?.identity?.level == null ? { "system.identity.level": 1 } : {};
}
function applyPatch(data: ActorData, patch: Patch): ActorData {
  const copy = structuredClone(data) as unknown as Record<string, unknown>;
  for (const [path, value] of Object.entries(patch)) {
    const parts = path.replace(/^system\./, "").split(".");
    let o = copy; for (const k of parts.slice(0, -1)) o = o[k] as Record<string, unknown>;
    o[parts.at(-1)!] = value;
  }
  return copy as unknown as ActorData;
}
/**
 * Depois de mudar um atributo ou o nível, as outras caixas da ficha (CA, PV, resistências, iniciativa, BBA) continuam mostrando
 * o mesmo número: cada caixa do NPC é independente, como na ficha de NPC do PF2e. Só a caixa editada muda.
 * (Compara só o cálculo-base; bônus de itens e efeitos continuam somando por cima, como sempre.)
 */
export function keepTotals(data: ActorData, patch: Patch, skillAbility?: AbilityId): Patch {
  try {
    const od = deriveActor(data); let next = applyPatch(data, patch); const out: Patch = { ...patch };
    const merge = (p: Patch): void => { Object.assign(out, p); next = applyPatch(next, p); };
    let nd = deriveActor(next);
    for (const id of ["fortitude", "reflex", "will"] as const) if (od[id].value !== null && nd[id].value !== null && od[id].value !== nd[id].value) merge(savePatch(nd, next, id, od[id].value));
    if (od.initiative.value !== null && nd.initiative.value !== null && od.initiative.value !== nd.initiative.value) merge(initiativePatch(nd, next, od.initiative.value));
    if (od.bba.value !== null && nd.bba.value !== null && od.bba.value !== nd.bba.value) merge(bbaPatch(nd, next, od.bba.value));
    if (od.hpMax.value !== null && nd.hpMax.value !== null && od.hpMax.value !== nd.hpMax.value) merge(hpPatch(nd, next, od.hpMax.value));
    nd = deriveActor(next);
    if (od.ac.value !== null && nd.ac.value !== null && od.ac.value !== nd.ac.value) merge(acPatch(nd, next, od.ac.value));
    nd = deriveActor(next);
    if (od.touchAC.value !== null && nd.touchAC.value !== null && od.touchAC.value !== nd.touchAC.value) merge(touchPatch(nd, next, od.touchAC.value));
    if (skillAbility) {
      const before = od.abilities[skillAbility].value, after = deriveActor(next).abilities[skillAbility].value;
      if (before !== null && after !== null && before !== after) out["system.skills"] = (next.skills ?? []).map(r => r.ability === skillAbility ? { ...r, base: (r.base ?? 0) + before - after } : { ...r });
    }
    return out;
  } catch { return patch; }
}
export function abilityKeepPatch(d: ActorDerived, data: ActorData, id: AbilityId, typed: number): Patch { return keepTotals(data, abilityPatch(d, data, id, typed), id); }
export function levelKeepPatch(data: ActorData, level: number): Patch { return keepTotals(data, { "system.identity.level": level }); }

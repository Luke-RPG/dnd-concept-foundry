/** F4-03 — Valida o que a ficha do item vai salvar: aplica as mudanças (caminhos "system.a.b.c" achatados, como o formulário envia) sobre o item atual e roda as validações PT-BR. Puro. */
import { validateRules, type ItemRules } from "../combat/item-rules.js";
import { validatePassive, type PassiveData } from "../modifiers/from-items.js";
import { validateSpell, type SpellData } from "../spells/spell-data.js";
import { validateClassData, validateRace, type ClassData, type RaceData } from "../progression/class-table.js";

export function applyFlatChanges(current: object, flat: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const out = structuredClone(current) as Record<string, unknown>;
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split("."); if (parts.some(p => p === "__proto__" || p === "constructor" || p === "prototype")) continue;
    let node = out;
    for (const key of parts.slice(0, -1)) { const next = node[key]; if (typeof next !== "object" || next === null) node[key] = {}; node = node[key] as Record<string, unknown>; }
    node[parts[parts.length - 1]!] = value;
  }
  return out;
}
/** `system` = dados salvos do item; `flat` = mudanças do formulário. Devolve as mensagens (vazio = pode salvar). */
export function validateItemChanges(system: object, flat: Readonly<Record<string, unknown>>): string[] {
  const merged = applyFlatChanges({ system }, flat).system as { category?: string; rules?: ItemRules; passive?: PassiveData; classData?: ClassData; raceData?: RaceData; spellData?: SpellData };
  return [...validateRules(merged.rules).map(i => i.message), ...validatePassive(merged.passive).map(i => i.message),
    ...(merged.category === "class" ? validateClassData(merged.classData).errors : []), ...(merged.category === "race" ? validateRace(merged.raceData) : []), ...(merged.category === "spell" ? validateSpell(merged.spellData) : [])];
}

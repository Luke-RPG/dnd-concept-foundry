import { NUMERIC_KEYS, type NumericKey } from "./contracts.js";
export interface NumericDefinition { readonly key: NumericKey; readonly unit: "level" | "score" | "modifier" | "points" | "armor-class"; readonly availability: "snapshot" | "derived" | "fixture"; readonly phases: readonly ["stat", "check"] }
export const NUMERIC_CATALOG: readonly NumericDefinition[] = Object.freeze(NUMERIC_KEYS.map(key => Object.freeze({ key,
  unit: key === "source.level" || key === "source.classLevel" ? "level" : key.endsWith(".base") || key.endsWith(".score") ? "score" :
    key === "source.hpMax" || key === "source.staminaMax" ? "points" : key === "source.ac" || key === "source.touchAC" ? "armor-class" : "modifier",
  availability: key === "source.classLevel" ? "fixture" : key === "source.level" || key.endsWith(".base") ? "snapshot" : "derived",
  phases: Object.freeze(["stat", "check"] as const)
})));

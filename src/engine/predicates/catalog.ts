export const PREDICATE_LIMITS = Object.freeze({ depth: 16, nodes: 128, children: 32, facts: 256, collection: 256, batch: 256, visits: 32768 });
export const FACT_CATALOG = Object.freeze({
  "source.level": { type: "number", phases: ["stat", "check"] },
  "source.tags": { type: "collection", phases: ["stat", "check"] },
  "source.specializations": { type: "collection", phases: ["stat", "check"] },
  "source.activeEffects": { type: "collection", phases: ["stat", "check"] },
  "item.equipped": { type: "boolean", phases: ["stat", "check"] },
  "target.tags": { type: "collection", phases: ["check"] },
  "check.kind": { type: "string", phases: ["check"] }
} as const);
for (const definition of Object.values(FACT_CATALOG)) { Object.freeze(definition.phases); Object.freeze(definition); }
export type FactKey = keyof typeof FACT_CATALOG;
export function isFactKey(key: unknown): key is FactKey { return typeof key === "string" && Object.hasOwn(FACT_CATALOG, key); }

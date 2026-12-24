/** ADR-070 — auras recebidas por cada ficha (só em memória, calculadas por este cliente; nunca gravadas). */
import type { SourcedEffect } from "../engine/effects/item-effects.js";
const incoming = new Map<string, readonly SourcedEffect[]>();
export const auraIn = (key: string | undefined | null): readonly SourcedEffect[] => (key ? incoming.get(key) : undefined) ?? [];
export function setAuraIn(map: ReadonlyMap<string, readonly SourcedEffect[]>): string[] {
  const changed: string[] = [], keys = new Set([...incoming.keys(), ...map.keys()]);
  for (const k of keys) { const next = map.get(k) ?? [], prev = incoming.get(k) ?? []; if (JSON.stringify(next) !== JSON.stringify(prev)) { changed.push(k); if (next.length) incoming.set(k, next); else incoming.delete(k); } }
  return changed;
}

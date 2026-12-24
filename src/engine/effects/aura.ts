/**
 * ADR-070 — auras: efeitos que valem para outras criaturas perto do dono. Puro (sem Foundry): quem calcula é o adaptador, em cada cliente,
 * a partir das fichas e das posições dos tokens da cena; nada é gravado nem enviado (ADR-041, sem sockets).
 * Disposição: igual à do dono = aliado; oposta (amigável × hostil) = inimigo; neutra não recebe nada.
 */
import type { SourcedEffect } from "./item-effects.js";

export interface AuraPoint { readonly key: string; readonly disposition: number; readonly x: number; readonly y: number; /** quem é o dono, se esta criatura é companheira/invocação/montaria de alguém */ readonly owner?: string }
export interface AuraEmitter extends AuraPoint { readonly effects: readonly SourcedEffect[] }

export function auraFor(receivers: readonly AuraPoint[], emitters: readonly AuraEmitter[], distance: (a: AuraPoint, b: AuraPoint) => number): ReadonlyMap<string, SourcedEffect[]> {
  const out = new Map<string, SourcedEffect[]>();
  for (const em of emitters) for (const e of em.effects) {
    if (!e.aura) continue;
    for (const r of receivers) {
      if (r.key === em.key) continue;
      if (e.aura.mode === "companions") { if (r.owner !== em.key || (e.aura.radius > 0 && distance(em, r) > e.aura.radius + 0.001)) continue; }
      else {
      const same = r.disposition === em.disposition && r.disposition !== 0, foe = r.disposition * em.disposition < 0;
      if (e.aura.mode === "enemies" ? !foe : !same) continue;
      if (distance(em, r) > e.aura.radius + 0.001) continue;
      }
      const { aura: _drop, ...rest } = e; void _drop;
      (out.get(r.key) ?? out.set(r.key, []).get(r.key)!).push({ ...rest, source: `${e.source} (aura)` });
    }
  }
  return out;
}

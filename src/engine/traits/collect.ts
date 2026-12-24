/** Junta os traços de todas as fontes do personagem (raça + anotações manuais da ficha). Puro. */
import { mergeLanguages, mergeSenses, mergeSpeeds, parseLanguages, parseSenses, spellResistance, type Origin, type SenseResult, type Speeds } from "./traits.js";
export interface TraitProfile { readonly senses: string; readonly languages: string; readonly moveLand: number | null; readonly moveFly: number | null; readonly moveSwim: number | null; readonly moveClimb: number | null; readonly rmBase: number | null; readonly rmHalfLevel: boolean; readonly rmAbility?: string }
export interface TraitSourceInput { readonly origin: Origin; readonly profile: TraitProfile }
export interface TraitSummary { readonly senses: readonly SenseResult[]; readonly speeds: Speeds; readonly languages: readonly { name: string; origins: Origin[] }[]; readonly rm: number; readonly rmParts: readonly { origin: Origin; value: number }[]; readonly errors: readonly string[] }
export const EMPTY_TRAITS: TraitSummary = Object.freeze({ senses: [], speeds: {}, languages: [], rm: 0, rmParts: [], errors: [] });
const num = (v: number | null): number | undefined => (v === null ? undefined : v);
export function collectTraits(sources: readonly TraitSourceInput[], manual: { senses: string; languages: string; rm: number }, level: number | null, mods: Readonly<Record<string, number | null>> = {}): TraitSummary {
  const errors: string[] = [], manualOrigin: Origin = { kind: "manual", name: "Ficha" };
  const senseSources = sources.map(s => { const r = parseSenses(s.profile.senses); errors.push(...r.errors.map(e => `${s.origin.name}: ${e}`)); return { value: r.senses, origin: s.origin }; });
  const m = parseSenses(manual.senses); errors.push(...m.errors.map(e => `Ficha: ${e}`)); senseSources.push({ value: m.senses, origin: manualOrigin });
  const speeds = mergeSpeeds(sources.map(s => ({ value: { ...(num(s.profile.moveLand) !== undefined ? { land: s.profile.moveLand! } : {}), ...(num(s.profile.moveFly) !== undefined ? { fly: s.profile.moveFly! } : {}), ...(num(s.profile.moveSwim) !== undefined ? { swim: s.profile.moveSwim! } : {}), ...(num(s.profile.moveClimb) !== undefined ? { climb: s.profile.moveClimb! } : {}) }, origin: s.origin })));
  const languages = mergeLanguages([...sources.map(s => ({ value: parseLanguages(s.profile.languages), origin: s.origin })), { value: parseLanguages(manual.languages), origin: manualOrigin }]);
  const rmParts = sources.map(s => ({ origin: s.origin, value: spellResistance(s.profile.rmBase ?? 0, s.profile.rmHalfLevel, level, s.profile.rmAbility ? (mods[s.profile.rmAbility] ?? 0) : null) })).filter(p => p.value > 0);
  if (manual.rm > 0) rmParts.push({ origin: manualOrigin, value: manual.rm });
  return { senses: mergeSenses(senseSources), speeds, languages, rm: rmParts.reduce((a, p) => a + p.value, 0), rmParts, errors };
}

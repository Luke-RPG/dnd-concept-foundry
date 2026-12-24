/**
 * AUT-6 (ADR-062) — ferramenta do Mestre para preencher os dados das magias do mundo a partir do texto (nada é gravado sem `apply: true`).
 * Uso no console do navegador, só para o Mestre: `await game.system.tools.suggestSpells({ apply: false })` (relatório) e depois `{ apply: true }`.
 * Só preenche campos vazios; sempre devolve o relatório com o que mudou e as notas de dúvida.
 */
import { suggestSpell } from "../engine/spells/extract.js";
import { ruleOf } from "../engine/spells/spell-rules.js";
import { dispelKey } from "../engine/spells/dispel.js";
import { normalizeTag } from "../engine/combat/item-rules.js";
import { blocksOfSpell } from "./summon.js";
import { automationLevel, complexitySigns, COMPLEXITY_SIGNS, type AutomationLevel } from "../engine/spells/automation-level.js";
import type { SpellData } from "../engine/spells/spell-data.js";

type SpellItem = { id: string; name: string; system: { category: string; description: string; spellData: SpellData } };
export interface SuggestReport { total: number; changed: number; applied: boolean; fields: Record<string, number>; notes: { name: string; notes: string[] }[]; sample: { name: string; patch: Record<string, unknown> }[]; types: Record<string, number>; dcs: Record<string, number> }

function flatten(patch: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (k === "damage" && v && typeof v === "object") for (const [dk, dv] of Object.entries(v as Record<string, unknown>)) out[`system.spellData.damage.${dk}`] = dv;
    else out[`system.spellData.${k}`] = v;
  }
  return out;
}
export async function suggestSpells(opts: { apply?: boolean; circles?: number[] } = {}): Promise<SuggestReport> {
  if (!game.user?.isGM) throw new Error("Somente o Mestre.");
  const spells = (game.items as unknown as { contents: SpellItem[] }).contents.filter(i => i.system.category === "spell" && (!opts.circles || opts.circles.includes(i.system.spellData.circle)));
  const report: SuggestReport = { total: spells.length, changed: 0, applied: opts.apply === true, fields: {}, notes: [], sample: [], types: {}, dcs: {} };
  const updates: Record<string, unknown>[] = [];
  for (const s of spells) {
    const r = suggestSpell(s.system.description ?? "", s.system.spellData);
    if (r.notes.length) report.notes.push({ name: s.name, notes: [...r.notes] });
    const keys = Object.keys(r.patch); if (!keys.length) continue;
    { const dm = r.patch["damage"] as { type: string } | undefined; if (dm) report.types[dm.type] = (report.types[dm.type] ?? 0) + 1; const dc = r.patch["specialistDc"]; if (dc !== undefined) report.dcs[String(dc)] = (report.dcs[String(dc)] ?? 0) + 1; }
    report.changed++; for (const k of keys) report.fields[k] = (report.fields[k] ?? 0) + 1;
    if (report.sample.length < 12) report.sample.push({ name: s.name, patch: r.patch });
    updates.push({ _id: s.id, ...flatten(r.patch) });
  }
  if (opts.apply && updates.length) for (let i = 0; i < updates.length; i += 50) await (Item as unknown as { updateDocuments(u: Record<string, unknown>[]): Promise<unknown> }).updateDocuments(updates.slice(i, i + 50));
  return report;
}
/** Relatório (só leitura) das fichas de criatura lidas das magias: quais passam limpas e o que o parser não entendeu. */
export function summonReport(): { spells: number; blocks: number; ok: number; bad: { spell: string; creature: string; problems: readonly string[] }[]; list: { spell: string; creature: string; level: number; hp: number; ac: number; attacks: number }[] } {
  const items = (game as unknown as { items: Iterable<{ name: string; system: { category: string; description?: string } }> }).items;
  const out = { spells: 0, blocks: 0, ok: 0, bad: [] as { spell: string; creature: string; problems: readonly string[] }[], list: [] as { spell: string; creature: string; level: number; hp: number; ac: number; attacks: number }[] };
  for (const i of items) {
    if (i.system.category !== "spell") continue; const r = blocksOfSpell(i.system.description ?? ""); if (!r.ok.length && !r.bad.length) continue;
    out.spells++; out.blocks += r.ok.length + r.bad.length; out.ok += r.ok.length;
    for (const b of r.ok) out.list.push({ spell: i.name, creature: b.name, level: b.level, hp: b.hp, ac: b.ac, attacks: b.attacks.length });
    for (const b of r.bad) out.bad.push({ spell: i.name, creature: b.name, problems: b.problems });
  }
  return out;
}
/** AUT-9: triagem (só leitura) das magias por nível de automação e sinais de complexidade, por círculo. */
export function automationReport(): { total: number; levels: Record<AutomationLevel, number>; signs: Record<string, number>; complex: { spell: string; circle: number; signs: string[] }[]; partial: { spell: string; circle: number; signs: string[] }[] } {
  const items = (game as unknown as { items: Iterable<{ name: string; system: { category: string; description?: string; effects?: string; spellData?: SpellData } }> }).items;
  const out = { total: 0, levels: { automatic: 0, partial: 0, complex: 0, text: 0, manual: 0 } as Record<AutomationLevel, number>, signs: {} as Record<string, number>, complex: [] as { spell: string; circle: number; signs: string[] }[], partial: [] as { spell: string; circle: number; signs: string[] }[] };
  const label = Object.fromEntries(COMPLEXITY_SIGNS.map(s => [s.id, s.label]));
  for (const i of items) {
    if (i.system.category !== "spell") continue; const sd = i.system.spellData, desc = i.system.description ?? ""; out.total++;
    const signs = complexitySigns(desc), facts = { damage: !!sd && (sd.damage.count > 0 || sd.damage.flat > 0), save: !!sd && sd.save !== "none", attack: !!sd && sd.attack !== "none", area: !!sd && sd.areaShape !== "none" && sd.areaShape !== "other", effects: !!(i.system.effects ?? "").trim(), summon: blocksOfSpell(desc).ok.length > 0 };
    const rule = ruleOf(normalizeTag(i.name)), level: AutomationLevel = rule ? (rule.manual ? "manual" : "automatic") : dispelKey(normalizeTag(i.name)) ? "automatic" : automationLevel(facts, signs); out.levels[level]++; for (const s of signs) out.signs[label[s] ?? s] = (out.signs[label[s] ?? s] ?? 0) + 1;
    const row = { spell: i.name, circle: sd?.circle ?? -1, signs: signs.map(s => label[s] ?? s) }; if (level === "complex") out.complex.push(row); else if (level === "partial") out.partial.push(row);
  }
  return out;
}
export function activateSpellTools(): void {
  Hooks.once("ready", () => { if (game.user?.isGM) (game as unknown as { system: { tools?: unknown } }).system.tools = { suggestSpells, summonReport, automationReport }; });
}

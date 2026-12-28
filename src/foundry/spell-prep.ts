/**
 * ADR-065 — Preparação de magias no Foundry: janela "Preparação de Magias" (grimório = magias conhecidas) e dados da aba Magias.
 * Estado em flags do ator: `prepared` (entradas) e `preparedUsed` (ids já conjurados, riscados até o descanso). Regras em engine/spells/prepared.ts.
 */
import { slotsAt } from "../engine/spells/cast.js";
import { applySlotMax, normalizeSlotMax, normalizeUsed } from "../engine/spells/state.js";
import { abilityBonusSlots } from "../engine/spells/ability-slots.js";
import { applyPicks, emptyCount, normalizePrepared, normalizeUsedIds, prune, type PreparedEntry } from "../engine/spells/prepared.js";
import type { ClassData } from "../engine/progression/class-table.js";
import { NS, notify } from "./combat-runtime.js";

import { castAbilityOf, isCasterClass } from "./cast-ability.js";
export const FLAG_PREPARED = "prepared", FLAG_PREPARED_USED = "preparedUsed";
interface Item { id: string; name: string; img?: string; system: { category: string; description?: string; spellData?: { circle: number }; classData?: ClassData } }
interface Actor { id: string; isOwner: boolean; items: { contents: Item[]; get(id: string): Item | undefined }; system: { identity: { level: number | null } }; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown> }
const T = (k: string, d?: Record<string, unknown>) => d ? game.i18n.format("DNDCONCEPT.Prep." + k, d) : game.i18n.localize("DNDCONCEPT.Prep." + k);
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const casterClass = (a: Actor) => a.items.contents.find(i => isCasterClass(a as never, i as never));
const levelOf = (a: Actor) => { const n = a.system.identity.level; return typeof n === "number" && Number.isSafeInteger(n) && n >= 1 ? n : 0; };
const known = (a: Actor) => a.items.contents.filter(i => i.system.category === "spell").map(i => ({ itemId: i.id, circle: i.system.spellData?.circle ?? 0 }));
export const preparesSpells = (a: Actor): boolean => casterClass(a)?.system.classData?.prepares === true;
/** espaços extras por círculo vindos de talentos («espacos:N +K»); círculos que a classe ainda não tem não ganham nada */
/** Máximo automático (tabela da classe + itens + dons). */
export const slotBonusAuto = (a: Actor, total: number[]): number[] => { const fx = ((a.system as unknown as { itemEffects?: { target: { kind: string; other?: string; key?: string }; value: number; when: string }[] }).itemEffects ?? []).filter(x => x.target.kind === "other" && x.target.other === "slotBonus" && x.when === ""); const own = ownBonusSlots(a); return total.map((t, c) => t + (t > 0 ? fx.filter(x => Number(x.target.key) === c).reduce((s, x) => s + x.value, 0) + (c >= 1 ? own[c] ?? 0 : 0) : 0)); /* o 0º círculo (truques) também tem espaços (Lucas, 27/12/2026) */ };
/** Espaços adicionais do atributo de conjuração (p.5–7, ADR-079): toda classe que conjura, pelo atributo de conjuração dela; só em círculos que a classe já tem. */
export function ownBonusSlots(a: Actor): number[] {
  const cls = casterClass(a), ab = cls ? castAbilityOf(a as never, cls as never) : ""; if (!ab) return [];
  const mod = (a.system as unknown as { derived?: { abilities?: Record<string, { baseValue?: number | null; value: number | null } | undefined> } }).derived?.abilities?.[ab]?.value;   // 28/12/2026 (Lucas): espaços adicionais pelo valor TOTAL do atributo (livro p.7: «com base em seu valor de…»)
  return typeof mod === "number" ? abilityBonusSlots(mod) : [];
}
export const FLAG_SLOT_MAX = "spellSlotMax";
/** Máximo final: o automático, trocado pelo que Mestre/jogador digitou à mão (1.1.0). */
export const slotBonusOf = (a: Actor, total: number[]): number[] => applySlotMax(slotBonusAuto(a, total), normalizeSlotMax(a.getFlag?.(NS, FLAG_SLOT_MAX)));
export const totalSlots = (a: Actor): number[] => { const c = casterClass(a); return c?.system.classData ? slotBonusOf(a, slotsAt(c.system.classData, levelOf(a))) : []; };
export const preparedOf = (a: Actor): PreparedEntry[] => prune(normalizePrepared(a.getFlag(NS, FLAG_PREPARED)), known(a), totalSlots(a));
export const usedIdsOf = (a: Actor): string[] => normalizeUsedIds(a.getFlag(NS, FLAG_PREPARED_USED));

/** Grupos por círculo da aba principal para quem prepara: magias preparadas (riscadas se já conjuradas) e espaços vazios. */
export function preparedGroups(a: Actor) {
  const total = totalSlots(a), entries = preparedOf(a), used = new Set(usedIdsOf(a)), spent = normalizeUsed(a.getFlag?.(NS, "spellUsed"));
  const groups: { circle: number; total: number; left: number; items: { descText: string; entryId: string; id: string; name: string; img: string; used: boolean; higher: boolean; spellCircle: number }[]; empty: number[] }[] = [];
  total.forEach((n, circle) => {
    if (!n) return;
    const items = entries.filter(e => e.circle === circle).map(e => { const it = a.items.get(e.itemId)!; const sc = it.system.spellData?.circle ?? circle; return { descText: String(it.system.description ?? "").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").trim().slice(0, 6000), entryId: e.id, id: it.id, name: it.name, img: it.img ?? "", used: used.has(e.id), higher: sc < circle, spellCircle: sc }; });
    groups.push({ circle, total: n, left: Math.min(items.filter(i => !i.used).length + emptyCount(entries, total, circle), Math.max(0, n - (spent[circle] ?? 0))), items, empty: Array.from({ length: emptyCount(entries, total, circle) }, (_, i) => i) });
  });
  return groups;
}
/** Marca a entrada como conjurada (risca). */
export async function markUsed(a: Actor, entryId: string): Promise<void> { const u = new Set(usedIdsOf(a)); u.add(entryId); await a.setFlag(NS, FLAG_PREPARED_USED, [...u]); }

/** Janela "Preparação de Magias": um seletor por espaço; a mesma magia pode repetir e entrar em círculo maior (o grimório é a lista de magias do personagem). */
export async function openPreparation(a: Actor): Promise<void> {
  if (!a.isOwner) return notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  const total = totalSlots(a), book = a.items.contents.filter(i => i.system.category === "spell").sort((x, y) => (x.system.spellData?.circle ?? 0) - (y.system.spellData?.circle ?? 0) || x.name.localeCompare(y.name, "pt-BR"));
  if (!total.some(n => n > 0)) return notify("warn", T("NoSlots"));
  if (!book.length) return notify("warn", T("EmptyBook"));
  const prev = preparedOf(a); let html = `<p class="concept-note">${esc(T("Help", { n: book.length }))}</p>`;
  const bookHtml = `<details><summary>${esc(T("BookList", { n: book.length }))}</summary><p class="concept-note">${esc(T("BookDeleteHelp"))}</p>${book.map(i => `<label style="display:block"><input type="checkbox" name="del_${esc(i.id)}"> ${esc(i.name)} <small>(${esc(game.i18n.format("DNDCONCEPT.Spell.CircleN", { n: i.system.spellData?.circle ?? 0 }))})</small></label>`).join("")}</details>`;
  total.forEach((n, circle) => {
    if (!n) return; const cur = prev.filter(e => e.circle === circle);
    const opts = book.filter(i => (i.system.spellData?.circle ?? 0) <= circle).map(i => ({ id: i.id, label: `${i.name}${(i.system.spellData?.circle ?? 0) < circle ? ` (${T("FromCircle", { n: i.system.spellData?.circle ?? 0 })})` : ""}` }));
    html += `<fieldset><legend>${esc(game.i18n.format("DNDCONCEPT.Spell.CircleN", { n: circle }))} — ${n}</legend>` + Array.from({ length: n }, (_, i) => `<div class="form-group"><select name="c${circle}_${i}"><option value="">${esc(T("Empty"))}</option>${opts.map(o => `<option value="${esc(o.id)}" ${cur[i]?.itemId === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></div>`).join("") + `</fieldset>`;
  });
  const f = await foundry.applications.api.DialogV2.input({ window: { title: T("Title"), resizable: true }, position: { width: 640, height: 640 }, classes: ["dnd-concept", "concept-browse-dialog"], modal: true, rejectClose: false, ok: { label: T("Save") }, content: `<div class="concept-scroll">${html}${bookHtml}</div>` } as never) as Record<string, unknown> | null;
  if (!f) return;
  const del = new Set(book.filter(i => f[`del_${i.id}`] === true || f[`del_${i.id}`] === "on").map(i => i.id));
  if (del.size) {
    const names = book.filter(i => del.has(i.id)).map(i => i.name).join(", ");
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: T("BookDelete") }, content: `<p>${esc(T("BookDeleteConfirm", { names }))}</p>`, rejectClose: false, modal: true });
    if (!ok) return;
    await (a as unknown as { deleteEmbeddedDocuments(t: string, ids: string[]): Promise<unknown> }).deleteEmbeddedDocuments("Item", [...del]);
  }
  const picks = total.map((n, c) => Array.from({ length: n }, (_, i) => { const v = String(f[`c${c}_${i}`] ?? ""); return del.has(v) ? "" : v; }));
  const { entries, errors } = applyPicks(prev, picks, known(a), total, () => foundry.utils.randomID());
  if (errors.length) return notify("warn", errors.join(" "));
  const kept = new Set(entries.map(e => e.id));
  await a.setFlag(NS, FLAG_PREPARED, entries); await a.setFlag(NS, FLAG_PREPARED_USED, usedIdsOf(a).filter(id => kept.has(id)));
  notify("info", T("Saved", { n: entries.length }));
}

/** Arrastar uma magia para um espaço vazio do círculo: prepara direto ali (a magia entra no grimório se ainda não estiver). */
export async function prepareIntoSlot(a: Actor, dropped: { id: string; name: string; parent?: { id: string } | null; system: { category: string; spellData?: { circle: number } }; toObject(): Record<string, unknown> }, circle: number): Promise<boolean> {
  if (!a.isOwner) { notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission")); return false; }
  if (!preparesSpells(a)) { notify("warn", T("NotPreparer")); return false; }
  let spellId = dropped.parent?.id === a.id ? dropped.id : a.items.contents.find(i => i.system.category === "spell" && i.name === dropped.name)?.id;
  const spellCircle = dropped.system.spellData?.circle ?? 0;
  if (spellCircle > circle) { notify("warn", T("DropTooHigh", { name: dropped.name, spell: spellCircle, circle })); return false; }
  const total = totalSlots(a), prev = preparedOf(a);
  if (emptyCount(prev, total, circle) <= 0) { notify("warn", T("DropNoEmpty", { circle })); return false; }
  if (!spellId) {
    const created = await (a as unknown as { createEmbeddedDocuments(t: string, d: Record<string, unknown>[]): Promise<{ id: string }[]> }).createEmbeddedDocuments("Item", [dropped.toObject()]);
    spellId = created[0]?.id; if (!spellId) return false;
  }
  await a.setFlag(NS, FLAG_PREPARED, [...prev, { id: foundry.utils.randomID(), itemId: spellId, circle }]);
  notify("info", T("DropDone", { name: dropped.name, circle }));
  return true;
}

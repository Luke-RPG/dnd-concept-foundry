/** Janela "Sentidos" da ficha (AUT-1, ADR-055): mostra o que cada fonte concede e deixa marcar à mão os sentidos sem fonte (ex.: de uma magia ou item). */
import { formatSenses, parseSenses, SENSES, type SenseSource } from "../engine/traits/traits.js";
import type { TraitSummary } from "../engine/traits/collect.js";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
type SenseActor = { system: { traits: TraitSummary; senses: string }; update(d: Record<string, unknown>): Promise<unknown> };

export const sensesText = (t: TraitSummary): string => t.senses.length ? t.senses.map(s => s.sense.label + (s.distance !== null ? ` ${s.distance} m` : "")).join(", ") : "";

export async function editSenses(actor: SenseActor): Promise<void> {
  const manual = new Map(parseSenses(actor.system.senses ?? "").senses.map(s => [s.sense, s.distance]));
  const rows = SENSES.map(def => {
    const merged = actor.system.traits.senses.find(s => s.sense.id === def.id);
    const fixed = merged?.origins.filter(o => o.kind !== "manual") ?? [];
    const locked = fixed.length > 0, on = merged !== undefined, dist = manual.has(def.id) ? manual.get(def.id) : null;
    const shown = dist ?? "", hint = locked && merged!.distance !== null && dist === null ? String(merged!.distance) : "";
    const origin = locked ? fixed.map(o => esc(o.name)).join(", ") : "";
    return `<tr><td><label><input type="checkbox" name="s_${def.id}" ${on ? "checked" : ""} ${locked ? "disabled" : ""}> ${esc(def.label)}</label></td>`
      + `<td>${def.hasDistance ? `<input type="number" name="d_${def.id}" min="0" max="999" step="1.5" value="${shown}" placeholder="${hint}" aria-label="${esc(game.i18n.localize("DNDCONCEPT.Senses.Distance"))}">` : "—"}</td>`
      + `<td class="concept-senses-origin">${origin}</td></tr>`;
  }).join("");
  const content = `<table class="concept-senses"><thead><tr><th>${esc(game.i18n.localize("DNDCONCEPT.Senses.Sense"))}</th><th>${esc(game.i18n.localize("DNDCONCEPT.Senses.Distance"))}</th><th>${esc(game.i18n.localize("DNDCONCEPT.Senses.Origin"))}</th></tr></thead><tbody>${rows}</tbody></table><p class="concept-note">${esc(game.i18n.localize("DNDCONCEPT.Senses.Help"))}</p>`;
  const values = await foundry.applications.api.DialogV2.input({ window: { title: game.i18n.localize("DNDCONCEPT.Senses.Title") }, modal: true, rejectClose: false, content,
    ok: { label: game.i18n.localize("DNDCONCEPT.Senses.Save") } });
  if (!values) return;
  const out: SenseSource[] = [];
  for (const def of SENSES) {
    const fixedSense = actor.system.traits.senses.some(x => x.sense.id === def.id && x.origins.some(o => o.kind !== "manual"));
    if (values[`s_${def.id}`] !== true && !fixedSense) continue;   // as caixas travadas (de raça etc.) não enviam valor: o que se digita no alcance delas vale como alcance escrito à mão
    const raw = values[`d_${def.id}`]; const d = def.hasDistance && raw !== undefined && raw !== "" && raw !== null ? Number(raw) : null;
    if (fixedSense && values[`s_${def.id}`] !== true && d === null) continue;
    if (d !== null && (!Number.isFinite(d) || d < 0 || d > 999)) throw new Error("DNDCONCEPT.Senses.Invalid");
    out.push({ sense: def.id, distance: d });
  }
  await actor.update({ "system.senses": formatSenses(out) });
}

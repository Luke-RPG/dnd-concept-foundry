/**
 * Janela de rolagem de ataque e de dano (28/12/2026), no mesmo estilo da janela de perícias: tabela de modificadores com a origem de cada parcela,
 * condicionais que se ligam e desligam, ajuste manual («Adicionar»), vantagem/desvantagem e, no ataque, o tipo de ataque.
 * Só pergunta e devolve as escolhas (nada de regra aqui): quem calcula é o motor de combate.
 */
export interface RollWindowRow { readonly id: string; readonly label: string; readonly tag?: string; /** número que entra na soma do botão; null = só texto (dados) */ readonly value: number | null; readonly text?: string; readonly toggle?: boolean; readonly on?: boolean }
export interface RollWindowOpts {
  readonly title: string; readonly intro: string; readonly rows: readonly RollWindowRow[];
  /** mostra Desvantagem / Normal / Vantagem */ readonly mode: boolean;
  readonly actions?: readonly { readonly id: string; readonly label: string }[];
  readonly okLabel: string; readonly note?: string;
}
export interface RollWindowResult { readonly on: string[]; readonly mode: "advantage" | "disadvantage" | "normal"; readonly action: string | null; readonly custom: { readonly label: string; readonly value: number }[] }
const esc = (s: string): string => foundry.utils.escapeHTML(String(s));
const L = (k: string): string => game.i18n.localize("DNDCONCEPT.RollUi." + k);
const sgn = (n: number): string => (n >= 0 ? "+" : "−") + Math.abs(n);

export function rollWindowHtml(o: RollWindowOpts): string {
  const base = o.rows.filter(r => !r.toggle).reduce((n, r) => n + (r.value ?? 0), 0);
  const row = (r: RollWindowRow): string => `<tr class="${r.toggle ? "concept-roll-mod" : "concept-roll-base"}" data-id="${esc(r.id)}" data-value="${r.value ?? 0}"><td>${esc(r.label)}</td><td>${r.tag ? `<span class="concept-roll-tag">${esc(r.tag)}</span>` : ""}</td><td class="concept-roll-val">${esc(r.text ?? (r.value === null ? "" : sgn(r.value)))}</td><td>${r.toggle ? `<label class="concept-switch"><input type="checkbox" name="mod_${esc(r.id)}" ${r.on ? "checked" : ""}><span>${esc(L("On"))}</span></label>` : ""}</td></tr>`;
  const modeHtml = o.mode ? `<div class="concept-roll-keep" role="radiogroup" aria-label="${esc(L("ModeLabel"))}">
    <label class="concept-keep concept-keep-dis"><input type="radio" name="mode" value="disadvantage"><span class="concept-keep-face"><i class="fa-solid fa-angles-down" aria-hidden="true"></i><strong>${esc(L("DisShort"))}</strong><small>${esc(L("DisHint"))}</small></span></label>
    <label class="concept-keep concept-keep-norm"><input type="radio" name="mode" value="normal" checked><span class="concept-keep-face"><i class="fa-solid fa-dice-d20" aria-hidden="true"></i><strong>${esc(L("KeepNormal"))}</strong><small>${esc(L("NormHint"))}</small></span></label>
    <label class="concept-keep concept-keep-adv"><input type="radio" name="mode" value="advantage"><span class="concept-keep-face"><i class="fa-solid fa-angles-up" aria-hidden="true"></i><strong>${esc(L("AdvShort"))}</strong><small>${esc(L("AdvHint2"))}</small></span></label></div>` : "";
  const actions = o.actions?.length ? `<label>${esc(game.i18n.localize("DNDCONCEPT.Combat.Parts.ActionLabel"))}<select name="action">${o.actions.map(a => `<option value="${esc(a.id)}">${esc(a.label)}</option>`).join("")}</select></label>` : "";
  return `<div class="concept-dialog-fields concept-rolldlg" data-base="${base}">${o.intro}${actions}
  <table class="concept-roll-mods"><thead><tr><th>${esc(L("Mod"))}</th><th>${esc(L("Type"))}</th><th></th><th></th></tr></thead><tbody>${o.rows.map(row).join("")}</tbody><tbody class="concept-roll-custom"></tbody></table>
  <div class="concept-roll-add"><input type="text" class="concept-add-label" placeholder="${esc(L("ModName"))}" maxlength="40" aria-label="${esc(L("ModName"))}"><input type="number" class="concept-add-value" step="1" value="1" aria-label="${esc(L("Value"))}"><button type="button" class="concept-add-btn">${esc(L("Add"))}</button></div>
  ${modeHtml}${o.note ? `<p class="concept-note">${esc(o.note)}</p>` : ""}</div>`;
}
/** Liga a janela: soma ao vivo no botão e linhas de ajuste manual. */
function wire(root: HTMLElement, okLabel: string): void {
  const box = root.querySelector<HTMLElement>(".concept-rolldlg"); if (!box) return;
  const okBtn = root.querySelector<HTMLElement>("[data-action=roll]"), base = Number(box.dataset.base ?? 0), custom = box.querySelector<HTMLElement>(".concept-roll-custom")!;
  let next = 1;
  const refresh = (): void => {
    let total = base;
    box.querySelectorAll<HTMLElement>("tr.concept-roll-mod, .concept-roll-custom tr").forEach(tr => { if (tr.querySelector<HTMLInputElement>("input[type=checkbox]")?.checked === true) total += Number(tr.dataset.value) || 0; });
    if (okBtn) okBtn.textContent = `${okLabel} (${total >= 0 ? "+" : "−"}${Math.abs(total)})`;
  };
  box.addEventListener("change", refresh);
  box.querySelector(".concept-add-btn")?.addEventListener("click", ev => {
    ev.preventDefault();
    const label = box.querySelector<HTMLInputElement>(".concept-add-label")!, value = box.querySelector<HTMLInputElement>(".concept-add-value")!, v = Number(value.value);
    if (!Number.isSafeInteger(v) || v === 0 || Math.abs(v) > 99 || custom.children.length >= 20) return;
    const n = next++, name = label.value.trim().slice(0, 40) || L("Custom"), tr = document.createElement("tr"); tr.dataset.id = "cm" + n; tr.dataset.value = String(v);
    tr.innerHTML = `<td>${esc(name)}<input type="hidden" name="cm_${n}_label" value="${esc(name)}"><input type="hidden" name="cm_${n}_value" value="${v}"></td><td><span class="concept-roll-tag">${esc(L("TypeUntyped"))}</span></td><td class="concept-roll-val">${sgn(v)}</td><td><label class="concept-switch"><input type="checkbox" name="cm_${n}_on" checked><span>${esc(L("On"))}</span></label></td>`;
    custom.append(tr); label.value = ""; refresh();
  });
  refresh();
}
/** Abre a janela. null = cancelou. Aceita resposta simples (janelas simuladas nos testes) como «rolar sem escolhas». */
export async function openRollWindow(o: RollWindowOpts): Promise<RollWindowResult | null> {
  const out = await foundry.applications.api.DialogV2.wait({ window: { title: o.title }, classes: ["dnd-concept", "concept-roll-dialog"], position: { width: 460 }, modal: true, rejectClose: false, content: rollWindowHtml(o),
    render: (_e: Event, d: { element: HTMLElement }) => wire(d.element, o.okLabel),
    buttons: ([{ action: "roll", label: o.okLabel, default: true, callback: (_e: Event, _b: HTMLElement, d: { element: HTMLElement }) => {
      const el = d.element, on = [...el.querySelectorAll<HTMLInputElement>("input[name^=mod_]:checked")].map(x => x.name.slice(4));
      const custom: { label: string; value: number }[] = [];
      el.querySelectorAll<HTMLInputElement>("input[name^=cm_][name$=_on]:checked").forEach(c => { const n = /^cm_(\d+)_on$/.exec(c.name)![1]!, v = Number(el.querySelector<HTMLInputElement>(`input[name=cm_${n}_value]`)?.value); if (Number.isSafeInteger(v) && Math.abs(v) <= 99 && v !== 0) custom.push({ label: el.querySelector<HTMLInputElement>(`input[name=cm_${n}_label]`)?.value ?? "", value: v }); });
      const mode = el.querySelector<HTMLInputElement>("input[name=mode]:checked")?.value, action = el.querySelector<HTMLSelectElement>("select[name=action]")?.value ?? null;
      return { on, custom, mode: mode === "advantage" || mode === "disadvantage" ? mode : "normal", action };
    } }, { action: "cancel", label: game.i18n.localize("DNDCONCEPT.Cancel") }] as never) });
  if (!out || out === "cancel") return null;
  return typeof out === "object" ? out as RollWindowResult : { on: [], custom: [], mode: "normal", action: typeof out === "string" ? out : null };
}

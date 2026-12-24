/** Estado efêmero de apresentação. Não persiste modo, rascunhos ou valores derivados. */
export class SheetState {
  editing = false;
  #draft = new Map<string, string>();
  #base: Record<string, unknown> | null = null;
  #current: Record<string, unknown> | null = null;
  #allowed = true;
  #generation = 0;
  #external = false;
  get dirty(): boolean { return this.#draft.size > 0; }
  get generation(): number { return this.#generation; }
  clear(): void { this.#draft.clear(); this.#base = null; this.#current = null; this.#external = false; this.#generation++; }
  reset(): void { this.clear(); this.editing = false; }
  allow(editable: boolean): boolean {
    if (!editable) {
      if (this.#allowed || this.dirty) this.reset();
      this.editing = false;
    }
    this.#allowed = editable;
    return editable;
  }

  /** Atualiza campos intactos; conserva a base original só nos caminhos em edição.
   * Arrays são unidades de conflito: não reinterpreta um índice sobre IDs concorrentes. */
  sync(current: Record<string, unknown>, editable: boolean): Record<string, unknown> {
    this.allow(editable);
    if (this.dirty && this.#current && JSON.stringify(current) !== JSON.stringify(this.#current)) this.#external = true;
    this.#current = structuredClone(current);
    const next = structuredClone(current);
    if (this.#base && this.dirty) {
      const paths = new Set([...this.#draft.keys()].map(path =>
        ["skills", "resources", "hpGrants"].some(key => path.startsWith(`system.${key}.`)) ? path.split(".").slice(0, 2).join(".") : path));
      for (const path of paths) copyPath(this.#base, next, path);
    }
    this.#base = next;
    return structuredClone(next);
  }

  bind(element: HTMLElement, permission: boolean | (() => boolean)): void {
    const canEdit = () => this.allow(typeof permission === "function" ? permission() : permission);
    const editable = canEdit();
    const generation = this.#generation;
    const shell = element.querySelector<HTMLElement>(".concept-shell");
    if (!shell) return;
    const controls = [...shell.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[name]")];
    const baseline = new Map(controls.map(control => [control.name, control.value]));
    for (const control of controls) {
      const value = this.#draft.get(control.name);
      if (value !== undefined) control.value = value;
      control.toggleAttribute?.("data-draft", value !== undefined);
    }
    const paint = () => {
      shell.dataset.mode = this.editing && editable ? "edit" : "play";
      const toggle = shell.querySelector<HTMLButtonElement>('[data-action="toggleEdit"]');
      if (toggle) {
        toggle.setAttribute("aria-pressed", String(this.editing));
        toggle.textContent = game.i18n.localize(this.editing ? "DNDCONCEPT.PlayMode" : "DNDCONCEPT.EditMode");
      }
      const status = shell.querySelector<HTMLElement>("[data-save-status]");
      if (status) status.textContent = game.i18n.localize(this.dirty ? this.#external ? "DNDCONCEPT.UnsavedExternalChanges" : "DNDCONCEPT.UnsavedChanges" : "DNDCONCEPT.SavedState");
      for (const control of controls) {
        const draft = this.#draft.has(control.name);
        control.toggleAttribute?.("data-draft", draft);
        if (draft) control.setAttribute?.("aria-description", game.i18n.localize("DNDCONCEPT.DraftField"));
        else control.removeAttribute?.("aria-description");
      }
      const imagePath = controls.find(control => control.name === "img")?.value;
      if (imagePath !== undefined) element.querySelectorAll<HTMLImageElement>("[data-portrait]")
        .forEach(image => { image.src = imagePath; image.toggleAttribute?.("data-draft", this.#draft.has("img")); });
      const portraitState = shell.querySelector<HTMLElement>("[data-portrait-state]");
      if (portraitState) portraitState.textContent = this.#draft.has("img") ? game.i18n.localize("DNDCONCEPT.DraftPortrait") : "";
      shell.querySelector<HTMLButtonElement>('[data-action="discardChanges"]')?.toggleAttribute("hidden", !this.dirty || !editable);
      for (const resource of shell.querySelectorAll<HTMLElement>("[data-resource-maximum]")) {
        const input = resource.querySelector<HTMLInputElement>('input[type="number"]');
        const bar = resource.querySelector<HTMLElement>(".concept-meter span");
        if (!input || !bar) continue;
        const maximum = resource.dataset.resourceMaximum?.trim();
        const current = input.value.trim();
        const meter = resourceMeter(current === "" || input.validity.badInput ? null : Number(current), maximum ? Number(maximum) : null);
        bar.style.width = `${meter.percent}%`;
        const note = resource.querySelector<HTMLElement>("[data-meter-state]");
        if (note) note.hidden = meter.known;
      }
    };
    const remember = (event: Event) => {
      if (!canEdit() || generation !== this.#generation) return;
      const control = event.target as HTMLInputElement;
      if (!control.name || !baseline.has(control.name)) return;
      if (control.value === baseline.get(control.name)) this.#draft.delete(control.name);
      else this.#draft.set(control.name, control.value);
      paint();
    };
    shell.addEventListener("input", remember);
    shell.addEventListener("change", remember);
    paint();
  }
  toggle(element: HTMLElement, editable: boolean): void {
    if (!editable) return;
    this.editing = !this.editing;
    // Alternância altera somente apresentação: nenhum render, submit ou update.
    const shell = element.querySelector<HTMLElement>(".concept-shell");
    if (shell) shell.dataset.mode = this.editing ? "edit" : "play";
    const toggle = shell?.querySelector<HTMLButtonElement>('[data-action="toggleEdit"]');
    toggle?.setAttribute("aria-pressed", String(this.editing));
    if (toggle) toggle.textContent = game.i18n.localize(this.editing ? "DNDCONCEPT.PlayMode" : "DNDCONCEPT.EditMode");
  }
}

function copyPath(source: Record<string, unknown>, target: Record<string, unknown>, path: string): void {
  const parts = path.split(".");
  if (parts.some(key => ["__proto__", "prototype", "constructor"].includes(key))) return;
  let from = source; let to = target;
  for (const key of parts.slice(0, -1)) {
    if (!from[key] || !to[key] || typeof from[key] !== "object" || typeof to[key] !== "object") return;
    from = from[key] as Record<string, unknown>; to = to[key] as Record<string, unknown>;
  }
  const last = parts.at(-1)!;
  to[last] = structuredClone(from[last]);
}

/** Escolha nativa antes de chamar close, fora do semáforo de fechamento da aplicação. */
export async function confirmSheetClose(state: SheetState, editable: () => boolean, save: () => Promise<void>, refresh: () => Promise<unknown>): Promise<boolean> {
  if (!state.allow(editable()) || !state.dirty) return true;
  const generation = state.generation;
  const choice = await foundry.applications.api.DialogV2.wait({
    window: { title: game.i18n.localize("DNDCONCEPT.CloseUnsavedTitle") },
    content: game.i18n.localize("DNDCONCEPT.CloseUnsavedHelp"), modal: true, rejectClose: false,
    buttons: [
      { action: "save", label: game.i18n.localize("DNDCONCEPT.SaveAndClose") },
      { action: "discard", label: game.i18n.localize("DNDCONCEPT.DiscardChanges") },
      { action: "continue", label: game.i18n.localize("DNDCONCEPT.ContinueEditing"), default: true }
    ]
  });
  if (!state.allow(editable()) || generation !== state.generation) {
    ui.notifications.warn(game.i18n.localize("DNDCONCEPT.ErrorPermissionChanged"));
    await refresh(); return false;
  }
  if (choice === "discard") { state.reset(); return true; }
  if (choice !== "save") return false;
  try { await save(); }
  catch (error) { ui.notifications.error(game.i18n.localize(error instanceof Error ? error.message : "DNDCONCEPT.ErrorConflict")); return false; }
  return state.allow(editable()) && !state.dirty;
}

export async function discardSheetDraft(state: SheetState, editable: () => boolean, refresh: () => Promise<unknown>): Promise<void> {
  if (!state.allow(editable()) || !state.dirty) return;
  const generation = state.generation;
  const confirmed = await foundry.applications.api.DialogV2.confirm({ window: { title: game.i18n.localize("DNDCONCEPT.DiscardChanges") },
    content: game.i18n.localize("DNDCONCEPT.DiscardHelp"), modal: true, rejectClose: false });
  if (!state.allow(editable()) || generation !== state.generation) { await refresh(); return; }
  if (confirmed) { state.clear(); await refresh(); }
}

/** Proporção apenas visual; o recurso real nunca é limitado pela barra. */
export function resourceMeter(current: number | null, maximum: number | null): { percent: number; known: boolean } {
  const known = current !== null && maximum !== null && maximum > 0;
  return { percent: known ? Math.min(100, Math.max(0, current / maximum * 100)) : 0, known };
}

/** Impede nova edição/submissão durante a gravação; o próximo render restaura permissões. */
export function lockWhileSaving(element: HTMLElement): void {
  element.querySelectorAll<HTMLInputElement | HTMLButtonElement>('.concept-shell input, .concept-shell select, .concept-shell textarea, .concept-shell button:not([data-action="tab"])')
    .forEach(control => { control.disabled = true; });
}

/** FilePicker público, seleção como rascunho; grava somente no submit validado da ficha. */
export async function choosePortrait(element: HTMLElement, document: ConceptDocument, editable: () => boolean): Promise<void> {
  if (!editable()) return;
  const input = element.querySelector<HTMLInputElement>('[name="img"]');
  if (!input) return;
  const original = document.toObject().img;
  const picker = new foundry.applications.apps.FilePicker.implementation({
    type: "image", current: input.value, document,
    callback: (path: string) => {
      if (!editable()) return;
      const currentInput = element.querySelector<HTMLInputElement>('[name="img"]');
      if (!currentInput?.isConnected) return;
      if (document.toObject().img !== original) { ui.notifications.error(game.i18n.localize("DNDCONCEPT.ErrorPortraitConflict")); return; }
      currentInput.value = path;
      currentInput.dispatchEvent(new Event("input", { bubbles: true }));
      element.querySelectorAll<HTMLImageElement>("[data-portrait]").forEach(image => { image.src = path; });
    }
  });
  await picker.browse();
}

import { panelRows, processPendingMessage, resumeOperation, undoOperation } from "../foundry/combat-runtime.js";
import { esc } from "../foundry/combat-card.js";

let panel: CombatPanel | null = null;
const refresh = () => { void panel?.render({ force: true }); };
const run = (fn: () => Promise<void>) => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))).finally(refresh); };
const idOf = (target: HTMLElement) => target.dataset.op ?? target.dataset.message ?? "";

/** Painel do Mestre: intenções pendentes, operações recentes, retomar e desfazer. Somente GM. */
export class CombatPanel extends foundry.applications.api.ApplicationV2 {
  static override DEFAULT_OPTIONS = {
    id: "dnd-concept-combat-panel", classes: ["dnd-concept", "concept-combat-panel"], position: { width: 600, height: 480 }, window: { resizable: true },
    actions: {
      resumeOp: function (_e: PointerEvent, target: HTMLElement) { run(() => resumeOperation(idOf(target))); },
      undoOp: function (_e: PointerEvent, target: HTMLElement) { run(() => undoOperation(idOf(target))); },
      processIntent: function (_e: PointerEvent, target: HTMLElement) { run(() => processPendingMessage(idOf(target))); },
      refreshPanel: function () { refresh(); }
    } as never
  };
  override get title(): string { return game.i18n.localize("DNDCONCEPT.Combat.PanelTitle"); }
  protected override async _renderHTML(): Promise<HTMLElement> {
    const L = (k: string) => esc(game.i18n.localize(k)), rows = panelRows(), root = document.createElement("div");
    root.className = "concept-combat-panel-body";
    root.innerHTML = `<p class="concept-note">${L("DNDCONCEPT.Combat.PanelHelp")}</p><button type="button" data-action="refreshPanel">${L("DNDCONCEPT.Combat.Refresh")}</button>` +
      `<h3>${L("DNDCONCEPT.Combat.PendingIntents")}</h3><ul>${rows.pending.map(p => `<li>${esc(p.text)} <button type="button" data-action="processIntent" data-message="${esc(p.id)}">${L("DNDCONCEPT.Combat.Process")}</button></li>`).join("") || `<li class="concept-empty">${L("DNDCONCEPT.Combat.None")}</li>`}</ul>` +
      `<h3>${L("DNDCONCEPT.Combat.RecentOps")}</h3><ul>${rows.ops.map(o => `<li><strong>${esc(game.i18n.localize("DNDCONCEPT.Combat.Status." + o.status))}</strong> · ${esc(o.text)} ` +
        (o.canResume ? `<button type="button" data-action="resumeOp" data-op="${esc(o.id)}">${L("DNDCONCEPT.Combat.Resume")}</button>` : "") +
        (o.canUndo ? `<button type="button" data-action="undoOp" data-op="${esc(o.id)}">${L("DNDCONCEPT.Combat.Undo")}</button>` : "") + `</li>`).join("") || `<li class="concept-empty">${L("DNDCONCEPT.Combat.None")}</li>`}</ul>`;
    return root;
  }
  protected override _replaceHTML(result: HTMLElement, content: HTMLElement): void { content.replaceChildren(result); }
}
export function openCombatPanel(): void {
  if (!game.user.isGM) return ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Combat.GmOnly"));
  panel ??= new CombatPanel(); void panel.render({ force: true });
}

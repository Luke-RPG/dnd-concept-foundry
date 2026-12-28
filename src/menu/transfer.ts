/** Menu do sistema (ADR-092): botões Exportar/Importar do Mestre (arquivo JSON do menu). */
import { mergeData, makeBundle, parseBundle } from "./bundle.js";
import { act, confirmar, nav } from "./dom.js";
import { notify, T } from "./foundry.js";
import { Store } from "./store.js";

export async function exportMenu(): Promise<void> {
  const bundle = makeBundle(Store.data, Store.allNpcs());
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `menu-dnd-concept-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  notify().info(T("Transfer.Exported"));
}

export function importMenu(): void {
  const input = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
  input.addEventListener("change", () => void act(async () => {
    const file = input.files?.[0]; if (!file) return;
    let raw: unknown;
    try { raw = JSON.parse(await file.text()); } catch { notify().error(T("Transfer.Bad")); return; }
    const bundle = parseBundle(raw);
    if (!bundle) { notify().error(T("Transfer.Bad")); return; }
    const d = bundle.data;
    const text = T("Transfer.Ask", { sections: d.lore.sections.length, people: d.people.length, trees: d.trees.length, events: d.timeline.events.length, npcs: bundle.npcs.length, quests: d.quests.length });
    if (!await confirmar(T("Transfer.Import"), text)) return;
    await Store.update(cur => { Object.assign(cur, mergeData(cur, d)); });
    await Store.importNpcs(bundle.npcs);
    notify().info(T("Transfer.Done"));
    nav.refresh();
  }));
  input.click();
}

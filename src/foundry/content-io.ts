/**
 * F4-04 — Adaptador do Foundry para conteúdo local (ADR-044): botões "Importar" e "Modelo de armas" no diretório de Itens e
 * "Exportar" na ficha do item. Toda a validação está no módulo puro `engine/content/item-io`; aqui só há arquivo, diálogo e criação de Items.
 * Cria apenas Itens do MUNDO (nunca compêndio, nunca altera item existente); precisa da permissão normal de criar Itens.
 */
import { autoToWrite } from "../engine/items/automation.js";
import { exportItem, parseItemFile, parseWeaponTable, weaponTemplateCsv, type ItemDraft, type ParseResult } from "../engine/content/item-io.js";

interface DialogButton { action: string; label: string; default?: boolean; callback?: (event: Event, button: HTMLElement, dialog: { element: HTMLElement }) => unknown }
type DialogApi = { wait(o: { window: { title: string }; content: string; modal: boolean; rejectClose: boolean; buttons: DialogButton[] }): Promise<unknown> };
const dialog = (): DialogApi => foundry.applications.api.DialogV2 as unknown as DialogApi;
const t = (key: string, data?: Record<string, unknown>) => data ? game.i18n.format("DNDCONCEPT.Content." + key, data) : game.i18n.localize("DNDCONCEPT.Content." + key);
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const notify = (kind: "info" | "warn" | "error", message: string) => (ui.notifications as unknown as Record<string, (m: string) => void>)[kind]!(message);
const canCreate = () => (game.user as unknown as { can(permission: string): boolean }).can("ITEM_CREATE");
const save = (data: string, type: string, filename: string) => (foundry.utils as unknown as { saveDataToFile(d: string, t: string, f: string): void }).saveDataToFile(data, type, filename);
const fileName = (name: string) => (name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "item").slice(0, 60);

/** Exporta o item (dados salvos) como JSON do D&D Concept. */
export function exportItemFile(item: { name: string; toObject(): { system: unknown } }): void {
  save(exportItem(item.name, item.toObject().system), "application/json", `dnd-concept-item-${fileName(item.name)}.json`);
}
export function downloadWeaponTemplate(): void { save(weaponTemplateCsv(), "text/csv;charset=utf-8", "dnd-concept-modelo-de-armas.csv"); }

async function chooseFile(): Promise<string | null> {
  const result = await dialog().wait({ window: { title: t("ImportTitle") }, modal: true, rejectClose: false,
    content: `<p>${esc(t("ImportHelp"))}</p><input type="file" name="file" accept=".json,.csv,.txt" aria-label="${esc(t("ImportFile"))}">`,
    buttons: [{ action: "ok", label: t("ImportRead"), default: true, callback: async (_e, _b, d) => {
      const file = d.element.querySelector<HTMLInputElement>("input[type=file]")?.files?.[0];
      if (!file) { notify("warn", t("NoFile")); return null; }
      if (file.size > 2_000_000) { notify("error", t("TooBig")); return null; }
      return await file.text();
    } }, { action: "cancel", label: t("Cancel") }] });
  return typeof result === "string" && result !== "ok" && result !== "cancel" ? result : null;
}
const list = (lines: readonly string[]) => `<ul>${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>`;

/** Fluxo completo: escolher arquivo → validar (nada é criado se houver erro) → confirmar → criar itens do mundo. */
export async function importItems(): Promise<void> {
  if (!canCreate()) { notify("error", t("NoPermission")); return; }
  const text = await chooseFile(); if (text === null) return;
  const parsed: ParseResult = text.trimStart().startsWith("{") ? parseItemFile(text, { requireSource: true }) : parseWeaponTable(text, { requireSource: true });
  if (parsed.errors.length) {
    await dialog().wait({ window: { title: t("ErrorsTitle") }, modal: true, rejectClose: false, content: `<p>${esc(t("ErrorsIntro"))}</p>${list(parsed.errors.slice(0, 40))}${parsed.errors.length > 40 ? `<p>${esc(t("ErrorsMore", { n: parsed.errors.length - 40 }))}</p>` : ""}`,
      buttons: [{ action: "ok", label: t("Close"), default: true }] });
    return;
  }
  const go = await dialog().wait({ window: { title: t("ConfirmTitle") }, modal: true, rejectClose: false, content: `<p>${esc(t("ConfirmIntro", { n: parsed.items.length }))}</p>${list(parsed.items.map((i: ItemDraft) => i.name))}`,
    buttons: [{ action: "create", label: t("Create"), default: true }, { action: "cancel", label: t("Cancel") }] });
  if (go !== "create") return;
  const created = await (Item as unknown as { createDocuments(d: object[]): Promise<unknown[]> }).createDocuments(parsed.items.map(i => ({ name: i.name, type: "basic", system: i.system })));
  notify("info", t("Created", { n: created.length }));
}

import { maintenanceOn } from "./maintenance.js";
/** Registra os botões do diretório de Itens. Chamado uma vez no `init`. */
export function activateContentIo(): void {
  Hooks.on("renderItemDirectory", (_app: unknown, html: unknown) => {
    const root = html as HTMLElement, bar = root.querySelector<HTMLElement>(".header-actions"); if (!bar || bar.querySelector("[data-concept-content]") || !canCreate() || !maintenanceOn()) return;
    const make = (label: string, action: () => void) => { const b = document.createElement("button"); b.type = "button"; b.dataset.conceptContent = "1"; b.textContent = label;
      b.addEventListener("click", ev => { ev.preventDefault(); try { action(); } catch (e) { notify("error", e instanceof Error ? e.message : String(e)); } }); bar.append(b); };
    make(t("ButtonImport"), () => { void importItems().catch(e => notify("error", e instanceof Error ? e.message : String(e))); });
    make(t("ButtonTemplate"), downloadWeaponTemplate);
  });
  Hooks.on("renderItemDirectory", (_app: unknown, html: unknown) => {
    const bar = (html as HTMLElement).querySelector<HTMLElement>(".header-actions"); if (!bar || bar.querySelector("[data-concept-auto]") || !game.user.isGM || !maintenanceOn()) return;
    const b = document.createElement("button"); b.type = "button"; b.dataset.conceptAuto = "1"; b.textContent = t("ButtonAuto");
    b.addEventListener("click", ev => { ev.preventDefault(); void applyAutomation().catch(e => notify("error", e instanceof Error ? e.message : String(e))); }); bar.append(b);
  });
}

/** ADR-070 — Mestre: grava a automação curada dentro dos itens do mundo (só `autoId`/`auto`), com backup em JSON antes. */
export async function applyAutomation(): Promise<void> {
  if (!game.user.isGM) return notify("error", t("AutoGmOnly"));
  const items = (game.items as unknown as { contents: { id: string; name: string; system: { autoId?: string; auto?: string }; toObject(): { system: unknown } }[] }).contents;
  const todo = items.map(i => ({ i, w: autoToWrite(i) })).filter((x): x is { i: typeof items[number]; w: { autoId: string; auto: string; choices?: string } } => x.w !== null);
  if (!todo.length) return notify("info", t("AutoNothing"));
  const ok = await dialog().wait({ window: { title: t("AutoTitle") }, modal: true, rejectClose: false, content: `<p>${esc(t("AutoAsk", { n: todo.length }))}</p>`,
    buttons: [{ action: "yes", label: t("AutoApply"), default: true, callback: () => true }, { action: "no", label: t("AutoCancel"), callback: () => false }] });
  if (ok !== true) return;
  save(JSON.stringify(todo.map(x => ({ id: x.i.id, name: x.i.name, autoId: x.i.system.autoId ?? "", auto: x.i.system.auto ?? "" })), null, 1), "application/json", "dnd-concept-backup-automacao.json");
  await (Item as unknown as { updateDocuments(u: object[]): Promise<unknown> }).updateDocuments(todo.map(x => ({ _id: x.i.id, "system.autoId": x.w.autoId, "system.auto": x.w.auto })));
  notify("info", t("AutoDone", { n: todo.length }));
}

/**
 * ADR-070 — a automação é intrínseca ao sistema: todo Item novo (mundo, ficha, compêndio, importação) nasce com `autoId`/`auto` quando a tabela
 * curada o reconhece, e o Mestre completa, em silêncio, os itens do mundo que ainda não têm. Só campos vazios são preenchidos; nada é sobrescrito.
 */
export function activateAutoStamp(): void {
  Hooks.on("preCreateItem", (docIn: unknown) => {
    const doc = docIn as { name: string; system: { autoId?: string; auto?: string }; updateSource(d: object): void };
    try { const w = autoToWrite(doc); if (w) doc.updateSource({ "system.autoId": w.autoId, "system.auto": w.auto, ...(w.choices ? { "system.choices": w.choices } : {}) }); } catch { /* sem automação: o item segue como está */ }
  });
  Hooks.once("ready", () => {
    if (!game.user.isGM) return;
    const items = (game.items as unknown as { contents: { id: string; name: string; system: { autoId?: string; auto?: string } }[] }).contents;
    const ups = items.map(i => ({ i, w: autoToWrite(i) })).filter(x => x.w !== null).map(x => ({ _id: x.i.id, "system.autoId": x.w!.autoId, "system.auto": x.w!.auto, ...(x.w!.choices ? { "system.choices": x.w!.choices } : {}) }));
    if (ups.length) void (Item as unknown as { updateDocuments(u: object[]): Promise<unknown> }).updateDocuments(ups).then(() => notify("info", t("AutoDone", { n: ups.length }))).catch(() => undefined);
    // itens que já estão em fichas: completa a automação e a lista de escolhas, em silêncio
    for (const a of ((game as unknown as { actors: unknown }).actors as unknown as { contents: { items: { contents: { id: string; name: string; system: { autoId?: string; auto?: string; choices?: string } }[] }; updateEmbeddedDocuments(k: string, u: object[]): Promise<unknown> }[] }).contents) {
      const u = a.items.contents.map(i => ({ i, w: autoToWrite(i) })).filter(x => x.w !== null).map(x => ({ _id: x.i.id, "system.autoId": x.w!.autoId, "system.auto": x.w!.auto, ...(x.w!.choices ? { "system.choices": x.w!.choices } : {}) }));
      if (u.length) void a.updateEmbeddedDocuments("Item", u).catch(() => undefined);
    }
  });
}

/** Menu do sistema (ADR-089): estado compartilhado da interface e ajudantes de DOM e de diálogos. */
import { esc, isGM, notify, T } from "./foundry.js";

export const TAB = { GRUPO: 0, LORE: 1, IDIOMAS: 2, MUNDO: 3, NPCS: 4, QUESTS: 5 } as const;
export const TAB_KEYS = ["Group", "Lore", "Languages", "World", "Npcs", "Quests"] as const;
/** «Seção» especial da Lore que mostra as árvores genealógicas (as outras seções vêm dos dados). */
export const TREES_SECTION = "__trees";
export const TIMELINE_SECTION = "__timeline";

/** Estado da interface (vive enquanto a página não recarrega; a janela do menu pode abrir e fechar). */
export const state = {
  tab: 0 as number, edit: false,
  modal: null as null | { npc?: string; frame?: FrameSpec },
  section: null as string | null, book: null as string | null, page: 0, flip: null as null | "next" | "prev" | "fade",
  npcCat: null as string | null,
  /** Árvore genealógica aberta: qual, quem está selecionado e o enquadramento da câmera (null = ajustar à tela). */
  /** Linha do tempo: evento selecionado e câmera (anos por pixel e o ano na borda esquerda); null = ajustar à tela. */
  timeline: { sel: null as string | null, view: null as null | { left: number; ppy: number } },
  /** Pastas abertas na estante da Lore (ids das entradas) e a pasta aberta entre as árvores. */
  shelfOpen: new Set<string>(),
  tree: { id: null as string | null, folder: null as string | null, sel: null as string | null, view: null as null | { x: number; y: number; z: number } },
  open: new Set<string>(),
  snap: null as null | { sceneId: string; span: number; url: string; time: number }
};
export const shell = { root: null as HTMLElement | null, panel: null as HTMLElement | null };

/** Funções que o menu principal preenche; as telas as chamam sem importar o menu (evita ciclo de módulos). */
export const nav = {
  refresh: (_animated = false): void => { /* preenchido por menu.ts */ },
  close: (): void => { /* preenchido por menu.ts */ },
  closeModal: (): void => { /* preenchido por menu.ts */ },
  renderModal: (): void => { /* preenchido por menu.ts */ },
  setTab: (_i: number): void => { /* preenchido por menu.ts */ }
};

export type FrameSpec = {
  title: string; src: string; pos: import("./data.js").ImgPos | null; def: import("./data.js").ImgPos; aspect: string; paper?: boolean;
  back?: { npc?: string }; save(pos: import("./data.js").ImgPos): Promise<unknown>;
};

export const editing = (): boolean => isGM() && state.edit;
export const reduced = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string | null, text?: string | null, attrs?: Record<string, string>): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  if (attrs) for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

export function button(label: string, onClick: (ev: MouseEvent) => void, cls = "km-btn"): HTMLButtonElement {
  const b = el("button", cls, label, { type: "button" });
  b.addEventListener("click", ev => { ev.stopPropagation(); onClick(ev); });
  return b;
}

/** Executa uma gravação do Mestre; avisa se falhar. */
export async function act(fn: () => unknown, redraw = true): Promise<void> {
  try { await fn(); }
  catch (err) { console.error("dnd-concept menu |", err); notify().error(T("Err.Save", { msg: (err as Error).message })); }
  if (redraw) nav.refresh();
}

/** Texto que o Mestre edita no próprio lugar (no modo edição) e os jogadores só leem. Grava ao sair do campo. */
export function field(tag: "h3" | "h4" | "p", value: string, onSave: (v: string) => unknown, opts: { placeholder?: string; cls?: string } = {}): HTMLElement {
  const e = el(tag, opts.cls ?? "", value);
  if (!editing()) { if (!value) e.classList.add("km-empty"); return e; }
  e.contentEditable = "plaintext-only";
  e.spellcheck = true;
  e.dataset["ph"] = opts.placeholder ?? "";
  e.classList.add("km-editable");
  e.addEventListener("keydown", ev => { ev.stopPropagation(); if (ev.key === "Escape") { ev.preventDefault(); e.blur(); } });   // teclas digitadas não disparam atalhos
  e.addEventListener("blur", () => {
    const v = e.innerText.replace(/\u00a0/g, " ").replace(/\n+$/, "");
    if (v !== value) { value = v; void act(() => onSave(v), false); }
  });
  return e;
}

export async function confirmar(title: string, text: string): Promise<boolean> {
  const D = foundry.applications.api.DialogV2;
  return !!(await D.confirm({ window: { title }, content: `<p>${esc(text)}</p>`, rejectClose: false }));
}

/** Pergunta um texto curto ao Mestre. Devolve null se cancelar ou deixar vazio. */
export async function perguntar(title: string, label: string, value = ""): Promise<string | null> {
  const r = await foundry.applications.api.DialogV2.input({
    window: { title }, content: `<div class="form-group"><label>${esc(label)}</label><input type="text" name="v" value="${esc(value)}" autofocus></div>`,
    ok: { label: T("Ok") }, rejectClose: false
  });
  const v = typeof r?.["v"] === "string" ? r["v"].trim() : "";
  return v || null;
}

export function pickImage(current: string, callback: (path: string) => void): void {
  const FP = foundry.applications.apps.FilePicker.implementation as unknown as new (o: { type: "image"; current: string; callback: (p: string) => void }) => { render(o: { force: boolean }): unknown };
  new FP({ type: "image", current: current || "", callback }).render({ force: true });
}

export function wipe(): void {
  const v = shell.root?.querySelector(".km-veil");
  if (!v || reduced()) return;
  v.classList.remove("go");
  void (v as HTMLElement).offsetWidth;
  v.classList.add("go");
}

export function select(options: [string, string][], value: string, onChange: (v: string) => void, cls = "km-select"): HTMLSelectElement {
  const s = el("select", cls);
  for (const [v, label] of options) s.append(new Option(label, v, false, v === value));
  s.addEventListener("change", () => onChange(s.value));
  return s;
}

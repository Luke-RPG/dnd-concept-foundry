/**
 * Menu do sistema (ADR-089): menu em tela cheia, no estilo de menu de videogame, com cinco abas (Grupo, Lore, Mundo, Dramatis Personae, Quests).
 * Abre e fecha com a tecla M. Edições do Mestre ficam no mundo e chegam a todos os jogadores. Seção própria: tudo está em src/menu/.
 */
import { button, el, nav, reduced, shell, state, TAB, TAB_KEYS, wipe } from "./dom.js";
import { renderFrameEditor } from "./frame.js";
import { G, isGM, NS, T, type Doc } from "./foundry.js";
import { Sound } from "./sound.js";
import { activateSecretJournalHiding, registerMenuSettings } from "./store.js";
import { exportMenu, importMenu } from "./transfer.js";
import { renderGroup, renderLanguages, renderLore, renderNpcModal, renderNpcs, renderQuests, sendActorToMenu } from "./views.js";
import { renderWorld, retake } from "./world.js";

const RENDERERS = [renderGroup, renderLore, renderLanguages, renderWorld, renderNpcs, renderQuests];
let navBtns: HTMLButtonElement[] = [], raf = 0, mapTimer = 0;

/* ---------------------------------------------------------------- estrutura e navegação */

function refresh(animated = false): void {
  const { root, panel } = shell;
  if (!root || !panel) return;
  const top = panel.scrollTop;
  panel.replaceChildren(el("h2", null, T(`Tab.${TAB_KEYS[state.tab]}`)));
  panel.classList.toggle("km-still", !animated);   // só anima quando troca de aba
  RENDERERS[state.tab]?.();
  panel.scrollTop = top;
  renderModal();
}

function renderModal(): void {
  const { root } = shell;
  root?.querySelector(".km-modal")?.remove();
  if (!root || !state.modal) return;
  if (state.modal.frame) { renderFrameEditor(state.modal.frame); return; }
  if (state.modal.npc) renderNpcModal(state.modal.npc);
}

function closeModal(): void {
  state.modal = null;
  shell.root?.querySelector(".km-modal")?.remove();
  refresh();
}

function setTab(i: number, animate = true): void {
  const { root, panel } = shell;
  if (!root || !panel) return;
  i = (i + TAB_KEYS.length) % TAB_KEYS.length;
  const dir = i < state.tab ? -1 : 1;
  state.tab = i; state.modal = null;
  navBtns.forEach((b, j) => b.classList.toggle("sel", j === i));
  root.style.setProperty("--from", `${60 * dir}px`);
  root.style.setProperty("--shift", `${(2 - i) * 0.8}%`);
  if (animate) wipe();
  refresh(true);
  panel.scrollTop = 0;
  if (i === TAB.MUNDO) void retake();
}

function moveFocus(step: number): void {
  const root = shell.root; if (!root) return;
  const scope = root.querySelector(".km-modal") ? ".km-modal button" : "#km-menu-panel .km-focus";
  const items = [...root.querySelectorAll<HTMLElement>(scope)].filter(e => !(e as HTMLButtonElement).disabled);
  if (!items.length) return;
  const i = items.indexOf(document.activeElement as HTMLElement);
  items[(i + step + items.length) % items.length]?.focus();
  Sound.hover();
}

function onKey(e: KeyboardEvent): void {
  const root = shell.root; if (!root) return;
  const t = e.target as HTMLElement | null;
  if (t?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName ?? "")) return;
  if (t instanceof Element && t.closest(".application") && !root.contains(t)) return;   // janela do Foundry em primeiro plano
  const k = e.key, eat = (): void => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (k === "Escape") { eat(); if (state.modal) { Sound.back(); closeModal(); } else close(); }
  else if (state.modal) { if (k === "ArrowDown" || k === "ArrowUp") { eat(); moveFocus(k === "ArrowDown" ? 1 : -1); } }
  else if (k === "ArrowRight" || k === "e" || k === "E") { eat(); setTab(state.tab + 1); }
  else if (k === "ArrowLeft" || k === "q" || k === "Q") { eat(); setTab(state.tab - 1); }
  else if (k === "ArrowDown" || k === "ArrowUp") { eat(); moveFocus(k === "ArrowDown" ? 1 : -1); }
  else if (k === "PageDown" && state.tab === TAB.LORE) { eat(); root.querySelector<HTMLElement>(".km-pager button:last-child")?.click(); }
  else if (k === "PageUp" && state.tab === TAB.LORE) { eat(); root.querySelector<HTMLElement>(".km-pager button:first-child")?.click(); }
}

// Fundo: o vitral da ficha (styles/menu.css), desfocado e escurecido; nada é desenhado aqui.
const BG = `<div class="km-bg" aria-hidden="true"></div>`;

function startParticles(canvas: HTMLCanvasElement): void {
  if (reduced()) return;
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  type P = { x: number; y: number; r: number; s: number };
  let ps: P[] = [];
  const size = (): void => {
    canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight;
    ps = Array.from({ length: 70 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 1.8 + 0.4, s: Math.random() * 0.4 + 0.1 }));
  };
  size();
  (canvas as unknown as { _onResize?: () => void })._onResize = size;
  window.addEventListener("resize", size);
  const draw = (): void => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffdf9a";
    for (const p of ps) {
      p.y -= p.s; p.x += Math.sin(p.y / 40) * 0.3;
      if (p.y < 0) p.y = canvas.height;
      ctx.globalAlpha = p.r / 2.4;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  draw();
}

export const isOpen = (): boolean => !!shell.root;

export function open(): void {
  if (shell.root || !G().ready) return;
  const root = el("div"); root.id = "km-menu";
  root.insertAdjacentHTML("afterbegin", BG);
  const fx = el("canvas", "km-fx", null, { "aria-hidden": "true" });
  const panel = el("main", null, null, { id: "km-menu-panel" });
  const navEl = el("nav", null, null, { "aria-label": T("NavLabel") });
  shell.root = root; shell.panel = panel;
  navBtns = TAB_KEYS.map((k, i) => {
    const b = el("button", "km-tab", T(`Tab.${k}`), { type: "button" });
    b.addEventListener("click", () => { if (i !== state.tab) setTab(i); });
    navEl.append(b);
    return b;
  });

  const top = el("div", "km-top");
  if (isGM()) {
    const label = (): string => T(state.edit ? "EditOn" : "EditOff");
    const gm = button(label(), () => { state.edit = !state.edit; gm.textContent = label(); Sound.ok(); refresh(); }, "km-btn km-small");
    top.append(gm, button(T("Transfer.Export"), () => void exportMenu(), "km-btn km-small"), button(T("Transfer.Import"), () => importMenu(), "km-btn km-small"));
  }
  const soundLabel = (): string => T(Sound.on ? "SoundOn" : "SoundOff");
  const snd = button(soundLabel(), () => { void Sound.toggle().then(() => { snd.textContent = soundLabel(); Sound.ok(); }); }, "km-btn km-small");
  const vol = el("label", "km-vol", null, { title: T("VolumeHelp") });
  const slider = el("input", null, null, { type: "range", min: "0", max: "100", step: "5", "aria-label": T("Volume") });
  slider.value = String(Math.round(Sound.volume * 100));
  slider.addEventListener("input", () => { void Sound.setVolume(+slider.value / 100); });
  slider.addEventListener("change", () => Sound.page());           // amostra no volume escolhido
  slider.addEventListener("keydown", e => e.stopPropagation());    // setas ajustam o volume, não trocam de aba
  vol.append(el("span", null, T("Volume")), slider);
  top.append(snd, vol, button(T("CloseBtn"), () => close(), "km-btn km-small"));

  root.append(fx, el("div", "km-veil"), panel, navEl, top, el("div", "km-keys", T("Keys")));
  root.addEventListener("contextmenu", e => {
    if (e.target instanceof Element && e.target.closest("[contenteditable]")) return;
    e.preventDefault(); if (state.modal) { Sound.back(); closeModal(); } else close();
  });
  document.body.append(root);
  window.addEventListener("keydown", onKey, true);
  startParticles(fx);
  setTab(state.tab, false);
  Sound.open();
  requestAnimationFrame(() => shell.root?.classList.add("km-in"));
  void retake(true);                                               // foto do mapa pronta quando abrirem a aba Mundo
}

export function close(): void {
  const root = shell.root; if (!root) return;
  Sound.close();
  clearTimeout(mapTimer);
  window.removeEventListener("keydown", onKey, true);
  const fx = root.querySelector<HTMLCanvasElement>(".km-fx") as (HTMLCanvasElement & { _onResize?: () => void }) | null;
  if (fx?._onResize) window.removeEventListener("resize", fx._onResize);
  cancelAnimationFrame(raf);
  root.remove();
  shell.root = null; shell.panel = null; navBtns = [];
  state.modal = null;
}

export const toggle = (): void => { if (isOpen()) close(); else open(); };

/** Chamado quando o mundo muda (outro cliente editou, ator, cena ou token atualizados). */
export function onRemoteChange(tab?: number): void {
  const root = shell.root; if (!root) return;
  if (tab != null && tab !== state.tab && !state.modal) return;
  if (state.modal?.frame) return;                                   // não atropelar quem está enquadrando uma imagem
  const a = document.activeElement as HTMLElement | null;
  if (a?.isContentEditable && root.contains(a)) return;             // não atropelar quem está digitando
  if (tab === TAB.MUNDO) {                                          // o token só chega ao destino depois da animação: espera um pouco
    clearTimeout(mapTimer);
    mapTimer = window.setTimeout(() => { void retake(true); }, 900);
    return;
  }
  refresh();
}

Object.assign(nav, { refresh, close, closeModal, renderModal, setTab });

/* ---------------------------------------------------------------- ligação com o Foundry */

/** Antes do hook «init» terminar: configurações e atalho (tecla M). */
export function registerMenu(): void {
  registerMenuSettings();
  G().keybindings.register(NS, "menuToggle", { name: "DNDCONCEPT.Menu.KeyName", editable: [{ key: "KeyM" }], onDown: () => { toggle(); return true; } });
}

const entryActor = (li: unknown): Doc | undefined => {
  const e = li instanceof HTMLElement ? li : (li as { 0?: HTMLElement } | null)?.[0];
  const holder = e?.closest<HTMLElement>("[data-entry-id], [data-document-id]");
  const id = holder?.dataset["entryId"] ?? holder?.dataset["documentId"];
  return id ? G().actors.get(id) : undefined;
};

export function activateMenu(): void {
  activateSecretJournalHiding();
  Hooks.once("ready", () => {
    const sys = (game as unknown as { system: { api?: Record<string, unknown> } }).system;
    sys.api = { ...(sys.api ?? {}), menu: { open, close, toggle, tabs: TAB, sendActor: sendActorToMenu } };
    if (G().settings.get(NS, "menuAutoOpen")) open();
  });
  // Edição do Mestre chega a todos sem recarregar. Quem gravou já redesenhou sozinho.
  Hooks.on("updateSetting", ((setting: { key: string }, _c: unknown, _o: unknown, userId: string) => {
    if (setting.key === `${NS}.menuData` && userId !== G().user.id) onRemoteChange();
  }) as never);
  Hooks.on("updateActor", (() => onRemoteChange(TAB.GRUPO)) as never);
  for (const h of ["createScene", "updateScene", "deleteScene", "createToken", "updateToken", "deleteToken"]) Hooks.on(h, (() => onRemoteChange(TAB.MUNDO)) as never);

  // Mestre: mandar um ator para o Dramatis Personae pelo clique direito na lista de atores...
  Hooks.on("getActorContextOptions", ((_app: unknown, entries: unknown[]) => {
    entries.push({ label: T("Send.Menu"), icon: "fa-solid fa-masks-theater", visible: () => isGM(), onClick: (_ev: unknown, li: unknown) => { void sendActorToMenu(entryActor(li)); } });
  }) as never);
  // ...e por um botão no cabeçalho das fichas do sistema.
  Hooks.on("getHeaderControlsApplicationV2", ((app: { document?: Doc & { documentName?: string } }, controls: unknown[]) => {
    const doc = app.document;
    if (!isGM() || doc?.documentName !== "Actor" || !["creature", "character"].includes(doc.type)) return;
    controls.push({ action: "menuSendNpc", icon: "fa-solid fa-masks-theater", label: T("Send.Menu"), onClick: () => { void sendActorToMenu(doc); } });
  }) as never);
}

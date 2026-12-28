/** Menu do sistema (ADR-089): enquadramento de imagens. O Mestre arrasta, dá zoom ou mostra a imagem inteira; todos veem o mesmo recorte. */
import { cleanPos, posStyle, type ImgPos } from "./data.js";
import { act, button, el, nav, shell, state, type FrameSpec } from "./dom.js";
import { T } from "./foundry.js";
import { Sound } from "./sound.js";

export const POS_PORTRAIT: ImgPos = { x: 50, y: 0, z: 1, fit: "cover" };   // retratos: começa pelo topo (rosto)
export const POS_PICTURE: ImgPos = { x: 50, y: 50, z: 1, fit: "cover" };   // ilustrações do Lore: centro
export const FALLBACK_IMG = "icons/svg/mystery-man.svg";

/** Aplica o enquadramento (posição, zoom, «mostrar inteira») a uma <img> dentro de um quadro com overflow escondido. */
export function applyPos(img: HTMLImageElement, pos: ImgPos | null | undefined, def: ImgPos): HTMLImageElement {
  const s = posStyle(pos, def);
  img.style.objectFit = s.objectFit; img.style.objectPosition = s.objectPosition; img.style.transformOrigin = s.transformOrigin; img.style.transform = s.transform;
  return img;
}

/** Abre a janela em que o Mestre ajusta o enquadramento de uma imagem. */
export function openFrame(spec: FrameSpec): void {
  state.modal = { frame: spec };
  nav.renderModal();
}

export function renderFrameEditor(spec: FrameSpec): void {
  const root = shell.root; if (!root) return;
  const def = spec.def;
  let pos: ImgPos = { ...def, ...(cleanPos(spec.pos) ?? {}) };
  const leave = (): void => { state.modal = spec.back ?? null; nav.refresh(); };   // volta à janela de onde veio (ex.: a do NPC)
  const back = el("div", "km-modal");
  back.addEventListener("click", e => { if (e.target === back) { Sound.back(); leave(); } });
  const win = el("div", "km-win km-frame-win");

  const [aw = 1, ah = 1] = spec.aspect.split("/").map(Number);
  const box = el("div", "km-frame");
  box.style.aspectRatio = spec.aspect;
  box.style.width = `${ah > aw ? 300 : 480}px`;
  if (spec.paper) box.classList.add("km-paper-frame");   // mostra como ficará no pergaminho (bordas esmaecidas)
  const img = el("img", undefined, undefined, { alt: "", src: spec.src || FALLBACK_IMG, draggable: "false" });
  box.append(img);

  const ctrl = {} as { x: HTMLInputElement; y: HTMLInputElement; z: HTMLInputElement; fit: HTMLInputElement };
  const sync = (): void => {
    applyPos(img, pos, def);
    ctrl.x.value = String(pos.x); ctrl.y.value = String(pos.y); ctrl.z.value = String(pos.z); ctrl.fit.checked = pos.fit === "contain";
  };

  // arrastar move o recorte; a roda do mouse dá zoom
  let drag: [number, number] | null = null;
  box.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; box.setPointerCapture(e.pointerId); box.classList.add("grab"); });
  box.addEventListener("pointermove", e => {
    if (!drag) return;
    const k = 100 / Math.max(120, box.clientWidth) / Math.max(1, pos.z);
    pos = { ...pos, x: Math.max(0, Math.min(100, pos.x - (e.clientX - drag[0]) * k * 1.4)), y: Math.max(0, Math.min(100, pos.y - (e.clientY - drag[1]) * k * 1.4)) };
    drag = [e.clientX, e.clientY];
    sync();
  });
  const end = (): void => { drag = null; box.classList.remove("grab"); };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);
  box.addEventListener("wheel", e => {
    e.preventDefault();
    pos = { ...pos, z: Math.max(1, Math.min(4, +(pos.z * (e.deltaY > 0 ? 0.92 : 1.08)).toFixed(2))) };
    sync();
  }, { passive: false });

  const slider = (label: string, key: "x" | "y" | "z", min: string, max: string, step: string): [HTMLElement, HTMLInputElement] => {
    const row = el("label", "km-slider");
    row.append(el("span", null, label));
    const input = el("input", null, null, { type: "range", min, max, step });
    input.addEventListener("input", () => { pos = { ...pos, [key]: +input.value }; sync(); });
    row.append(input);
    return [row, input];
  };
  const [rx, ix] = slider(T("Frame.Horizontal"), "x", "0", "100", "1");
  const [ry, iy] = slider(T("Frame.Vertical"), "y", "0", "100", "1");
  const [rz, iz] = slider(T("Frame.Zoom"), "z", "1", "4", "0.05");
  const fitRow = el("label", "km-check");
  const fit = el("input", null, null, { type: "checkbox" });
  fit.addEventListener("change", () => { pos = { ...pos, fit: fit.checked ? "contain" : "cover" }; sync(); });
  fitRow.append(fit, el("span", null, T("Frame.Whole")));
  Object.assign(ctrl, { x: ix, y: iy, z: iz, fit });

  const right = el("div", "km-win-text");
  right.append(el("h3", null, spec.title || T("Frame.Title")), el("p", "km-note", T("Frame.Help")), rx, ry, rz, fitRow);
  const tools = el("div", "km-tools");
  tools.append(
    button(T("Save"), () => { Sound.ok(); void act(async () => { await spec.save({ ...pos }); state.modal = spec.back ?? null; }); }),
    button(T("Frame.Reset"), () => { pos = { ...def }; sync(); }),
    button(T("Cancel"), () => { Sound.back(); leave(); })
  );
  right.append(tools);
  win.append(box, right);
  back.append(win);
  root.append(back);
  sync();
}

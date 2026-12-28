/**
 * Menu do sistema (ADR-089): aba Mundo. Mostra a região do mapa onde o grupo está como uma FOTO do canvas do Foundry (fundo, névoa, marcadores e tokens
 * como o jogo desenha). Para fotografar, a câmera vai ao grupo por um instante, por trás do menu, e volta ao lugar. É o que a pessoa já vê na própria tela,
 * então nunca mostra o que ela não enxerga. Sem o mapa aberto no canvas, o jogador vê a última foto; o Mestre vê a imagem de fundo com marcadores.
 */
import { MAP_SPANS } from "./data.js";
import { button, editing, el, nav, select, shell, state, act, TAB } from "./dom.js";
import { CV, G, T, isGM, partyMembers, type SceneDoc } from "./foundry.js";
import { Sound } from "./sound.js";
import { Store } from "./store.js";

const ASPECT = 16 / 10;
const frames = (n: number): Promise<void> => new Promise(res => { const step = (i: number): void => { if (i <= 0) res(); else requestAnimationFrame(() => step(i - 1)); }; step(n); });
let taking = false;

export function worldScene(): SceneDoc | null {
  const id = Store.data.scene;
  return (id && G().scenes.get(id)) || null;
}

const sceneImage = (s: SceneDoc): string => s.initialLevel?.background?.src || (s.initialLevel ? "" : s.background?.src) || s.thumb || "";

/** Tokens do grupo no mapa: tokens dos personagens da pasta «Party» e dos atores extras escolhidos pelo Mestre. Centro em coordenadas da cena. */
function partyTokens(scene: SceneDoc): { name: string; x: number; y: number }[] {
  const ids = new Set<string>([...partyMembers().map(a => a.id), ...Store.data.mapActors]);
  const gs = scene.dimensions?.size ?? CV()?.dimensions?.size ?? 100;
  return (scene.tokens?.contents ?? []).filter(t => t.actorId && ids.has(t.actorId) && (isGM() || !t.hidden)).map(t => {
    const c = t.object?.center;
    return { name: t.name, x: c?.x ?? t.x + (t.width * gs) / 2, y: c?.y ?? t.y + (t.height * gs) / 2 };
  });
}

/** A foto precisa ter alguma coisa desenhada (o navegador pode ter limpado o buffer do WebGL). */
function looksBlank(c: HTMLCanvasElement): boolean {
  const t = document.createElement("canvas"); t.width = 16; t.height = 10;
  const g = t.getContext("2d"); if (!g) return true;
  g.drawImage(c, 0, 0, 16, 10);
  const d = g.getImageData(0, 0, 16, 10).data;
  for (let i = 0; i < d.length; i += 4) if ((d[i + 3] ?? 0) > 0 && ((d[i] ?? 0) + (d[i + 1] ?? 0) + (d[i + 2] ?? 0)) > 6) return false;
  return true;
}

/** Dá para fotografar: o mapa do mundo é a cena aberta no canvas. */
export const canCapture = (scene: SceneDoc): boolean => { const c = CV(); return !!(c?.ready && c.scene?.id === scene.id && c.app?.view && c.stage); };

type Snap = { sceneId: string; span: number; url: string; time: number };
async function captureMap(scene: SceneDoc): Promise<Snap | null> {
  const cv = CV();
  if (!cv || !canCapture(scene)) return null;
  const { stage, app } = cv;
  const view = { x: stage.pivot.x, y: stage.pivot.y, scale: stage.scale.x };
  let moved = false;
  try {
    const screen = app.screen, res = app.renderer.resolution || 1, gs = cv.dimensions?.size || 100, span = Store.data.mapSpan;
    const toks = partyTokens(scene);
    let cx = screen.width / 2, cy = screen.height / 2;
    if (toks.length) {
      const c = { x: toks.reduce((a, t) => a + t.x, 0) / toks.length, y: toks.reduce((a, t) => a + t.y, 0) / toks.length };
      const scale = Math.min((screen.width * 0.9) / (span * gs), (screen.height * 0.9) / ((span * gs) / ASPECT));
      cv.pan({ x: c.x, y: c.y, scale });
      moved = true;
      await frames(3);                                           // deixa o Foundry desenhar a nova posição
      if (!canCapture(scene)) return null;                       // trocaram de cena enquanto isso
      const p = stage.worldTransform.apply(c);
      cx = p.x; cy = p.y;
      if (cx < 0 || cy < 0 || cx > screen.width || cy > screen.height) return null;
    }
    const k = stage.scale.x || 1;
    let w = span * gs * k, h = w / ASPECT;
    const f = Math.min(1, screen.width / w, screen.height / h);
    w *= f; h *= f;
    const x = Math.max(0, Math.min(screen.width - w, cx - w / 2)), y = Math.max(0, Math.min(screen.height - h, cy - h / 2));
    app.render();                                                // garante o quadro atual no buffer
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(Math.min(w * res, 1600)));
    out.height = Math.max(1, Math.round(out.width / ASPECT));
    out.getContext("2d")?.drawImage(app.view, x * res, y * res, w * res, h * res, 0, 0, out.width, out.height);
    if (looksBlank(out)) return null;
    return { sceneId: scene.id, span, url: out.toDataURL("image/jpeg", 0.9), time: Date.now() };
  } catch (err) {
    console.warn("dnd-concept menu | não foi possível fotografar o mapa", err);
    return null;
  } finally {
    if (moved) { try { cv.pan(view); } catch { /* câmera já mudou */ } }
  }
}

const hhmm = (t: number): string => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/** Atualiza a foto em segundo plano; troca a imagem no lugar, sem redesenhar a tela. */
export async function retake(force = false): Promise<void> {
  const scene = worldScene();
  if (!scene || taking || !canCapture(scene)) return;
  const snap = state.snap;
  if (!force && snap?.sceneId === scene.id && snap.span === Store.data.mapSpan && Date.now() - snap.time < 3000) return;
  taking = true;
  try {
    const fresh = await captureMap(scene);
    if (!fresh) return;
    state.snap = fresh;
    const panel = shell.panel;
    if (!shell.root || !panel || state.tab !== TAB.MUNDO) return;
    const img = panel.querySelector<HTMLImageElement>(".km-snap");
    if (img) { img.src = fresh.url; const note = panel.querySelector(".km-map-note"); if (note) note.textContent = T("World.Live"); }
    else nav.refresh();
  } finally { taking = false; }
}

/** Só para o Mestre, sem foto: recorte estático da imagem de fundo, com marcadores (não mostra névoa nem hexágonos). */
function backgroundPreview(scene: SceneDoc): HTMLElement {
  const src = sceneImage(scene), d = scene.dimensions ?? { size: 100, sceneX: 0, sceneY: 0, sceneWidth: 1000, sceneHeight: 1000 };
  const SW = d.sceneWidth, SH = d.sceneHeight, gs = d.size || 100;
  const toks = partyTokens(scene).map(t => ({ ...t, x: t.x - d.sceneX, y: t.y - d.sceneY }));
  let cx = SW / 2, cy = SH / 2, span = SW;
  if (toks.length) {
    const xs = toks.map(t => t.x), ys = toks.map(t => t.y);
    cx = (Math.max(...xs) + Math.min(...xs)) / 2; cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    span = Math.min(SW, Store.data.mapSpan * gs);
  }
  const box = el("div", "km-map km-static"), inner = el("div", "km-map-inner");
  inner.style.width = `${SW}px`; inner.style.height = `${SH}px`;
  if (src) inner.append(el("img", null, null, { alt: "", src, draggable: "false" }));
  for (const t of toks) {
    const pin = el("div", "km-pin");
    pin.style.left = `${t.x}px`; pin.style.top = `${t.y}px`;
    pin.append(el("i"), el("span", null, t.name));
    inner.append(pin);
  }
  box.append(inner);
  const apply = (): void => {
    const W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    const s = W / span;
    inner.style.transform = `translate(${W / 2 - cx * s}px, ${H / 2 - cy * s}px) scale(${s})`;
    inner.style.setProperty("--inv", String(1 / s));
  };
  new ResizeObserver(apply).observe(box);
  requestAnimationFrame(apply);
  return box;
}

function mapFrame(scene: SceneDoc): HTMLElement {
  const frame = el("div", "km-map-frame");
  const snap = state.snap?.sceneId === scene.id ? state.snap : null;
  if (snap) {
    const box = el("div", "km-map km-static");
    box.append(el("img", "km-snap", null, { alt: T("World.Alt", { name: scene.name }), src: snap.url }));
    frame.append(box, el("p", "km-note km-map-note", canCapture(scene) ? T("World.Live") : T("World.Stale", { time: hhmm(snap.time) })));
  } else if (isGM()) {
    frame.append(backgroundPreview(scene), el("p", "km-note km-map-note", canCapture(scene) ? T("World.Taking") : T("World.GmFallback")));
  } else {
    const box = el("div", "km-map km-static km-map-empty");
    box.append(el("p", null, canCapture(scene) ? T("World.Taking") : T("World.PlayerEmpty")));
    frame.append(box);
  }
  void retake();
  return frame;
}

export function renderWorld(): void {
  const panel = shell.panel; if (!panel) return;
  const scene = worldScene(), box = el("div", "km-world");
  if (scene) {
    try { box.append(mapFrame(scene)); }
    catch (err) {
      console.error("dnd-concept menu |", err);
      const thumb = isGM() ? (scene.thumb || sceneImage(scene)) : "";
      if (thumb) box.append(el("img", "km-thumb", null, { alt: "", src: thumb }));
    }
  }
  const side = el("div", "km-world-side");
  if (scene) {
    side.append(el("h3", null, scene.navName || scene.name), el("p", "km-note", T("World.Help")));
    side.append(button(T("World.Go"), () => {
      Sound.ok(); nav.close();
      scene.view().catch(err => { console.error("dnd-concept menu |", err); ui.notifications.warn(T("World.GoFail")); });
    }, "km-btn km-big km-focus"));
  } else {
    side.append(el("h3", null, T("World.Title")), el("p", "km-note", isGM() ? T("World.NoSceneGm") : T("World.NoScenePlayer")));
  }
  if (editing()) {
    const scenes = [...G().scenes.contents].sort((a, b) => a.name.localeCompare(b.name));
    side.append(el("label", "km-label", T("World.PickScene")),
      select([["", T("World.PickPlaceholder")], ...scenes.map((s): [string, string] => [s.id, s.name])], scene?.id ?? "", v => void act(() => Store.update(d => { d.scene = v; }))));
    side.append(el("label", "km-label", T("World.Span")),
      select(MAP_SPANS.map((n): [string, string] => [String(n), T(`World.Span${n}`)]), String(Store.data.mapSpan), v => void act(() => Store.update(d => { d.mapSpan = +v; }))));
    // Atores extras que representam o grupo no mapa (ex.: um token de viagem). Os personagens da pasta «Party» já contam.
    const extra = Store.data.mapActors, others = G().actors.contents.filter(a => !extra.includes(a.id));
    side.append(el("label", "km-label", T("World.TokenActors")),
      el("p", "km-note", extra.length ? extra.map(id => G().actors.get(id)?.name ?? id).join(", ") : T("World.TokenActorsNone")));
    const row = el("div", "km-tools");
    row.append(select([["", T("World.AddActor")], ...others.map((a): [string, string] => [a.id, a.name])], "", v => { if (v) void act(() => Store.update(d => { d.mapActors.push(v); })); }, "km-select km-inline"));
    if (extra.length) row.append(button(T("World.ClearActors"), () => void act(() => Store.update(d => { d.mapActors = []; }))));
    side.append(row);
  }
  box.append(side);
  panel.append(box);
}

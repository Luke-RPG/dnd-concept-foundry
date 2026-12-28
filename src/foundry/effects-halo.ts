/**
 * Halo de efeitos em volta do token (ADR-095, pedido de Lucas em 28/12/2026).
 * Em vez de empilhar os ícones de condições/efeitos em colunas no canto do token, desenha-os em círculo (ou elipse) em volta dele.
 * Ideia do módulo «PF2e Effects Halo» (MIT, 7H3LaughingMan; ver docs/LICENCAS-DE-TERCEIROS.md), reescrita de forma nativa, sem libWrapper.
 * A geometria fica em halo-geometry.ts (testada em Node); aqui só a ligação com o Foundry (PIXI, Token, configurações, ficha).
 */
import { haloPositions, tokenShape, type HaloOptions, type Point } from "./halo-geometry.js";

const NS = "dnd-concept", SPRITE = 128, SHEET = 2048, PER_SHEET = (SHEET / SPRITE) ** 2, FALLBACK = "icons/svg/hazard.svg";

/* ---------- tipos mínimos do que usamos do Foundry/PIXI ---------- */
type Sprite = { anchor: { set(v: number): void }; width: number; height: number; x: number; y: number; texture: Texture; scale: { set(a: number, b: number): void }; mask: unknown };
type Texture = { height: number; width: number };
type Container = { children: unknown[]; addChild(c: unknown): unknown; width: number; height: number };
type Gfx = { lineStyle(w: number, c: unknown, a: number, al: number): Gfx; beginFill(c: unknown, a?: number): Gfx; drawCircle(x: number, y: number, r: number): Gfx; endFill(): Gfx };
type PixiNs = {
  Sprite: new (t?: unknown) => Sprite; Container: new () => Container; Graphics: new () => Gfx;
  BaseRenderTexture: new (o: { width: number; height: number }) => unknown; RenderTexture: new (b: unknown, f: unknown) => Texture; Rectangle: new (x: number, y: number, w: number, h: number) => unknown;
};
declare const PIXI: PixiNs;
type EffectsLayer = { bg: { visible: boolean }; overlay?: unknown; children: unknown[]; addChild(c: unknown): unknown };
type TokenLike = {
  x: number; y: number; effects: EffectsLayer; actor?: { getFlag(s: string, k: string): unknown } | null; scene?: { grid: { size: number } };
  document: { width: number; height: number; texture: { scaleX: number; scaleY: number } };
  getCenterPoint(): Point; hasDynamicRing?: boolean;
  ring?: { scaleCorrection?: number; textureScaleAdjustment?: number; subjectScaleAdjustment?: number };
};
type TokenProto = { _refreshEffects?(this: TokenLike): void; _refreshSize?(this: TokenLike): void; _drawEffect?(this: TokenLike, src: string): Promise<unknown> };
type Cfg = { Token?: { ring?: { isGridFitMode?: boolean } }; statusEffects?: { id: string; img?: string }[]; controlIcons?: { defeated?: string } };
type Cv = { app?: { renderer: { render(c: unknown, o: { renderTexture: unknown }): void } } };
type FoundryNs = {
  data: { fields: { ColorField: new (o: object) => unknown; NumberField: new (o: object) => unknown } };
  canvas: { placeables: { Token: { prototype: TokenProto } }; loadTexture(src: string, o: { fallback: string }): Promise<Texture> };
  applications: { api: { DialogV2: { prompt(o: object): Promise<Record<string, unknown> | null> } } };
};
const F = (): FoundryNs => foundry as unknown as FoundryNs;
const cfg = (): Cfg => CONFIG as unknown as Cfg;
const sets = (): { get(ns: string, k: string): unknown; register(ns: string, k: string, d: object): void } => game.settings as never;
const get = <T,>(k: string, d: T): T => { try { return (sets().get(NS, k) as T) ?? d; } catch { return d; } };

/* ---------- configurações ---------- */
export function registerHalo(): void {
  const { ColorField, NumberField } = F().data.fields, s = sets();
  const n = (k: string, initial: number, min: number, max: number, step: number): void => s.register(NS, k, { name: `DNDCONCEPT.Halo.${k}.Name`, hint: `DNDCONCEPT.Halo.${k}.Hint`, scope: "world", config: true, requiresReload: true, type: new NumberField({ required: true, min, max, step, initial }) });
  s.register(NS, "haloEnabled", { name: "DNDCONCEPT.Halo.haloEnabled.Name", hint: "DNDCONCEPT.Halo.haloEnabled.Hint", scope: "world", config: true, requiresReload: true, type: Boolean, default: true });
  s.register(NS, "haloBackground", { name: "DNDCONCEPT.Halo.haloBackground.Name", hint: "DNDCONCEPT.Halo.haloBackground.Hint", scope: "client", config: true, requiresReload: true, type: new ColorField({ required: true, initial: "#d8c384" }) });
  s.register(NS, "haloBorder", { name: "DNDCONCEPT.Halo.haloBorder.Name", hint: "DNDCONCEPT.Halo.haloBorder.Hint", scope: "client", config: true, requiresReload: true, type: new ColorField({ required: true, initial: "#5e0000" }) });
  n("haloEffectSpacing", 0.1, 0, 0.5, 0.05); n("haloRowSpacing", 0.1, 0, 0.5, 0.05); n("haloRadius", 1, 0.2, 3, 0.05);
}

/* ---------- ícones: cada imagem vira um disco com borda, guardado numa folha de texturas ---------- */
class SpriteCache {
  #sheets: [unknown, number][] = []; #byImage = new Map<string, Texture>();
  #slot(): [unknown, number] {
    const last = this.#sheets[this.#sheets.length - 1];
    if (!last || last[1] >= PER_SHEET) { const base = new PIXI.BaseRenderTexture({ width: SHEET, height: SHEET }); this.#sheets.push([base, 1]); return [base, 0]; }
    const idx = last[1]; last[1] = idx + 1; return [last[0], idx];
  }
  get(img: string): Texture | undefined { return this.#byImage.get(img); }
  add(img: string, drawn: unknown): Texture {
    const hit = this.#byImage.get(img); if (hit) return hit;
    const [base, idx] = this.#slot(), per = SHEET / SPRITE;
    const tex = new PIXI.RenderTexture(base, new PIXI.Rectangle((idx % per) * SPRITE, Math.floor(idx / per) * SPRITE, SPRITE, SPRITE));
    (canvas as unknown as Cv).app?.renderer.render(drawn, { renderTexture: tex }); this.#byImage.set(img, tex); return tex;
  }
}
const cache = new SpriteCache();

function disc(sprite: Sprite): Container {
  const b = 3, half = SPRITE / 2, box = new PIXI.Container(), ring = new PIXI.Graphics();
  ring.lineStyle(b, get("haloBorder", "#5e0000"), 1, 0).beginFill(get("haloBackground", "#d8c384")).drawCircle(half, half, half).endFill();
  box.width = SPRITE; box.height = SPRITE; box.addChild(ring); box.addChild(sprite);
  const k = (SPRITE - 6 * b) / Math.max(sprite.texture.height, sprite.texture.width, 1);
  sprite.scale.set(k, k); sprite.x = (SPRITE - sprite.width) / 2; sprite.y = (SPRITE - sprite.height) / 2;
  sprite.mask = new PIXI.Graphics().beginFill(0xffffff).drawCircle(half, half, half - 3 * b).endFill();
  return box;
}

/* ---------- arranjo ---------- */
function options(token: TokenLike): HaloOptions {
  const grid = token.scene?.grid.size ?? 100;
  return { iconRadius: grid / 20, effectSpacing: get("haloEffectSpacing", 0.1), rowSpacing: get("haloRowSpacing", 0.1) };
}
function layout(token: TokenLike): void {
  const layer = token.effects; if (!layer) return;
  layer.bg.visible = false;
  const o = options(token), grid = token.scene?.grid.size ?? 100, ring = token.hasDynamicRing ? token.ring : undefined;
  const sx = Math.abs(token.document.texture.scaleX) || 1, sy = Math.abs(token.document.texture.scaleY) || 1;
  let fx = 1, fy = 1;
  if (ring) {
    const base = (ring.textureScaleAdjustment ?? 1) / (ring.scaleCorrection ?? 1) / (cfg().Token?.ring?.isGridFitMode ? 1 : (ring.subjectScaleAdjustment ?? 1));
    fx = sx * base; fy = sy * base;
  }
  const shape = tokenShape({
    grid, width: token.document.width, height: token.document.height, global: get("haloRadius", 1), applyGlobal: token.actor?.getFlag(NS, "haloGlobal") !== false,
    own: Number(token.actor?.getFlag(NS, "haloRadius")) || 1, scaleX: fx, scaleY: fy,
  });
  const center = token.getCenterPoint(), off = { x: center.x - token.x, y: center.y - token.y };
  const sprites = layer.children.filter(c => c !== layer.bg && c !== layer.overlay && c instanceof (PIXI.Sprite as never)) as Sprite[];
  const spots = haloPositions(sprites.length, shape, o);
  sprites.forEach((sp, i) => { const p = spots[i]; if (!p) return; sp.anchor.set(0.5); sp.width = o.iconRadius * 2; sp.height = o.iconRadius * 2; sp.x = off.x + p.x; sp.y = off.y + p.y; });
}

/** Liga o halo: troca o desenho dos ícones do token e o arranjo deles. */
export function activateHalo(): void {
  if (!get("haloEnabled", true)) return;
  const proto = F().canvas?.placeables?.Token?.prototype;
  if (!proto?._refreshEffects || !proto._refreshSize || !proto._drawEffect) { console.warn("dnd-concept | halo de efeitos: a classe Token mudou; halo desligado."); return; }
  const refreshEffects = proto._refreshEffects, refreshSize = proto._refreshSize;
  proto._refreshEffects = function (this: TokenLike): void { refreshEffects.call(this); layout(this); };
  proto._refreshSize = function (this: TokenLike): void { refreshSize.call(this); layout(this); };
  proto._drawEffect = async function (this: TokenLike, src: string): Promise<unknown> {
    if (!src) return undefined;
    const hit = cache.get(src); if (hit) return this.effects.addChild(new PIXI.Sprite(hit));
    const tex = await F().canvas.loadTexture(src, { fallback: FALLBACK }), sprite = new PIXI.Sprite(tex);
    const c = cfg(), dead = c.statusEffects?.find(s => s.id === "dead")?.img ?? c.controlIcons?.defeated;
    if (dead && src === dead) return this.effects.addChild(sprite);     // «derrotado» continua um ícone grande por cima do token
    return this.effects.addChild(new PIXI.Sprite(cache.add(src, disc(sprite))));
  };
}

/* ---------- ajuste por ator (Mestre): botão no cabeçalho da ficha ---------- */
type ActorDoc = { documentName?: string; type: string; name: string; getFlag(s: string, k: string): unknown; update(d: object): Promise<unknown> };
export function addHaloHeaderControl(): void {
  Hooks.on("getHeaderControlsApplicationV2", ((app: { document?: ActorDoc }, controls: unknown[]) => {
    const doc = app.document;
    if (!game.user.isGM || doc?.documentName !== "Actor" || !["creature", "character"].includes(doc.type)) return;
    controls.push({ action: "haloEffects", icon: "fa-solid fa-circle-notch", label: game.i18n.localize("DNDCONCEPT.Halo.Button"), onClick: () => { void askActorHalo(doc); } });
  }) as never);
}
async function askActorHalo(actor: ActorDoc): Promise<void> {
  const L = (k: string): string => game.i18n.localize(`DNDCONCEPT.Halo.${k}`), radius = Number(actor.getFlag(NS, "haloRadius")) || 1, global = actor.getFlag(NS, "haloGlobal") !== false;
  const content = `<div class="form-group"><label>${L("Actor.Radius")}</label><div class="form-fields"><input type="range" name="haloRadius" min="0.2" max="3" step="0.05" value="${radius}"><span class="range-value">${radius}</span></div><p class="hint">${L("Actor.RadiusHint")}</p></div>`
    + `<div class="form-group"><label>${L("Actor.Global")}</label><div class="form-fields"><input type="checkbox" name="haloGlobal"${global ? " checked" : ""}></div><p class="hint">${L("Actor.GlobalHint")}</p></div>`;
  const res = await F().applications.api.DialogV2.prompt({
    window: { title: `${L("Button")} — ${actor.name}` }, content, rejectClose: false,
    ok: { label: game.i18n.localize("DNDCONCEPT.Menu.Ok"), callback: (_e: unknown, button: { form: HTMLFormElement }) => { const f = button.form; return { haloRadius: Number((f.elements.namedItem("haloRadius") as HTMLInputElement).value), haloGlobal: (f.elements.namedItem("haloGlobal") as HTMLInputElement).checked }; } },
  });
  if (res) await actor.update({ [`flags.${NS}.haloRadius`]: res["haloRadius"], [`flags.${NS}.haloGlobal`]: res["haloGlobal"] });
}

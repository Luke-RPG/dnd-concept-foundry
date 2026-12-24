/**
 * AUT-7 (ADR-062/063) — a área de magia no mapa: prévia que segue o mouse, Região persistente e obstáculos (paredes/portas).
 * Só adaptador: as contas de quadrados estão em engine/area/squares.ts (puras, testadas). Grade quadrada apenas.
 * NÃO comprovado em mapas com paredes reais até o teste registrado em docs/AUT-7-AREA.md.
 */
import { toRectangles, type Obstacles, type Sq } from "../engine/area/squares.js";
import { NS } from "./combat-runtime.js";

interface Pt { x: number; y: number }
interface GraphicsLike { clear(): GraphicsLike; beginFill(c: number, a?: number): GraphicsLike; lineStyle(w: number, c: number, a?: number): GraphicsLike; drawRect(x: number, y: number, w: number, h: number): GraphicsLike; endFill(): GraphicsLike; destroy(): void }
interface SceneLike { id: string; grid: { distance: number; type?: number }; tokens: Iterable<unknown>; createEmbeddedDocuments(kind: string, data: unknown[]): Promise<unknown[]>; deleteEmbeddedDocuments(kind: string, ids: string[]): Promise<unknown>; regions: { contents: { id: string; getFlag(s: string, k: string): unknown }[] } }
interface CanvasLike {
  scene?: SceneLike; grid?: { size: number; type: number }; stage: { toLocal(p: Pt): Pt }; app: { canvas?: HTMLCanvasElement; view?: HTMLCanvasElement };
  interface?: { addChild(c: unknown): unknown; removeChild(c: unknown): unknown };
}
const cv = (): CanvasLike | undefined => (globalThis as unknown as { canvas?: CanvasLike }).canvas;
const pixi = (): { Graphics: new () => GraphicsLike } => (globalThis as unknown as { PIXI: { Graphics: new () => GraphicsLike } }).PIXI;
export const SQUARE_GRID = 1;   // CONST.GRID_TYPES.SQUARE

export interface AreaView { scene: SceneLike; size: number }
/** Cena aberta com grade quadrada; senão devolve o motivo (chave de tradução). */
export function areaView(): AreaView | string {
  const c = cv(); if (!c?.scene || !c.grid) return "DNDCONCEPT.Spell.AreaNoScene";
  if (c.grid.type !== SQUARE_GRID) return "DNDCONCEPT.Spell.AreaNoSquareGrid";
  return { scene: c.scene, size: c.grid.size };
}
const center = (s: Sq, size: number): Pt => ({ x: (s.col + 0.5) * size, y: (s.row + 0.5) * size });
/** Paredes/portas fechadas bloqueiam a linha de efeito pelo mesmo teste de colisão de movimento do Foundry (barreira sólida; fumaça e escuridão não contam). */
export function foundryObstacles(size: number): Obstacles {
  const backend = (globalThis as unknown as { CONFIG: { Canvas: { polygonBackends: { move: { testCollision(a: Pt, b: Pt, o: { type: string; mode: string }): boolean } } } } }).CONFIG.Canvas.polygonBackends.move;
  const hit = (a: Sq, b: Sq): boolean => { try { return backend.testCollision(center(a, size), center(b, size), { type: "move", mode: "any" }); } catch { return false; } };
  return { clear: (a, b) => !hit(a, b), passable: (a, b) => !hit(a, b) };
}
export const COLORS: Readonly<Record<string, number>> = { burst: 0xff6a00, emanation: 0xe0a000, spread: 0x2fa84f, cone: 0x2f7fd6, line: 0xd6c52f, scatter: 0x8a2be2 };

/** Prévia desenhada na camada de interface do mapa; some sozinha ao destruir. */
export class AreaPreview {
  private g: GraphicsLike | null = null;
  constructor(private readonly size: number, private readonly color: number) {
    const c = cv(); if (!c?.interface) return; this.g = new (pixi().Graphics)(); c.interface.addChild(this.g);
  }
  show(squares: ReadonlySet<string>): void {
    if (!this.g) return; this.g.clear().lineStyle(2, this.color, 0.9).beginFill(this.color, 0.3);
    for (const r of toRectangles(squares)) this.g.drawRect(r.col * this.size, r.row * this.size, r.w * this.size, r.h * this.size);
    this.g.endFill();
  }
  destroy(): void { if (!this.g) return; try { cv()?.interface?.removeChild(this.g); this.g.destroy(); } catch { /* cena fechada */ } this.g = null; }
}

/** Espera o clique (captura no <canvas>, vale também sobre token); chama `onMove` a cada movimento. Esc cancela. */
export function pickOnMap(onMove: (p: Pt) => void): Promise<Pt | null> {
  return new Promise(resolve => {
    const c = cv(); const el = (c?.app.canvas ?? c?.app.view); if (!c || !el) return resolve(null);
    const at = (e: PointerEvent): Pt => { const r = el.getBoundingClientRect(); return c.stage.toLocal({ x: e.clientX - r.x, y: e.clientY - r.y }); };
    let raf = 0, last: PointerEvent | null = null;
    const done = (v: Pt | null) => { cancelAnimationFrame(raf); el.removeEventListener("pointerdown", onDown, true); el.removeEventListener("pointermove", onMoveEv, true); document.removeEventListener("keydown", onKey, true); resolve(v); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") done(null); };
    const onMoveEv = (e: PointerEvent) => { last = e; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (last) onMove(at(last)); }); };
    const onDown = (e: PointerEvent) => { if (e.button !== 0) return; e.stopImmediatePropagation(); e.preventDefault(); done(at(e)); };
    el.addEventListener("pointerdown", onDown, true); el.addEventListener("pointermove", onMoveEv, true); document.addEventListener("keydown", onKey, true);
  });
}

/** Região persistente (visível a todos) com a área; some quando a duração acaba (`endsAt`, hora do mundo) ou com o cartão. */
export async function createAreaRegion(view: AreaView, squares: ReadonlySet<string>, o: { name: string; shape: string; castId: string; endsAt: number | null }): Promise<boolean> {
  const hex = "#" + (COLORS[o.shape] ?? 0xff6a00).toString(16).padStart(6, "0"), size = view.size;
  const shapes = toRectangles(squares).map(r => ({ type: "rectangle", x: r.col * size, y: r.row * size, width: r.w * size, height: r.h * size, rotation: 0, hole: false }));
  try {
    await view.scene.createEmbeddedDocuments("Region", [{ name: o.name, color: hex, visibility: 2, shapes, behaviors: [], flags: { [NS]: { areaCast: o.castId, endsAt: o.endsAt } } }]);
    return true;
  } catch { return false; }
}
export async function removeAreaRegions(scene: SceneLike | undefined, match: (castId: string, endsAt: number | null) => boolean): Promise<void> {
  if (!scene) return;
  const ids = scene.regions.contents.filter(r => { const castId = r.getFlag(NS, "areaCast") as string | undefined; return typeof castId === "string" && match(castId, (r.getFlag(NS, "endsAt") as number | null | undefined) ?? null); }).map(r => r.id);
  if (ids.length) await scene.deleteEmbeddedDocuments("Region", ids);
}

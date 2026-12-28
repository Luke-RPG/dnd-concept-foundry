/**
 * Prévia da aura no mapa (28/12/2026). Passar o mouse numa habilidade/magia da HUD desenha o raio em volta do token SÓ para quem está
 * mexendo (local, nada é gravado). O botão «mostrar aura» liga/desliga uma marca fixa que todos veem: fica numa flag do token
 * (`flags.dnd-concept.auraShow.<itemId> = raio`), sem sockets (ADR-041); cada cliente desenha a partir da flag.
 */
import { parseAreaSpec, previewSquares, radiusPixels, type PreviewArea } from "../engine/effects/aura-preview.js";
import { snapDirection } from "../engine/area/squares.js";
const NS = "dnd-concept";
interface Gfx { moveTo?(x: number, y: number): Gfx; lineTo?(x: number, y: number): Gfx; drawRect?(x: number, y: number, w: number, h: number): Gfx; rect?(x: number, y: number, w: number, h: number): Gfx; clear(): Gfx; circle?(x: number, y: number, r: number): Gfx; fill?(o: object): Gfx; stroke?(o: object): Gfx; beginFill?(c: number, a?: number): Gfx; lineStyle?(w: number, c: number, a?: number): Gfx; drawCircle?(x: number, y: number, r: number): Gfx; endFill?(): Gfx; position: { set(x: number, y: number): void }; destroy(o?: object): void; parent?: unknown }
interface TokenObj { id: string; center: { x: number; y: number }; document: TokenDocLike; actor?: { id: string } | null; visible?: boolean }
interface TokenDocLike { x?: number; y?: number; width?: number; height?: number; id: string; getFlag(s: string, k: string): unknown; update(d: object): Promise<unknown>; isOwner?: boolean }
interface CanvasLike { ready?: boolean; grid?: { distance: number; size: number; type?: number; measurePath?(p: { x: number; y: number }[]): { distance: number } }; tokens?: { placeables: TokenObj[]; controlled: TokenObj[] }; interface?: { addChild(c: unknown): unknown } }
const cv = (): CanvasLike => (globalThis as unknown as { canvas: CanvasLike }).canvas;
const GOLD = 0xd5b681, SHARED = 0x7fc8ff;
const shapes = new Map<string, Gfx>();   // "hover" ou "share:<tokenId>:<itemId>"

/** Casas da grade quadrada atingidas (figura do livro, a partir de cada casa que o token ocupa); null se a grade não é quadrada. Cone/linha apontam para o alvo marcado (senão, para cima). */
function gridCells(token: TokenObj, area: PreviewArea): Set<string> | null {
  const c = cv(), g = c.grid; if (!g || g.type !== (globalThis as unknown as { CONST: { GRID_TYPES: { SQUARE: number } } }).CONST.GRID_TYPES.SQUARE) return null;
  const d = token.document, w = Math.max(1, Math.round(d.width ?? 1)), h = Math.max(1, Math.round(d.height ?? 1)), c0 = Math.floor(((d.x ?? token.center.x - g.size / 2) + 1) / g.size), r0 = Math.floor(((d.y ?? token.center.y - g.size / 2) + 1) / g.size);
  const origins = Array.from({ length: w * h }, (_, k) => ({ col: c0 + (k % w), row: r0 + Math.floor(k / w) }));
  const tg = [...((globalThis as unknown as { game: { user: { targets: Set<{ center: { x: number; y: number } }> } } }).game.user.targets)][0];
  const dir = tg ? snapDirection(tg.center.x - token.center.x, tg.center.y - token.center.y) : { dx: 0, dy: -1 };
  return previewSquares(area, origins, g.distance, dir);
}
function draw(key: string, token: TokenObj, area: PreviewArea, color: number, shared: boolean): void {
  const c = cv(); if (!c.ready || !c.grid || !c.interface) return;
  const px = radiusPixels(area.meters, c.grid.distance, c.grid.size); if (px <= 0) return;
  let g = shapes.get(key);
  if (!g) { const P = (globalThis as unknown as { PIXI: { Graphics: new () => Gfx } }).PIXI; g = new P.Graphics(); c.interface.addChild(g); shapes.set(key, g); }
  const fillA = shared ? 0.16 : 0.12, w = shared ? 3 : 2, v7 = typeof g.drawCircle === "function" && typeof g.beginFill === "function"; g.clear();
  // Foundry 14.371 traz PIXI 7 (beginFill/drawRect); versões com PIXI 8 usam rect/fill/stroke — vale o que existir
  const cells = gridCells(token, area), S = c.grid.size;
  if (cells) {   // grade quadrada: as casas da figura do livro (emanação = «círculo» de casas), com contorno só na borda de fora
    const at = (i: number, j: number): boolean => cells.has(i + "," + j), edges: [number, number, number, number][] = [];
    for (const k of cells) { const [i, j] = k.split(",").map(Number) as [number, number], x = i * S - token.center.x, y = j * S - token.center.y;
      if (v7) { g.beginFill!(color, fillA); g.drawRect!(x, y, S, S); g.endFill!(); } else g.rect?.(x, y, S, S).fill?.({ color, alpha: fillA });
      if (!at(i, j - 1)) edges.push([x, y, x + S, y]); if (!at(i, j + 1)) edges.push([x, y + S, x + S, y + S]); if (!at(i - 1, j)) edges.push([x, y, x, y + S]); if (!at(i + 1, j)) edges.push([x + S, y, x + S, y + S]); }
    if (v7) g.lineStyle!(w, color, 0.85);
    for (const [x1, y1, x2, y2] of edges) { g.moveTo?.(x1, y1); g.lineTo?.(x2, y2); }
    if (!v7) g.stroke?.({ width: w, color, alpha: 0.85 });
  } else if (v7) { g.lineStyle!(w, color, 0.85); g.beginFill!(color, fillA); g.drawCircle!(0, 0, px); g.endFill!(); }
  else if (typeof g.circle === "function") g.circle(0, 0, px).fill!({ color, alpha: fillA }).stroke!({ width: w, color, alpha: 0.85 });
  g.position.set(token.center.x, token.center.y);
}
const drop = (key: string): void => { const g = shapes.get(key); if (!g) return; try { g.destroy(); } catch { /* já destruído com a cena */ } shapes.delete(key); };

/** Token do ator na cena: o selecionado, senão o primeiro. */
export function tokenOfActor(actorId: string): TokenObj | null {
  const c = cv(); const mine = (c.tokens?.placeables ?? []).filter(t => t.actor?.id === actorId);
  return mine.find(t => c.tokens?.controlled.includes(t)) ?? mine[0] ?? null;
}
export function showHover(actorId: string, spec: string): void { const t = tokenOfActor(actorId), a = parseAreaSpec(spec); if (t && a) draw("hover", t, a, GOLD, false); }
export function hideHover(): void { drop("hover"); }
export const sharedOn = (actorId: string, itemId: string): boolean => { const t = tokenOfActor(actorId); return !!t && !!parseAreaSpec((t.document.getFlag(NS, "auraShow") as Record<string, unknown> | undefined)?.[itemId]); };
/** Liga/desliga a marca fixa desta aura para todos. */
export async function toggleShared(actorId: string, itemId: string, spec: string): Promise<void> {
  const t = tokenOfActor(actorId); if (!t) { ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Aura.NoToken")); return; }
  const on = sharedOn(actorId, itemId);
  await t.document.update(on ? { [`flags.${NS}.auraShow.-=${itemId}`]: null } : { [`flags.${NS}.auraShow.${itemId}`]: spec });
}
/** Redesenha todas as marcas fixas a partir das flags (chamado ao mudar/mover/entrar na cena). */
export function syncShared(): void {
  const c = cv(), live = new Set<string>();
  if (c.ready) for (const t of c.tokens?.placeables ?? []) {
    const flag = t.document.getFlag(NS, "auraShow") as Record<string, unknown> | undefined; if (!flag || t.visible === false) continue;
    for (const [itemId, r] of Object.entries(flag)) { const a = parseAreaSpec(r); if (!a) continue; const key = `share:${t.id}:${itemId}`; live.add(key); draw(key, t, a, SHARED, true); }
  }
  for (const k of [...shapes.keys()]) if (k.startsWith("share:") && !live.has(k)) drop(k);
}
export function activateAuraPreview(): void {
  for (const h of ["refreshToken", "updateToken", "createToken", "deleteToken", "canvasReady", "sightRefresh"]) Hooks.on(h, (() => syncShared()) as never);
  Hooks.on("canvasTearDown", (() => { for (const k of [...shapes.keys()]) drop(k); }) as never);
}

/**
 * 0.79.0 — Figura da área de uma magia para a ficha (só desenho: nenhum número novo, nenhuma regra).
 * Usa os mesmos quadrados que «Posicionar área» (engine/area/squares.ts, figura do livro, 1 quadrado = 1,5 m) e devolve um SVG pronto.
 * Puro: sem Foundry. Só números do sistema entram no SVG (nada de texto livre), então o resultado é seguro para inserir na ficha.
 */
import { areaSquares, toSquares, type AreaShape, type Sq } from "../area/squares.js";

const DRAWABLE: readonly string[] = ["burst", "emanation", "spread", "cone", "line"];
export const isDrawableShape = (shape: string): shape is AreaShape => DRAWABLE.includes(shape);

/** SVG da área (ou "" se a forma não tem figura: nenhuma, espalhada, outra). Origem = ponto; quadrados afetados = preenchidos. */
export function areaFigureSvg(shape: string, meters: number): string {
  if (!isDrawableShape(shape)) return "";
  const n = toSquares(meters); if (!Number.isFinite(n) || n <= 0 || n > 60) return "";
  const straight = shape === "cone" || shape === "line";
  // cone/linha saem de baixo para cima; as outras formas ficam centradas na origem
  const origin: Sq = { col: 0, row: 0 };
  const set = areaSquares(shape, meters, origin, straight ? { dx: 0, dy: -1 } : { dx: 1, dy: 0 });
  const cells = [...set].map(k => { const [c, r] = k.split(",").map(Number) as [number, number]; return { c, r }; });
  const ext = [...cells, { c: 0, r: 0 }];   // a origem sempre cabe na figura (e aparece como ponto)
  const minC = Math.min(...ext.map(x => x.c)), maxC = Math.max(...ext.map(x => x.c)), minR = Math.min(...ext.map(x => x.r)), maxR = Math.max(...ext.map(x => x.r));
  const cols = maxC - minC + 1, rows = maxR - minR + 1, pad = 1;   // 1 quadrado de folga em volta
  const total = Math.max(cols, rows) + pad * 2, cell = Math.min(22, 200 / total);
  const w = (cols + pad * 2) * cell, h = (rows + pad * 2) * cell, f = (v: number): string => String(Math.round(v * 100) / 100);
  const grid = [
    ...Array.from({ length: cols + pad * 2 + 1 }, (_, i) => `<line x1="${f(i * cell)}" y1="0" x2="${f(i * cell)}" y2="${f(h)}"/>`),
    ...Array.from({ length: rows + pad * 2 + 1 }, (_, i) => `<line x1="0" y1="${f(i * cell)}" x2="${f(w)}" y2="${f(i * cell)}"/>`)];
  const rects = cells.map(x => `<rect x="${f((x.c - minC + pad) * cell)}" y="${f((x.r - minR + pad) * cell)}" width="${f(cell)}" height="${f(cell)}"/>`);
  const ox = (0 - minC + pad + 0.5) * cell, oy = (0 - minR + pad + 0.5) * cell;
  return `<svg class="concept-area-svg" viewBox="0 0 ${f(w)} ${f(h)}" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g class="g">${grid.join("")}</g><g class="a">${rects.join("")}</g><circle class="o" cx="${f(ox)}" cy="${f(oy)}" r="${f(Math.max(2.5, cell * 0.28))}"/></svg>`;
}

/**
 * AUT-7 (ADR-062) — quadrados afetados por uma área de magia, pela figura do livro (R95 p.384–385). Puro, sem Foundry.
 * Grade quadrada de 1,5 m (1 quadrado = 1,5 m). Coordenadas = (coluna, linha) inteiras; linha cresce para baixo.
 *  • Explosão/emanação/dispersão: quadrado entra se tocar o círculo de raio `m/1,5` quadrados centrado no centro do quadrado de origem
 *    (confere com a figura: 6 m = larguras 5-7-9-9-9-9-9-7-5, 69 quadrados).
 *  • Cone (figura): em linha reta, a faixa de cada distância k (1..L) tem meia-largura ⌊k/2⌋; na diagonal, o quadrante dx,dy ≥ 1 com dx+dy ≤ L+1. O cone nunca inclui o quadrado de origem.
 *  • Linha: os quadrados atravessados pelo segmento do centro da origem até L quadrados na direção escolhida (largura de 1 quadrado).
 * Das quatro formas de cone da figura, usamos as duas simétricas (reta e diagonal); as outras são variações de posicionamento e o Mestre pode ajustar os alvos à mão.
 */
export const SQUARE_METERS = 1.5;
export interface Sq { readonly col: number; readonly row: number }
export type AreaShape = "burst" | "emanation" | "spread" | "cone" | "line";
export const toSquares = (meters: number): number => Math.round(meters / SQUARE_METERS);
const key = (c: number, r: number): string => `${c},${r}`;
export const sqKey = (s: Sq): string => key(s.col, s.row);

/** Direção em 8 sentidos (dx,dy ∈ {-1,0,1}) mais próxima do vetor origem→ponto (em quadrados, qualquer unidade). */
export function snapDirection(dx: number, dy: number): { dx: number; dy: number } {
  if (dx === 0 && dy === 0) return { dx: 1, dy: 0 };
  const a = Math.atan2(dy, dx), step = Math.round(a / (Math.PI / 4)), k = ((step % 8) + 8) % 8;
  return [{ dx: 1, dy: 0 }, { dx: 1, dy: 1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 1 }, { dx: -1, dy: 0 }, { dx: -1, dy: -1 }, { dx: 0, dy: -1 }, { dx: 1, dy: -1 }][k]!;
}
function burst(o: Sq, r: number): Set<string> {
  const out = new Set<string>(), R = Math.ceil(r) + 1;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    // distância do centro de origem ao ponto mais próximo do quadrado (dx,dy)
    const nx = Math.max(Math.abs(dx) - 0.5, 0), ny = Math.max(Math.abs(dy) - 0.5, 0);
    if (nx * nx + ny * ny < r * r - 1e-9 || (nx === 0 && ny === 0) || Math.abs(nx * nx + ny * ny - r * r) < 1e-9) out.add(key(o.col + dx, o.row + dy));
  }
  return out;
}
function cone(o: Sq, L: number, d: { dx: number; dy: number }): Set<string> {
  const out = new Set<string>();
  if (d.dx !== 0 && d.dy !== 0) {                              // diagonal: quadrante
    for (let a = 1; a <= L; a++) for (let b = 1; a + b <= L + 1; b++) out.add(key(o.col + a * d.dx, o.row + b * d.dy));
    return out;
  }
  for (let k = 1; k <= L; k++) for (let w = -Math.floor(k / 2); w <= Math.floor(k / 2); w++)   // reta: eixo ao longo de d, largura no eixo perpendicular
    out.add(key(o.col + (d.dx !== 0 ? k * d.dx : w), o.row + (d.dy !== 0 ? k * d.dy : w)));
  return out;
}
function line(o: Sq, L: number, d: { dx: number; dy: number }): Set<string> {
  const out = new Set<string>();   // 8 direções: um quadrado por passo (diagonal passa pelos cantos)
  for (let k = 1; k <= L; k++) out.add(key(o.col + k * d.dx, o.row + k * d.dy));
  return out;
}
/** Obstáculos (paredes/portas). Ambos são opcionais; sem eles a área é a figura pura do livro. */
export interface Obstacles {
  /** Linha de efeito entre dois quadrados (sem barreira sólida no caminho). */
  readonly clear?: (from: Sq, to: Sq) => boolean;
  /** Passagem entre dois quadrados vizinhos (sem barreira na borda). Usada só pela dispersão, que contorna. */
  readonly passable?: (from: Sq, to: Sq) => boolean;
}
const parse = (k: string): Sq => { const [c, r] = k.split(",").map(Number) as [number, number]; return { col: c, row: r }; };
/**
 * Quadrados afetados (livro p.384–385). `dir` só importa para cone e linha. A origem entra em explosão/emanação/dispersão (não no cone/linha).
 *  • explosão/emanação: a figura, mas só o que tem linha de efeito desde a origem ("o efeito não faz curvas");
 *  • dispersão: faz curvas — preenche a figura por vizinhança a partir da origem, sem atravessar barreiras;
 *  • cone/linha: nunca contornam obstáculos (linha de efeito desde a origem).
 */
export function areaSquares(shape: AreaShape, meters: number, origin: Sq, dir: { dx: number; dy: number } = { dx: 1, dy: 0 }, obstacles: Obstacles = {}): Set<string> {
  const n = toSquares(meters); if (n <= 0) return new Set();
  const base = shape === "cone" ? cone(origin, n, dir) : shape === "line" ? line(origin, n, dir) : burst(origin, n);
  const clear = obstacles.clear, passable = obstacles.passable, o = sqKey(origin);
  if (shape === "spread") {
    if (!passable) return base;
    const seen = new Set<string>([o]), queue: Sq[] = [origin];
    for (let i = 0; i < queue.length; i++) {
      const cur = queue[i]!;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const next = { col: cur.col + dx, row: cur.row + dy }, k = sqKey(next);
        if (seen.has(k) || !base.has(k) || !passable(cur, next)) continue;
        // diagonal só passa se os dois cantos vizinhos também passam (não atravessa quina de parede)
        if (dx && dy && !(passable(cur, { col: cur.col + dx, row: cur.row }) && passable(cur, { col: cur.col, row: cur.row + dy }))) continue;
        seen.add(k); queue.push(next);
      }
    }
    return seen;
  }
  if (!clear) return base;
  const out = new Set<string>();
  for (const k of base) if (k === o || clear(origin, parse(k))) out.add(k);
  return out;
}
/** Retângulos (col,row,largura,altura em quadrados) que cobrem exatamente o conjunto: corridas por linha, unidas na vertical quando iguais. */
export function toRectangles(squares: ReadonlySet<string>): { col: number; row: number; w: number; h: number }[] {
  const rows = new Map<number, number[]>();
  for (const k of squares) { const s = parse(k); (rows.get(s.row) ?? rows.set(s.row, []).get(s.row)!).push(s.col); }
  const runs: { col: number; row: number; w: number; h: number }[] = [];
  for (const [row, cols] of [...rows.entries()].sort((a, b) => a[0] - b[0])) {
    cols.sort((a, b) => a - b); let start = cols[0]!, prev = start;
    for (let i = 1; i <= cols.length; i++) { const c = cols[i]; if (c === prev + 1) { prev = c; continue; } runs.push({ col: start, row, w: prev - start + 1, h: 1 }); if (c !== undefined) { start = c; prev = c; } }
  }
  const out: typeof runs = [];
  for (const r of runs) { const up = out.find(o => o.col === r.col && o.w === r.w && o.row + o.h === r.row); if (up) up.h++; else out.push({ ...r }); }
  return out;
}
/** Quadrados ocupados por um token (canto superior esquerdo + largura/altura em quadrados, mínimo 1). */
export function footprint(col: number, row: number, w: number, h: number): Sq[] {
  const out: Sq[] = []; for (let r = 0; r < Math.max(1, Math.ceil(h)); r++) for (let c = 0; c < Math.max(1, Math.ceil(w)); c++) out.push({ col: col + c, row: row + r }); return out;
}
/** Criatura é afetada se QUALQUER quadrado dela está na área (livro: "afeta tudo o que estiver em sua área"). */
export const touches = (area: ReadonlySet<string>, feet: readonly Sq[]): boolean => feet.some(s => area.has(sqKey(s)));
/** Altura: a distância vertical em metros não pode passar do alcance da área (explosão/cone consideram "para cima também"). */
export const withinHeight = (areaMeters: number, deltaElevationMeters: number): boolean => Math.abs(deltaElevationMeters) <= areaMeters + 1e-9;

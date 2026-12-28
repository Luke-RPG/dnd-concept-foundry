/**
 * Halo de efeitos (ADR-095): geometria pura, sem Foundry — círculo/elipse em volta do token e posição de cada ícone.
 * A ideia e as fórmulas vêm do módulo «PF2e Effects Halo» de 7H3LaughingMan (licença MIT, ver docs/LICENCAS-DE-TERCEIROS.md),
 * que por sua vez copiou o arranjo do «PF2e Dorako UX». Aqui o código é reescrito e nativo do sistema Concept.
 */
export type Point = { x: number; y: number };

/** Forma em volta do token: círculo (raio) ou elipse (meia-largura e meia-altura). */
export interface Shape {
  readonly circumference: number;
  expand(by: number): Shape;
  /** Ponto `i` de `n` igualmente espaçados, a partir do topo e girando no sentido horário, relativo ao centro. */
  getPoint(i: number, n: number): Point;
}

const angle = (i: number, n: number): number => -(i / n) * 2 * Math.PI - (0.5 + (1 / n) * Math.PI) * Math.PI;

export class Circle implements Shape {
  readonly radius: number;
  constructor(radius = 0) { this.radius = Math.abs(radius); }
  get circumference(): number { return 2 * Math.PI * this.radius; }
  expand(by: number): Circle { return new Circle(this.radius + by); }
  getPoint(i: number, n: number): Point { const a = angle(i, n); return { x: this.radius * Math.cos(a), y: this.radius * Math.sin(a) }; }
}

export class Ellipse implements Shape {
  readonly halfWidth: number;
  readonly halfHeight: number;
  constructor(halfWidth = 0, halfHeight = 0) { this.halfWidth = Math.abs(halfWidth); this.halfHeight = Math.abs(halfHeight); }
  /** Aproximação de Ramanujan; 0 se não for um número finito. */
  get circumference(): number {
    const [a, b] = this.halfWidth < this.halfHeight ? [this.halfHeight, this.halfWidth] : [this.halfWidth, this.halfHeight];
    const h = Math.pow(a - b, 2) / Math.pow(a + b, 2), c = Math.PI * (a + b) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h)));
    return Number.isFinite(c) ? c : 0;
  }
  expand(by: number): Ellipse { return new Ellipse(this.halfWidth + by, this.halfHeight + by); }
  getPoint(i: number, n: number): Point { const a = angle(i, n); return { x: this.halfWidth * Math.cos(a), y: this.halfHeight * Math.sin(a) }; }
}

export type HaloOptions = {
  /** Raio de cada ícone, em pixels da cena. */
  iconRadius: number;
  /** Espaço entre ícones da mesma fileira, como fração do raio do ícone. */
  effectSpacing: number;
  /** Espaço entre fileiras, como fração do raio do ícone. */
  rowSpacing: number;
};

/** Quantos ícones cabem na fileira `row` (1 = a mais próxima do token) e a forma dessa fileira. Sempre cabe ao menos 1. */
export function haloRow(token: Shape, o: HaloOptions, row: number): { ring: Shape; max: number } {
  const slot = new Circle(o.iconRadius).expand(o.iconRadius * o.effectSpacing);
  const ring = token.expand((3 - 2 * row) * o.iconRadius + - row * (o.iconRadius * o.rowSpacing));
  const max = Math.floor(ring.circumference / (slot.radius * 2));
  return { ring, max: max > 0 ? max : 1 };
}

/** Posição (relativa ao centro do token) de `count` ícones: preenche a fileira de dentro e passa para a de fora quando enche. */
export function haloPositions(count: number, token: Shape, o: HaloOptions): Point[] {
  const out: Point[] = [];
  let index = 0, row = 1, cur = haloRow(token, o, row);
  for (let k = 0; k < Math.max(0, Math.floor(count)); k++) {
    if (index >= cur.max) { index -= cur.max; row++; cur = haloRow(token, o, row); }
    out.push(cur.ring.getPoint(index, cur.max)); index++;
  }
  return out;
}

/** Forma do halo para um token: raio base = metade do tamanho em casas, menos 2 «unidades» de borda (grade/20), vezes os multiplicadores. */
export function tokenShape(o: { grid: number; width: number; height: number; global: number; applyGlobal: boolean; own: number; scaleX?: number; scaleY?: number }): Shape {
  const edge = o.grid / 20;
  let rx = o.grid * o.width / 2 - 2 * edge, ry = o.grid * o.height / 2 - 2 * edge;
  if (o.applyGlobal) { rx *= o.global; ry *= o.global; }
  rx *= o.own; ry *= o.own;
  if (o.scaleX !== undefined) rx *= Math.abs(o.scaleX);
  if (o.scaleY !== undefined) ry *= Math.abs(o.scaleY);
  return Math.abs(rx - ry) < 1e-6 ? new Circle(rx) : new Ellipse(rx, ry);
}

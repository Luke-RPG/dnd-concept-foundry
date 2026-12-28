import test from "node:test"; import assert from "node:assert/strict";
import { Circle, Ellipse, haloRow, haloPositions, tokenShape } from "../.local-tests/compiled/foundry/halo-geometry.js";

const O = { iconRadius: 5, effectSpacing: 0.1, rowSpacing: 0.1 };
const dist = p => Math.hypot(p.x, p.y);

test("halo: círculo e elipse têm circunferência certa e viram a mesma coisa quando iguais", () => {
  assert.ok(Math.abs(new Circle(10).circumference - 2 * Math.PI * 10) < 1e-9);
  assert.ok(Math.abs(new Ellipse(10, 10).circumference - 2 * Math.PI * 10) < 1e-6);
  assert.equal(new Ellipse(0, 0).circumference, 0);
  assert.equal(new Circle(-4).radius, 4, "raio negativo vira positivo");
  assert.ok(new Ellipse(20, 10).circumference > new Circle(10).circumference);
});

test("halo: cada ícone fica na fileira, à distância do raio, e nunca cabe menos de 1 por fileira", () => {
  const token = new Circle(45), ps = haloPositions(6, token, O), ring = haloRow(token, O, 1).ring;
  assert.equal(ps.length, 6);
  for (const p of ps) assert.ok(Math.abs(dist(p) - ring.radius) < 1e-9);
  for (let row = 1; row <= 12; row++) for (const t of [new Circle(0), new Ellipse(0, 0), new Circle(3)]) assert.ok(haloRow(t, O, row).max >= 1, "cabe ao menos 1 por fileira");
});

test("halo: quando a fileira enche, a seguinte começa; fileiras seguintes ficam mais para dentro com folga", () => {
  const token = new Circle(45), r1 = haloRow(token, O, 1), r2 = haloRow(token, O, 2), r3 = haloRow(token, O, 3);
  assert.ok(r1.ring.radius > r2.ring.radius && r2.ring.radius > r3.ring.radius);
  assert.ok(Math.abs((r1.ring.radius - r2.ring.radius) - (2 * O.iconRadius + O.iconRadius * O.rowSpacing)) < 1e-9, "uma fileira = diâmetro do ícone + espaço");
  const ps = haloPositions(r1.max + 2, token, O);
  assert.equal(ps.length, r1.max + 2);
  assert.ok(ps.slice(0, r1.max).every(p => Math.abs(dist(p) - r1.ring.radius) < 1e-9));
  assert.ok(ps.slice(r1.max).every(p => Math.abs(dist(p) - r2.ring.radius) < 1e-9));
});

test("halo: ícones da mesma fileira não se sobrepõem", () => {
  const token = new Circle(45), n = haloRow(token, O, 1).max, ps = haloPositions(n, token, O);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y) >= 2 * O.iconRadius - 1e-6);
});

test("halo: zero, negativo e fração de ícones não quebram", () => {
  for (const c of [0, -3, 0.4, NaN]) assert.deepEqual(haloPositions(c, new Circle(40), O), []);
});

test("halo: forma do token — tamanho em casas, raio geral/do ator, elipse quando largura ≠ altura", () => {
  const base = { grid: 100, width: 1, height: 1, global: 1, applyGlobal: true, own: 1 };
  const one = tokenShape(base);
  assert.ok(one instanceof Circle && Math.abs(one.radius - (50 - 10)) < 1e-9);
  assert.ok(Math.abs(tokenShape({ ...base, width: 2, height: 2 }).radius - 90) < 1e-9);
  assert.ok(Math.abs(tokenShape({ ...base, global: 1.5 }).radius - 60) < 1e-9);
  assert.ok(Math.abs(tokenShape({ ...base, global: 1.5, applyGlobal: false }).radius - 40) < 1e-9, "sem o raio geral");
  assert.ok(Math.abs(tokenShape({ ...base, own: 0.5 }).radius - 20) < 1e-9);
  const el = tokenShape({ ...base, width: 2, height: 1 });
  assert.ok(el instanceof Ellipse && el.halfWidth > el.halfHeight);
});

import test from "node:test"; import assert from "node:assert/strict";
import { isFlanking, leftThreat, reachCells, inReach } from "../.local-tests/compiled/engine/combat/opportunity.js";
const b = (x, y, w = 1, h = 1) => ({ x, y, w, h });
test("flanquear: lados opostos e cantos opostos", () => {
  assert.equal(isFlanking(b(-1, 0), b(1, 0), b(0, 0)), true);
  assert.equal(isFlanking(b(-1, -1), b(1, 1), b(0, 0)), true);
  assert.equal(isFlanking(b(0, -1), b(0, 1), b(0, 0)), true);
  assert.equal(isFlanking(b(-1, 0), b(1, 1), b(0, 0)), true);   // lado e canto oposto
});
test("flanquear: mesmo lado, longe ou sobrepostos não valem", () => {
  assert.equal(isFlanking(b(-1, 0), b(0, 1), b(0, 0)), false);
  assert.equal(isFlanking(b(-1, 0), b(-1, 1), b(0, 0)), false);
  assert.equal(isFlanking(b(-2, 0), b(1, 0), b(0, 0)), false);
  assert.equal(isFlanking(b(-1, 0), b(-1, 0), b(0, 0)), false);
});
test("flanquear alvo grande (2x2)", () => {
  assert.equal(isFlanking(b(-1, 0), b(2, 0), b(0, 0, 2, 2)), true);
  assert.equal(isFlanking(b(-1, 0), b(2, 1), b(0, 0, 2, 2)), true);
  assert.equal(isFlanking(b(-1, 0), b(0, 2), b(0, 0, 2, 2)), false);
});
test("sair da ameaça", () => {
  assert.equal(leftThreat(b(1, 0), b(3, 0), b(0, 0)), true);
  assert.equal(leftThreat(b(1, 0), b(1, 1), b(0, 0)), false);   // continua encostado
  assert.equal(leftThreat(b(3, 0), b(5, 0), b(0, 0)), false);   // já estava fora
  assert.equal(leftThreat(b(2, 0), b(4, 0), b(0, 0), 2), true); // alcance de 3 m
});
test("alcance a partir do texto", () => {
  assert.equal(reachCells([""]), 1); assert.equal(reachCells(["3 m"]), 2); assert.equal(reachCells(["4,5 m", "1,5 m"]), 3); assert.equal(reachCells(["12 m"]), 1);
  assert.equal(inReach(b(2, 0), b(0, 0), 2), true);
});

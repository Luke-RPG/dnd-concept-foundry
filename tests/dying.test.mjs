import test from "node:test"; import assert from "node:assert/strict";
import { deathStep, deathLimit, isDying, keepsAfterFall } from "../.local-tests/compiled/engine/combat/dying.js";
test("teste de morte", () => {
  assert.deepEqual(deathStep(-1, 20, 18), { outcome: "stanched", hpAfter: -1 });
  assert.deepEqual(deathStep(-1, 20, 17), { outcome: "bled", hpAfter: -2 });
  assert.deepEqual(deathStep(-1, 20, 1), { outcome: "bled", hpAfter: -2 });
  assert.equal(deathStep(-28, 20, 5).outcome, "bled"); assert.equal(deathStep(-29, 20, 5).outcome, "dead");
  assert.equal(deathStep(-5, 20, 3, true).outcome, "stable"); assert.equal(deathStep(0, 20, 3).outcome, "stable");
});
test("limite e estado", () => { assert.equal(deathLimit(20), -30); assert.equal(isDying(-1), true); assert.equal(isDying(0), false); assert.equal(isDying(null), false); });
test("o que sobrevive à queda", () => {
  const conds = new Set(["Cego"]); assert.equal(keepsAfterFall({ id: "a", spell: "Cego" }, conds), true); assert.equal(keepsAfterFall({ id: "hazard-x", spell: "Veneno" }, conds), true); assert.equal(keepsAfterFall({ id: "b", spell: "Bênção" }, conds), false);
});

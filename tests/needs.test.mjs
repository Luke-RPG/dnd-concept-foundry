import test from "node:test"; import assert from "node:assert/strict";
import { EMPTY_NEEDS, dueNeeds, onTimeAdvance, ate, slept, startAdventure, nextDue, HOUR } from "../.local-tests/compiled/engine/needs/needs.js";
test("fome/sede: aviso a cada 4 h com CD crescente", () => {
  const s = ate(EMPTY_NEEDS, 0);
  assert.equal(dueNeeds(s, 4 * HOUR - 1).length, 0);
  assert.deepEqual(dueNeeds(s, 4 * HOUR).map(d => [d.kind, d.cd]), [["eat", 15]]);
  assert.deepEqual(dueNeeds(s, 12 * HOUR).map(d => d.cd), [15, 16, 17]);
});
test("sem contadores ligados nada vence", () => { assert.equal(dueNeeds(EMPTY_NEEDS, 10 ** 9).length, 0); });
test("relógio natural ou pulos de até 1 h avisam um a um; pulo grande vira resumo e avança os contadores", () => {
  const s = ate(EMPTY_NEEDS, 0);
  const a = onTimeAdvance(s, 4 * HOUR - 60, 4 * HOUR + 1); assert.equal(a.mode, "each"); assert.equal(a.due.length, 1); assert.equal(a.next.eatFired, 1);
  assert.equal(onTimeAdvance(a.next, 4 * HOUR + 1, 4 * HOUR + 600).mode, "none");
  const big = onTimeAdvance(s, 0, 30 * 24 * HOUR); assert.equal(big.mode, "summary"); assert.ok(big.due.length > 100 || big.due.length > 10);
  assert.equal(dueNeeds(big.next, 30 * 24 * HOUR).length, 0);
});
test("sono: primeiro teste em 24 h; dormir reinicia", () => {
  let s = slept(EMPTY_NEEDS, 0);
  assert.deepEqual(dueNeeds(s, 24 * HOUR).map(d => [d.kind, d.cd]), [["sleep", 15]]);
  s = slept(s, 20 * HOUR); assert.equal(dueNeeds(s, 24 * HOUR).length, 0);
});
test("aventura: 10, 24, 39, 57 e 79 h acumuladas, sem teste; dormir não conta", () => {
  let s = startAdventure(EMPTY_NEEDS, 0);
  assert.equal(dueNeeds(s, 10 * HOUR - 1).length, 0);
  assert.deepEqual(dueNeeds(s, 10 * HOUR).map(d => [d.kind, d.index, d.cd]), [["adventure", 1, null]]);
  assert.equal(dueNeeds(s, 100 * HOUR).length, 5);
  s = slept(s, 8 * HOUR); assert.equal(dueNeeds(s, 10 * HOUR).length, 0); assert.equal(dueNeeds(s, 16 * HOUR).length, 1);
  assert.equal(nextDue(s).adventure, 16 * HOUR);
});

import test from "node:test"; import assert from "node:assert/strict";
import { planStance, expiringAtTurnStart } from "../.local-tests/compiled/engine/combat/stances.js";
import { attackEffects } from "../.local-tests/compiled/engine/conditions/condition-rules.js";
test("posturas: ligar tira as que não combinam e acerta as situações", () => {
  let p = planStance("defesa-total", [], []); assert.deepEqual(p.turnOn.map(s => s.id), ["defesa-total"]); assert.deepEqual(p.situations, ["defesa-total"]);
  p = planStance("defensiva", ["Defesa Total"], ["defesa-total"]); assert.deepEqual(p.turnOff.map(s => s.id), ["defesa-total"]); assert.deepEqual(p.situations, ["defensiva"]);
  p = planStance("ofensiva", [], []); assert.deepEqual(p.situations, []);
  p = planStance("ofensiva", ["Lutar na Ofensiva"], []); assert.deepEqual(p.turnOff.map(s => s.id), ["ofensiva"]);
});
test("Defesa Total acaba no início do turno; as outras não", () => {
  assert.deepEqual(expiringAtTurnStart(["Defesa Total", "Lutar na Defensiva"]).map(s => s.id), ["defesa-total"]);
});
test("cobertura total: impossível acertar", () => {
  assert.ok(attackEffects([], ["Cobertura Total"], false).defenseDelta >= 1000);
  assert.equal(attackEffects([], ["Cobertura Leve"], false).defenseDelta, 0);
});

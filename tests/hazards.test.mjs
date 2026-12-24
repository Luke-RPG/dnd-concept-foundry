import test from "node:test"; import assert from "node:assert/strict";
import { hoursOf, specOf, stageDc, abilityHits, abilityLines, sequelaHours, newInstance, afterTest, canUseMedicine, countMedicine, medicine, HOUR } from "../.local-tests/compiled/engine/hazards/hazards.js";
const spider = specOf("Veneno de Aranha", { hazardType: "poison", delivery: "wound", saveDc: 16, duration: "3h", effect: "1d2 de dano de Força", sequela: "permanente", cost: "50 PO" });
test("durações e especificação", () => {
  assert.equal(hoursOf("3h"), 3); assert.equal(hoursOf("6 horas"), 6); assert.equal(hoursOf("1 dia"), 24); assert.equal(hoursOf("30 min"), 0.5); assert.equal(hoursOf("instantâneo"), null);
  assert.equal(spider.baseDc, 16); assert.equal(spider.hours, 3); assert.equal(spider.stepHours, 1); assert.equal(specOf("Lepra",{hazardType:"disease",saveDc:22,duration:"240h"}).stepHours, 1); assert.equal(specOf("x", { hazardType: "", saveDc: 10 }), null); assert.equal(specOf("x", { hazardType: "poison", saveDc: null }), null);
});
test("CD sobe +2 por teste", () => { assert.deepEqual([0, 1, 2].map(n => stageDc(16, n)), [16, 18, 20]); });
test("dano de atributo no texto", () => {
  assert.deepEqual(abilityHits("1d2 de dano de Força"), [{ ability: "for", dice: "1d2", flat: 0 }]);
  assert.deepEqual(abilityHits("1 de dano de Destreza"), [{ ability: "des", dice: null, flat: 1 }]);
  assert.equal(abilityHits("Fica paralisado por 1d4 rodadas").length, 0);
  assert.equal(abilityLines({ for: 3, des: 0, con: 1 }), "atributo:for -3 sem-tipo\natributo:con -1 sem-tipo");
  assert.equal(sequelaHours("permanente"), null); assert.equal(sequelaHours("2 dias"), 48);
});
test("estágios: passou acaba; falhou continua até o fim da duração", () => {
  let i = newInstance("a", spider, 0);
  let r = afterTest(i, false, { for: 1 }, 0); assert.equal(r.dc, 16); assert.equal(r.ended, false); assert.equal(r.next.stage, 1); assert.equal(r.next.nextAt, HOUR); assert.equal(r.next.totals.for, 1);
  r = afterTest(r.next, false, { for: 2 }, HOUR); assert.equal(r.dc, 18); assert.equal(r.next.stage, 2); assert.equal(r.next.totals.for, 3);
  r = afterTest(r.next, false, {}, 2 * HOUR); assert.equal(r.dc, 20); assert.equal(r.ended, true);
  r = afterTest(newInstance("b", spider, 0), true, {}, 0); assert.equal(r.ended, true); assert.equal(r.success, true);
});
test("Medicina: 2 por dia, -4 no próprio", () => {
  assert.equal(canUseMedicine(null, 0), true); const a = countMedicine(null, 100); assert.equal(canUseMedicine(a, 200), true); const b = countMedicine(a, 300); assert.equal(canUseMedicine(b, 400), false); assert.equal(canUseMedicine(b, 25 * HOUR), true);
  const inst = { ...newInstance("c", spider, 0), stage: 1 }; assert.deepEqual(medicine(inst, true), { dc: 18, mod: -4 }); assert.deepEqual(medicine(inst, false), { dc: 18, mod: 0 });
});

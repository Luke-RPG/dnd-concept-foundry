import test from 'node:test';
import assert from 'node:assert/strict';
import { vitalsOf, vitalsPlan, exhaustionLevel } from '../.local-tests/compiled/engine/combat/vitals.js';
import { derivedEffects } from '../.local-tests/compiled/engine/conditions/condition-rules.js';
import { conditionOf } from '../.local-tests/compiled/engine/items/automation.js';
const v = (hp, hpMax, stamina = 10, staminaMax = 20) => vitalsOf({ hp, hpMax, stamina, staminaMax });
test('ferimentos: 50%, 30% e 10% dos PV (arredonda para baixo)', () => {
  assert.equal(v(51, 100).wound, null); assert.equal(v(50, 100).wound, 'Machucado'); assert.equal(v(31, 100).wound, 'Machucado');
  assert.equal(v(30, 100).wound, 'Ferido'); assert.equal(v(11, 100).wound, 'Ferido'); assert.equal(v(10, 100).wound, 'Ferido Gravemente');
  assert.equal(v(-3, 100).wound, 'Ferido Gravemente'); assert.equal(v(24, 49).wound, 'Machucado'); assert.equal(v(25, 49).wound, null);
  assert.equal(v(5, 0).wound, null); assert.equal(v(null, 100).wound, null);
});
test('estamina: metade e zero', () => {
  assert.equal(v(100, 100, 11, 22).staminaHalf, true); assert.equal(v(100, 100, 12, 23).staminaHalf, false); assert.equal(v(100, 100, 11, 23).staminaHalf, true);
  assert.equal(v(100, 100, 0, 20).staminaZero, true); assert.equal(v(100, 100, 1, 20).staminaZero, false); assert.equal(v(100, 100, 5, 0).staminaHalf, false);
});
test('plano liga e desliga só as automáticas', () => {
  const p = vitalsPlan(v(20, 100, 5, 20), ['Machucado', 'Cego']);
  assert.deepEqual(p.on.sort(), ['Estamina Reduzida', 'Ferido']); assert.deepEqual(p.off, ['Machucado']);
  assert.deepEqual(vitalsPlan(v(100, 100, 20, 20), ['Cego']), { on: [], off: [] });
});
test('exaustão e regras das condições automáticas', () => {
  assert.equal(exhaustionLevel(['Exausto II', 'Cego']), 2); assert.equal(exhaustionLevel(['Exausto VI']), 6); assert.equal(exhaustionLevel([]), 0);
  assert.equal(derivedEffects(['Machucado']).castFailPct, 5); assert.equal(derivedEffects(['Ferido']).castFailPct, 10);
  const g = derivedEffects(['Ferido Gravemente']); assert.equal(g.castFailPct, 15); assert.equal(g.speedMult, 0.5); assert.equal(g.noRun, true);
  assert.equal(derivedEffects(['Estamina Reduzida']).speedAdd, -3);
  for (const n of ['Machucado', 'Ferido', 'Ferido Gravemente', 'Estamina Reduzida']) assert.ok(conditionOf(n), n);
  assert.match(conditionOf('Ferido').lines, /pericias:fisicas -4/);
});

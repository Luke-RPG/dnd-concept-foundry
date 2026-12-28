import test from 'node:test';
import assert from 'node:assert/strict';
import { seesColorInDark, visionPlan, visionChange, DEFAULT_RANGE } from '../.local-tests/compiled/engine/vision/vision.js';
test('sem sentidos: visão básica de 12 m', () => {
  const p = visionPlan([]); assert.deepEqual(p.sight, { enabled: true, range: 12, visionMode: 'basic' }); assert.equal(DEFAULT_RANGE, 12); assert.deepEqual(p.detection, {});
});
test('visão no escuro e na penumbra usam o alcance da ficha', () => {
  assert.deepEqual(visionPlan([{ id: 'escuro', distance: 18 }]).sight, { enabled: true, range: 18, visionMode: 'darkvision' });
  assert.deepEqual(visionPlan([{ id: 'penumbra', distance: 12 }]).sight, { enabled: true, range: 12, visionMode: 'lightAmplification' });
  assert.equal(visionPlan([{ id: 'escuro', distance: null }]).sight.range, 12); assert.equal(visionPlan([{ id: 'verVisivel', distance: null }]).detection.seeInvisibility.range, 12);
  const both = visionPlan([{ id: 'penumbra', distance: 30 }, { id: 'escuro', distance: 9 }]).sight; assert.equal(both.visionMode, 'darkvision'); assert.equal(both.range, 9);
});
test('outros sentidos viram modos de detecção; faro fica só na ficha', () => {
  const p = visionPlan([{ id: 'verVisivel', distance: 6 }, { id: 'visaoVerdadeira', distance: 18 }, { id: 'sismico', distance: 9 }, { id: 'ecolocalizacao', distance: 12 }, { id: 'faro', distance: null }]);
  assert.deepEqual(p.detection, { seeInvisibility: { enabled: true, range: 18 }, feelTremor: { enabled: true, range: 9 }, seeAll: { enabled: true, range: 12 } }); assert.deepEqual(p.unmapped, ['faro']);
  assert.equal(visionPlan([], true).detection.seeInvisibility.range, DEFAULT_RANGE);
});
test('alteração só do que mudou; remove o que a ficha não dá mais', () => {
  const plan = visionPlan([{ id: 'escuro', distance: 18 }, { id: 'sismico', distance: 9 }]);
  const cur = { sight: { enabled: false, range: 12, visionMode: 'basic' }, detectionModes: { seeInvisibility: { enabled: true, range: null } } };
  assert.deepEqual(visionChange(cur, plan), { 'sight.enabled': true, 'sight.range': 18, 'sight.visionMode': 'darkvision', 'detectionModes.feelTremor': { enabled: true, range: 9 }, 'detectionModes.-=seeInvisibility': null });
  const ok = { sight: { enabled: true, range: 18, visionMode: 'darkvision' }, detectionModes: { feelTremor: { enabled: true, range: 9 }, basicSight: { enabled: true, range: 18 } } };
  assert.equal(visionChange(ok, plan), null);
  assert.deepEqual(visionChange({ sight: { enabled: true, range: 18, visionMode: 'darkvision' }, detectionModes: {} }, visionPlan([{ id: 'escuro', distance: 18 }]), 'prototypeToken.'), null);
});
test('anão enxerga cores no escuro; outras raças, não; penumbra não muda', () => {
  const dark = [{ id: 'escuro', distance: 18 }];
  assert.equal(visionPlan(dark, false, true).sight.visionMode, 'dndDarkvisionColor');
  assert.equal(visionPlan(dark, false, false).sight.visionMode, 'darkvision');
  assert.equal(visionPlan([{ id: 'penumbra', distance: 12 }], false, true).sight.visionMode, 'lightAmplification');
  for (const r of ['Anão', 'anao', 'Anã', 'Anão da Colina', 'ANÃO']) if (r !== 'Anã') assert.ok(seesColorInDark(r), r);
  for (const r of ['Elfo', 'Humano', 'Meio-orc', 'Anãozinho', '']) assert.equal(seesColorInDark(r), false, r);
});

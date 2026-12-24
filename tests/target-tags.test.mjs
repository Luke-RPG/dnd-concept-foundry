import test from 'node:test';
import assert from 'node:assert/strict';
import { derivedTargetTags } from '../.local-tests/compiled/engine/combat/target-tags.js';
const armor=(tags,active='on')=>({system:{category:'equipment',tags,passive:{active},gear:{kind:'armor'}}});
test('BAT armadura de metal vestida vira etiqueta; sem a marca ou sem vestir, não', () => {
  assert.deepEqual(derivedTargetTags([armor('metal')]), ['armadura-metal']);
  assert.deepEqual(derivedTargetTags([armor('couro')]), []);
  assert.deepEqual(derivedTargetTags([armor('metal','off')]), []);
  assert.deepEqual(derivedTargetTags([{ system: { category: 'equipment', tags: 'metal', passive: { active: 'on' }, gear: { kind: 'weapon' } } }]), []);
});
const gearItem=(kind,metal)=>({system:{category:'equipment',tags:'',passive:{active:'on'},gear:{kind,metal}}});
test('campo «possui metal» da armadura e do escudo gera as etiquetas', () => {
  assert.deepEqual(derivedTargetTags([gearItem('armor',true)]), ['armadura-metal']);
  assert.deepEqual(derivedTargetTags([gearItem('shield',true)]), ['escudo-metal']);
  assert.deepEqual(derivedTargetTags([gearItem('armor',true), gearItem('shield',true)]).sort(), ['armadura-metal','escudo-metal']);
  assert.deepEqual(derivedTargetTags([gearItem('armor',false), gearItem('shield',false)]), []);
});
